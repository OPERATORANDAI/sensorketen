'use strict';

// Tests voor de simulator zonder scherm: "wijkt af" bij een gezonde keten, met ruis, en bij elke storing.
// Draaien met: node --test "tests/*.test.js". MODEL, de teksttabel met het datamodel en het rekendeel
// van de simulator (tot bouwSimulator) komen rechtstreeks uit index.html.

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
vm.runInContext(html.match(/<script id="model">([\s\S]*?)<\/script>/)[1], context);
vm.runInContext(tussen('const TEKST = {', '/* ---------- Schema ---------- */'), context);
vm.runInContext(tussen('/* ---------- Simulator ---------- */', 'function bouwSimulator'), context);
const run = (code) => vm.runInContext(code, context);

// Kies een meting zonder scherm (kiesMeting bouwt panelen op; hier alleen de toestand).
function kies(meting, poot = 'droog') {
  run(`KEUZE.meting = '${meting}'; KEUZE.poot = '${poot}'; simNieuweMeting();`);
}

const METINGEN = [['pt100', 'droog'], ['dp', 'droog'], ['dp', 'nat']];

test('Gezonde keten: bij geen enkel profiel kleurt een kaart, ook niet door ruis', () => {
  for (const [meting, poot] of METINGEN) {
    kies(meting, poot);
    for (const profiel of run('proces().profielen')) {
      run(`SIM.profiel = '${profiel}'; SIM.instel = proces().standaard; simOpnieuw();`);
      for (let i = 0; i < 1200; i++) {
        run('simStap()');
        const afwijkend = run('keten().filter((s) => wijktAf(s.id)).map((s) => s.id)');
        assert.equal(afwijkend.length, 0, `${meting} ${poot} ${profiel} stap ${i}: ${afwijkend}`);
      }
    }
  }
});

test('Drempel is relatief: een procesverschil ter grootte van de ruis kleurt niets', () => {
  for (const [meting, poot] of METINGEN) {
    kies(meting, poot);
    const uitkomst = run(`(() => {
      const P = proces();
      const basis = simConfig(false);
      const bereik = MODEL.bereiken(basis);
      const veld = KEUZE.meting === 'dp' ? 'h' : 'T';
      const afwijkend = [];
      // Waarden uit de buurt van de alarmgrenzen: precies op een grens is een ander alarm geen ruis.
      for (const waarde of [P.standaard, P.standaard * 0.6, P.standaard * 1.4]) {
        const a = simConfig(false);
        const b = simConfig(false);
        a.proces[veld] = waarde;
        b.proces[veld] = waarde + P.ruis;
        let za = MODEL.begintoestand(a);
        let zb = MODEL.begintoestand(b);
        for (let i = 0; i < 200; i++) {
          za = MODEL.stap(za, a, SIM_DT);
          zb = MODEL.stap(zb, b, SIM_DT);
        }
        for (const s of keten()) if (s.id !== 'faceplate' && wijktAf(s.id, zb, za, bereik)) afwijkend.push(s.id + '@' + waarde);
      }
      return afwijkend;
    })()`);
    assert.deepEqual([...uitkomst], [], `${meting} ${poot}`);
  }
});

test('Drempel is 0,5 % van het bereik: 1,96 mbar bij LT-101, 0,75 °C bij TT-201', () => {
  kies('dp');
  assert.ok(Math.abs(run('AFWIJKING_FRACTIE * MODEL.bereiken(simConfig(false)).druk') - 1.962) < 1e-9);
  kies('pt100');
  assert.ok(Math.abs(run('AFWIJKING_FRACTIE * MODEL.bereiken(simConfig(false)).T') - 0.75) < 1e-9);
});

test('Elke storing kleurt met zijn toonscenario minstens één kaart', () => {
  for (const [meting, poot] of METINGEN) {
    kies(meting, poot);
    const sleutels = run('alleStoringen().map((s) => s.sleutel)');
    for (const sleutel of sleutels) {
      const gezien = run(`(() => {
        for (const st of Object.values(SIM.storingen)) st.aan = false;
        storingStaat('${sleutel}').aan = true;
        toonSymptoom('${sleutel}');
        const ooit = new Set();
        for (let i = 0; i < 800; i++) {
          simStap();
          for (const s of keten()) if (wijktAf(s.id)) ooit.add(s.id);
        }
        return [...ooit];
      })()`);
      assert.ok(gezien.length > 0, `${meting} ${poot}: ${sleutel} kleurt niets`);
    }
  }
});
