'use strict';

// Tests voor de vraagbaak: normalisatie, knippen in fragmenten en BM25. Draaien met: node --test "tests/*.test.js"
// Het blok ZOEKEN en het lesboek (teksttabel, datamodel en lesboekLijst) komen rechtstreeks uit index.html.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function tussen(begin, eind) {
  const i = html.indexOf(begin);
  const j = html.indexOf(eind, i);
  if (i < 0 || j < 0) throw new Error('Markering niet gevonden in index.html: ' + (i < 0 ? begin : eind));
  return html.slice(i, j);
}

const context = vm.createContext({});
vm.runInContext(html.match(/<script id="zoeken">([\s\S]*?)<\/script>/)[1], context);
// Teksttabel en datamodel, daarna het pure deel van het lesboek (tot de functies die de DOM gebruiken).
vm.runInContext(tussen('const TEKST = {', '/* ---------- Schema ---------- */'), context);
vm.runInContext(tussen('/* ---------- Lesboek ---------- */', 'function probeerInSimulator'), context);
const ZOEKEN = vm.runInContext('ZOEKEN', context);
const lijst = vm.runInContext('lesboekLijst()', context);
const titels = vm.runInContext('Object.fromEntries(LESBOEK.map((h) => [h.nr, t("lb.h" + h.nr + ".titel")]))', context);
const fragmenten = ZOEKEN.knipFragmenten(lijst, titels);
const index = ZOEKEN.maakIndex(fragmenten);

const woorden = (s) => s.split(/\s+/).filter(Boolean).length;
const hoofdstukken = (vraag, n) => ZOEKEN.zoek(index, vraag, n).map((r) => r.hoofdstuk);

test('Normalisatie: kleine letters, accenten weg, leestekens weg', () => {
  assert.equal(ZOEKEN.normaliseer('Milliampère, NAMUR-NE 43!'), 'milliampere namur ne 43');
  assert.equal(ZOEKEN.normaliseer('Ex-goedgekeurde  méter'), 'ex goedgekeurde meter');
});

test('Stam: -en, -s of -e eraf, korte woorden blijven heel', () => {
  assert.equal(ZOEKEN.stam('storingen'), 'storing');
  assert.equal(ZOEKEN.stam('kabels'), 'kabel');
  assert.equal(ZOEKEN.stam('grote'), 'grot');
  assert.equal(ZOEKEN.stam('meting'), 'meting');
  assert.equal(ZOEKEN.stam('ven'), 'ven');
  assert.equal(ZOEKEN.stam('pcs'), 'pcs');
});

test('Termen: stopwoorden vallen weg, enkelvoud en meervoud vallen samen', () => {
  assert.deepEqual([...ZOEKEN.termen('Wat is de weerstand van de draden?')], ['weerstand', 'drad']);
  assert.deepEqual(ZOEKEN.termen('storing'), ZOEKEN.termen('storingen'));
});

test('Fragmenten: 80–150 woorden, nooit over een paragraafgrens, niets kwijt', () => {
  const perParagraaf = new Map();
  for (const f of fragmenten) {
    assert.ok(lijst.some((p) => p.id === f.anker), `anker ${f.anker} bestaat`);
    assert.ok(woorden(f.tekst) <= ZOEKEN.MAX_WOORDEN + 40, `${f.id}: ${woorden(f.tekst)} woorden`);
    perParagraaf.set(f.anker, (perParagraaf.get(f.anker) || []).concat(f));
  }
  for (const p of lijst) {
    const stukken = perParagraaf.get(p.id) || [];
    assert.equal(stukken.reduce((s, f) => s + woorden(f.tekst), 0), woorden(p.tekst), `${p.id}: alle woorden mee`);
    // Alleen het laatste stuk van een paragraaf mag korter zijn dan 80 woorden.
    stukken.slice(0, -1).forEach((f) => assert.ok(woorden(f.tekst) >= ZOEKEN.MIN_WOORDEN, `${f.id} te kort`));
    stukken.forEach((f, i) => assert.equal(f.id, p.id + '#' + (i + 1)));
  }
});

test('BM25 volgt de formule (k1 = 1,2, b = 0,75)', () => {
  const mini = ZOEKEN.maakIndex([
    { id: 'a', anker: 'a', hoofdstuk: 0, titel: '', kop: '', tekst: 'lus lus stroom' },
    { id: 'b', anker: 'b', hoofdstuk: 0, titel: '', kop: '', tekst: 'sensor weerstand platina huls' },
    { id: 'c', anker: 'c', hoofdstuk: 0, titel: '', kop: '', tekst: 'lus kast' }
  ]);
  const [eerste] = ZOEKEN.zoek(mini, 'lus', 3);
  assert.equal(eerste.id, 'a');
  const N = 3;
  const df = 2;
  const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
  const avgdl = (3 + 4 + 2) / 3;
  const verwacht = idf * 2 * 2.2 / (2 + 1.2 * (1 - 0.75 + 0.75 * 3 / avgdl));
  assert.ok(Math.abs(eerste.score - verwacht) < 1e-12, `${eerste.score} ≠ ${verwacht}`);
});

test('"draadbreuk" vindt hoofdstuk 4 (lus) en 8 (storingzoeken)', () => {
  const gevonden = hoofdstukken('draadbreuk', 5);
  assert.ok(gevonden.includes(4), `top 5: ${gevonden}`);
  assert.ok(gevonden.includes(8), `top 5: ${gevonden}`);
});

test('"live zero" vindt de ingangskaart (hoofdstuk 5)', () => {
  const gevonden = hoofdstukken('live zero', 3);
  assert.ok(gevonden.includes(5), `top 3: ${gevonden}`);
});

