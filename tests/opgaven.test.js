'use strict';

// Tests voor de rekenopgaven. Draaien met: node --test tests/
// De blokken MODEL en OPGAVEN worden rechtstreeks uit index.html gelezen.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function blok(id) {
  const gevonden = html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)<\\/script>'));
  if (!gevonden) throw new Error('Blok <script id="' + id + '"> niet gevonden in index.html');
  return gevonden[1];
}

const context = vm.createContext({});
vm.runInContext(blok('model'), context);
vm.runInContext(blok('opgaven'), context);
const MODEL = vm.runInContext('MODEL', context);
const OPGAVEN = vm.runInContext('OPGAVEN', context);

// Voorspelbare toevalsgenerator (mulberry32), zodat een fout te herhalen is.
function rng(zaad) {
  let a = zaad >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function dichtbij(werkelijk, verwacht, marge, wat) {
  assert.ok(Math.abs(werkelijk - verwacht) <= marge, `${wat}: ${werkelijk} wijkt meer dan ${marge} af van ${verwacht}`);
}

// Hele keten zonder hulsfout, filter en draadweerstand; één stap is genoeg.
function keten(aanpassen) {
  const cfg = MODEL.standaardConfig();
  cfg.huls.k = 0;
  cfg.bouwsteen.tau_f = 0;
  cfg.bedrading.schakeling = 4;
  cfg.transmitter.schakeling = 4;
  aanpassen(cfg);
  return MODEL.stap(MODEL.begintoestand(cfg), cfg, 0.5);
}

// Per type: een berekening via MODEL die los staat van de generator.
const ONAFHANKELIJK = {
  T_mA: (w) => keten((c) => { c.proces.T = w.T; c.transmitter.Tmin = w.Tmin; c.transmitter.Tmax = w.Tmax; }).I,
  mA_PV: (w) => keten((c) => {
    c.transmitter.vasteStroom = w.I;
    c.bouwsteen.PVmin = w.PVmin;
    c.bouwsteen.PVmax = w.PVmax;
  }).PV,
  ruw_PV: (w) => MODEL.schaal(w.ruw, { PVmin: w.PVmin, PVmax: w.PVmax }),
  bereikfout: (w) => keten((c) => { c.proces.T = w.T; c.transmitter.Tmax = w.Ttx; c.bouwsteen.PVmax = w.Tdcs; }).PV,
  draad2: (w) => keten((c) => {
    c.proces.T = w.T;
    c.bedrading.schakeling = 2;
    c.transmitter.schakeling = 2;
    c.bedrading.Ra = w.R;
    c.bedrading.Rb = w.R;
  }).T_m - w.T,
  cvd: (w) => keten((c) => { c.proces.T = w.T; }).R,
  lek: (w) => keten((c) => { c.proces.T = w.T; c.sensor.R_lek = w.RlekOhm; }).R,
  // Twee filterstappen van t/2 moeten samen hetzelfde geven als één stap van t.
  filter: (w) => MODEL.filter(MODEL.filter(w.A, w.B, w.tau, w.t / 2), w.B, w.tau, w.t / 2)
};

test('Niveau A heeft 4 opgavetypes, niveau B alle 10', () => {
  assert.deepEqual([...OPGAVEN.typesVoor('A')], ['T_mA', 'mA_PV', 'ruw_PV', 'namur']);
  assert.equal(OPGAVEN.typesVoor('B').length, 10);
});

for (const type of Object.keys(ONAFHANKELIJK)) {
  test(`${type}: antwoord volgt MODEL, uitwerking binnen de tolerantie`, () => {
    const rnd = rng(type.length * 7919);
    for (let i = 0; i < 200; i++) {
      const o = OPGAVEN.maak(type, rnd);
      dichtbij(o.antwoord, ONAFHANKELIJK[type](o.waarden), 1e-6, `${type} #${i} antwoord tegen MODEL`);
      dichtbij(o.uitkomst, o.antwoord, o.tolerantie, `${type} #${i} uitwerking tegen antwoord`);
    }
  });
}

test('Rlus: bij R_lus,max haalt de lus precies 22 mA', () => {
  const rnd = rng(42);
  for (let i = 0; i < 100; i++) {
    const o = OPGAVEN.maak('Rlus', rnd);
    const w = o.waarden;
    const lus = { ...MODEL.standaardConfig().lus, U_voed: w.U, U_tx_min: w.Umin, R_kabel: o.antwoord - w.shunt, R_shunt: w.shunt };
    dichtbij(MODEL.lus(22, lus, 0.5).I_haalbaar, 22, 1e-9, `Rlus #${i}`);
    dichtbij(o.uitkomst, o.antwoord, o.tolerantie, `Rlus #${i} uitwerking`);
  }
});

test('NAMUR-indeling: storing precies waar de ingangskaart (AI) status slecht geeft', () => {
  const rnd = rng(7);
  const gezien = new Set();
  for (let i = 0; i < 200; i++) {
    const o = OPGAVEN.maak('namur', rnd);
    const slecht = MODEL.aiKaart(o.waarden.I, MODEL.standaardConfig().kaart).status === 'slecht';
    assert.equal(o.antwoord === 'storing', slecht, `I = ${o.waarden.I}`);
    assert.equal(o.uitkomst, o.antwoord, `I = ${o.waarden.I}`);
    gezien.add(o.antwoord);
  }
  assert.deepEqual([...gezien].sort(), ['geldig', 'storing', 'verzadiging']);
});

/* Niveau met dP (LT-101) */

// Hele niveauketen zonder filter; één stap is genoeg.
function niveauketen(aanpassen) {
  const cfg = MODEL.standaardConfigNiveau({ eenheid: 'm' });
  cfg.bouwsteen.tau_f = 0;
  aanpassen(cfg);
  return MODEL.stap(MODEL.begintoestand(cfg), cfg, 0.5);
}

const ONAFHANKELIJK_DP = {
  dp_mbar: (w) => niveauketen((c) => { c.proces.rho = w.rho; c.proces.h = w.h; }).dP,
  dp_mA: (w) => niveauketen((c) => {
    c.proces.h = w.h;
    c.instelling.h_max = w.hmax;
    Object.assign(c.transmitter, MODEL.dpBereik(c.vat, c.instelling));
  }).I,
  mA_h: (w) => niveauketen((c) => {
    c.transmitter.vasteStroom = w.I;
    c.bouwsteen.PVmax = w.hmax;
  }).PV,
  natte_LRV: (w) => -MODEL.kolom(w.rhoRef, w.H),
  droog_bereik: (w) => niveauketen((c) => {
    c.proces.rho = w.rho;
    c.proces.h = w.h;
    c.instelling = { rho: w.rho, h_min: w.hmin, h_max: w.hmax };
    Object.assign(c.transmitter, MODEL.dpBereik(c.vat, c.instelling));
  }).dP,
  // Vol vat bij een natte poot: het drukverschil aan de cel is de URV.
  natte_URV: (w) => niveauketen((c) => {
    c.vat = { poot: 'nat', H: w.H, rho_ref: w.rhoRef };
    c.proces.rho = w.rho;
    c.proces.h = w.H;
  }).dP,
  natte_mA: (w) => niveauketen((c) => {
    c.vat = { poot: 'nat', H: w.H, rho_ref: 1000 };
    c.instelling.h_max = w.H;
    Object.assign(c.transmitter, MODEL.dpBereik(c.vat, c.instelling));
    c.proces.h = w.h;
  }).I,
  dichtheid: (w) => niveauketen((c) => { c.proces.rho = w.rhoEcht; c.proces.h = w.h; }).h_ind,
  condensaat: (w) => {
    const z = niveauketen((c) => {
      c.proces.rho = w.rhoP;
      c.instelling.rho = w.rhoP;
      Object.assign(c.transmitter, MODEL.dpBereik(c.vat, c.instelling));
      c.impuls.condensaat = w.hc;
    });
    return z.h_proces - z.h_ind;
  }
};

test('Niveau dP: A heeft 5 opgavetypes (met NAMUR), B 10; geen Pt100-types', () => {
  assert.deepEqual([...OPGAVEN.typesVoor('A', 'dp')], ['namur', 'dp_mbar', 'droog_bereik', 'dp_mA', 'mA_h']);
  assert.equal(OPGAVEN.typesVoor('B', 'dp').length, 10);
  for (const type of OPGAVEN.typesVoor('B', 'dp')) assert.notEqual(OPGAVEN.TYPES[type].meting, 'pt100', type);
});

for (const type of Object.keys(ONAFHANKELIJK_DP)) {
  test(`${type}: antwoord volgt MODEL, uitwerking binnen de tolerantie`, () => {
    const rnd = rng(type.length * 104729);
    for (let i = 0; i < 200; i++) {
      const o = OPGAVEN.maak(type, rnd);
      dichtbij(o.antwoord, ONAFHANKELIJK_DP[type](o.waarden), 1e-6, `${type} #${i} antwoord tegen MODEL`);
      dichtbij(o.uitkomst, o.antwoord, o.tolerantie, `${type} #${i} uitwerking tegen antwoord`);
    }
  });
}