test('Samenstelling: "breuk" vindt ook draadbreuk en lusbreuk, met lager gewicht dan exact', () => {
  const resultaten = ZOEKEN.zoek(index, 'breuk', 10);
  assert.ok(resultaten.length > 0);
  for (const r of resultaten) assert.match(ZOEKEN.normaliseer(r.titel + ' ' + r.kop + ' ' + r.tekst), /breuk/);
  const mini = ZOEKEN.maakIndex([
    { id: 'exact', anker: 'x', hoofdstuk: 0, titel: '', kop: '', tekst: 'breuk in de kabel' },
    { id: 'deel', anker: 'y', hoofdstuk: 0, titel: '', kop: '', tekst: 'draadbreuk in de kabel' }
  ]);
  const [eerste, tweede] = ZOEKEN.zoek(mini, 'breuk', 2);
  assert.equal(eerste.id, 'exact');
  assert.equal(tweede.id, 'deel');
  assert.ok(tweede.score < eerste.score);
});

test('Synoniemen: milliampère ~ mA, DCS ~ PCS 7, Pt100 ~ weerstandsthermometer', () => {
  const mini = ZOEKEN.maakIndex([
    { id: 'ma', anker: 'a', hoofdstuk: 0, titel: '', kop: '', tekst: 'de stroom is 12 mA' },
    { id: 'pcs', anker: 'b', hoofdstuk: 0, titel: '', kop: '', tekst: 'in PCS 7 draait de bouwsteen' },
    { id: 'pt', anker: 'c', hoofdstuk: 0, titel: '', kop: '', tekst: 'een Pt100 in de huls' }
  ]);
  assert.equal(ZOEKEN.zoek(mini, 'milliampère', 1)[0].id, 'ma');
  assert.equal(ZOEKEN.zoek(mini, 'DCS', 1)[0].id, 'pcs');
  assert.equal(ZOEKEN.zoek(mini, 'weerstandsthermometer', 1)[0].id, 'pt');
});

// Gouden vragen: per vraag de paragraaf (fragment-anker) die in de top 5 moet staan.
// Het anker is stabiel; het volgnummer achter # kan verschuiven als een paragraaf langer of korter wordt.
const GOUDEN_VRAGEN = [
  ['Waarom geeft een draadbreuk soms 0 mA en soms 3,6 mA?', ['h8-breuk']],
  ['Wat is live zero?', ['h3-wet', 'h5-wet']],
  ['Hoe meet ik de lusstroom veilig?', ['h8-veilig']],
  ['Hoeveel graden fout geeft 1 ohm draadweerstand bij 2-draads?', ['h2-wet', 'h2-voorbeeld']],
  ['Wat betekent een stroom van 20,5 mA?', ['h8-ma']],
  ['Waarom loopt de PV achter op het proces?', ['h8-tabel']],
  ['Wat gebeurt er bij een tweede aardpunt?', ['h4-wet', 'h4-praktijk']],
  ['Hoe groot mag de lusweerstand maximaal zijn?', ['h4-wet']],
  // Deel B: niveau met drukverschil (LT-101)
  ['Waarom staat het niveau op 100% als de egalisatieklep open staat?', ['h10-praktijk', 'h10-voorbeeld', 'h13-tabel']],
  ['In welke volgorde bedien je het 3-ventielblok?', ['h10-bediening']],
  ['Wat is elevatie bij een natte poot?', ['h12-doet', 'h12-wet']],
  ['Waarom wijst het niveau te laag aan als de dichtheid lager is?', ['h9-wet', 'h9-voorbeeld', 'h9-praktijk']],
  // AI = analoge ingang: de vraag met het oude woord vindt de paragraaf over de ingangskaart.
  ['Wat is een AI-kaart?', ['h5-doet']]
];

for (const [vraag, ankers] of GOUDEN_VRAGEN) {
  test(`Gouden vraag: "${vraag}" → ${ankers.join(' of ')} in de top 5`, () => {
    const top = ZOEKEN.zoek(index, vraag, 5);
    assert.ok(top.some((r) => ankers.includes(r.anker)), `top 5: ${top.map((r) => r.id).join(', ')}`);
  });
}

test('De paragraaf over draadbreuk (h8-breuk) staat in het lesboek en is één fragment', () => {
  const stukken = fragmenten.filter((f) => f.anker === 'h8-breuk');
  assert.equal(stukken.length, 1);
  for (const woord of ['3,6', '22', '0 mA', 'downscale', 'upscale', 'status slecht']) assert.ok(stukken[0].tekst.includes(woord), woord);
});

test('Deel B: hoofdstuk 9 t/m 13 met vaste paragraaf-id’s, zoals deel A', () => {
  for (const nr of [9, 10, 11, 12, 13]) {
    for (const deel of ['doet', 'wet', 'voorbeeld', 'praktijk', 'probeer']) {
      assert.ok(lijst.some((p) => p.id === 'h' + nr + '-' + deel), 'h' + nr + '-' + deel);
    }
  }
  assert.ok(lijst.some((p) => p.id === 'h10-bediening'));
  assert.ok(lijst.some((p) => p.id === 'h13-tabel'));
  const bediening = lijst.find((p) => p.id === 'h10-bediening').tekst;
  for (const woord of ['Egalisatieklep open', 'HP-blokklep open', 'Egalisatieklep dicht', 'LP-blokklep open', 'nooit', 'spoelt']) {
    assert.ok(bediening.includes(woord), woord);
  }
  assert.ok(lijst.find((p) => p.id === 'h11-wet').tekst.includes('hoofdstuk 1'), 'link naar hoofdstuk 1');
});
