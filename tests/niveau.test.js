'use strict';

// Tests voor de niveaumeting met dP (LT-101). Draaien met: node --test "tests/*.test.js"
// Het MODEL-blok wordt rechtstreeks uit index.html gelezen, zodat er één bron is.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function laadModel() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const blok = html.match(/<script id="model">([\s\S]*?)<\/script>/);
  if (!blok) throw new Error('Blok <script id="model"> niet gevonden in index.html');
  return vm.runInNewContext(blok[1] + '\nMODEL;');
}

const MODEL = laadModel();

function dichtbij(werkelijk, verwacht, marge, wat) {
  assert.ok(Math.abs(werkelijk - verwacht) <= marge, `${wat}: ${werkelijk} wijkt meer dan ${marge} af van ${verwacht}`);
}

// Config zonder filter, zodat de PV direct de meting volgt.
function niveauConfig(opties) {
  const cfg = MODEL.standaardConfigNiveau(opties);
  cfg.bouwsteen.tau_f = 0;
  return cfg;
}

// Natte poot met H = 3 m water, bereik 0–3 m.
function nattePootConfig(opties = {}) {
  const cfg = niveauConfig({ poot: 'nat', ...opties });
  cfg.vat.H = 3;
  cfg.instelling.h_max = 3;
  Object.assign(cfg.transmitter, MODEL.dpBereik(cfg.vat, cfg.instelling));
  if (cfg.bouwsteen.eenheid === 'm') cfg.bouwsteen.PVmax = 3;
  return cfg;
}

function draai(cfg, seconden = 10, dt = 0.5, toestand = MODEL.begintoestand(cfg)) {
  for (let t = 0; t < seconden; t += dt) toestand = MODEL.stap(toestand, cfg, dt);
  return toestand;
}

test('Droge poot: 2 m water = 196,2 mbar, 12 mA bij bereik 0–392,4 mbar', () => {
  const cfg = niveauConfig();
  const bereik = MODEL.dpBereik(cfg.vat, cfg.instelling);
  dichtbij(bereik.LRV, 0, 1e-9, 'LRV');
  dichtbij(bereik.URV, 392.4, 1e-9, 'URV');
  dichtbij(MODEL.kolom(1000, 2), 196.2, 1e-9, 'ρ·g·h');
  const eind = draai(cfg);
  dichtbij(eind.dP, 196.2, 1e-9, 'dP');
  dichtbij(eind.dP_m, 196.2, 1e-9, 'dP gemeten');
  dichtbij(eind.I, 12, 1e-9, 'stroom');
  assert.equal(eind.ruw, 13824);
  dichtbij(eind.PV, 50, 1e-9, 'PV %');
  dichtbij(eind.h_ind, 2, 1e-9, 'h aangewezen');
  assert.equal(eind.status, 'goed');
});

test('Natte poot, H = 3 m water: leeg = −294,3 mbar = 4 mA, vol = 0 mbar = 20 mA', () => {
  const cfg = nattePootConfig();
  dichtbij(cfg.transmitter.LRV, -294.3, 1e-9, 'LRV (elevatie)');
  dichtbij(cfg.transmitter.URV, 0, 1e-9, 'URV');
  cfg.proces.h = 0;
  let eind = draai(cfg);
  dichtbij(eind.dP, -294.3, 1e-9, 'dP leeg');
  dichtbij(eind.I, 4, 1e-9, 'stroom leeg');
  dichtbij(eind.PV, 0, 1e-9, 'PV leeg');
  cfg.proces.h = 3;
  eind = draai(cfg);
  dichtbij(eind.dP, 0, 1e-9, 'dP vol');
  dichtbij(eind.I, 20, 1e-9, 'stroom vol');
  dichtbij(eind.PV, 100, 1e-9, 'PV vol');
});

test('Transmitter lineair, geen worteltrekking: 25 % niveau → 8 mA', () => {
  const cfg = niveauConfig();
  for (const [h, I] of [[1, 8], [3, 16], [4, 20]]) {
    cfg.proces.h = h;
    dichtbij(draai(cfg).I, I, 1e-9, `stroom bij ${h} m`);
  }
});

test('Transmitter begrenst op 3,8 en 20,5 mA (NE 43), zoals bij de Pt100', () => {
  const cfg = niveauConfig();
  cfg.proces.h = 5;
  assert.equal(draai(cfg).I, 20.5);
  cfg.proces.h = 0;
  cfg.transmitter.drift = -20;
  assert.equal(draai(cfg).I, 3.8);
  // Dampdruk werkt op beide kanten van een droge poot en valt weg.
  cfg.transmitter.drift = 0;
  cfg.proces.p_damp = 300;
  dichtbij(draai(cfg).I, 4, 1e-9, 'dampdruk');
});

test('Dichtheid 900, ingesteld 1000: 10 % te laag (in m en in %)', () => {
  dichtbij(MODEL.hoogteIndicatie(MODEL.kolom(900, 2), { poot: 'droog' }, { rho: 1000 }), 1.8, 1e-9, 'h_ind');
  for (const [eenheid, verwacht] of [['m', 1.8], ['%', 45]]) {
    const cfg = niveauConfig({ eenheid });
    cfg.proces.rho = 900;
    const eind = draai(cfg);
    dichtbij(eind.h_ind, 1.8, 1e-9, 'h_ind');
    dichtbij(eind.PV, verwacht, verwacht * 1e-4, `PV ${eenheid}`);
  }
  // Ook bij een natte poot: h_ind = h · ρ_echt / ρ_ingesteld.
  const cfg = nattePootConfig({ eenheid: 'm' });
  cfg.proces.rho = 900;
  dichtbij(draai(cfg).h_ind, 1.8, 1e-9, 'h_ind natte poot');
});

test('Egalisatieklep open: dP = 0, droge poot 4 mA en PV 0', () => {
  const cfg = niveauConfig();
  cfg.ventielblok.egalisatie = true;
  const eind = draai(cfg);
  assert.equal(eind.dP, 0);
  assert.equal(eind.dP_m, 0);
  dichtbij(eind.I, 4, 1e-9, 'stroom');
  dichtbij(eind.PV, 0, 1e-9, 'PV');
});

test('Egalisatieklep open bij natte poot: dP 0 = URV → 20 mA → PV 100 %, leeg vat lijkt vol', () => {
  const cfg = nattePootConfig();
  cfg.proces.h = 0;
  cfg.ventielblok.egalisatie = true;
  const eind = draai(cfg);
  assert.equal(eind.dP, 0);
  dichtbij(cfg.transmitter.URV, 0, 1e-9, 'URV');
  dichtbij(eind.I, 20, 1e-9, 'stroom');
  dichtbij(eind.PV, 100, 1e-9, 'PV %');
  assert.equal(eind.status, 'goed');
  dichtbij(eind.dP_vat, -294.3, 1e-9, 'het vat zelf is leeg');
});

test('dP_vat: wat het vat aanbiedt, vóór de impulsleidingen', () => {
  const cfg = niveauConfig();
  cfg.impuls.gasbel = 0.5;
  cfg.impuls.hpVerstopt = true;
  dichtbij(draai(cfg).dP_vat, 196.2, 1e-9, 'gezond vat');
  cfg.proces.rho = 900;
  dichtbij(draai(cfg).dP_vat, MODEL.kolom(900, 2), 1e-9, 'andere dichtheid');
});

test('HP-leiding verstopt: dP bevriest op de waarde van dat moment', () => {
  const cfg = niveauConfig();
  let toestand = draai(cfg);
  cfg.impuls.hpVerstopt = true;
  toestand = draai(cfg, 5, 0.5, toestand);
  dichtbij(toestand.dP, 196.2, 1e-9, 'dP bij verstoppen');
  cfg.proces.h = 3.5;
  toestand = draai(cfg, 30, 0.5, toestand);
  dichtbij(toestand.dP, 196.2, 1e-9, 'dP na stijgen niveau');
  dichtbij(toestand.I, 12, 1e-9, 'stroom blijft staan');
  cfg.impuls.hpVerstopt = false;
  toestand = draai(cfg, 1, 0.5, toestand);
  dichtbij(toestand.dP, MODEL.kolom(1000, 3.5), 1e-9, 'na ontstoppen weer actueel');
  assert.ok(Number.isNaN(toestand.p_HP_vast));
});

test('LP-leiding verstopt: niveau wordt gevolgd, maar drukverandering in het vat lijkt niveau', () => {
  const cfg = niveauConfig();
  cfg.impuls.lpVerstopt = true;
  let toestand = draai(cfg);
  cfg.proces.h = 3;
  toestand = draai(cfg, 5, 0.5, toestand);
  dichtbij(toestand.dP, MODEL.kolom(1000, 3), 1e-9, 'niveau gevolgd');
  cfg.proces.p_damp = 50;
  toestand = draai(cfg, 5, 0.5, toestand);
  dichtbij(toestand.dP, MODEL.kolom(1000, 3) + 50, 1e-9, 'dampdruk telt mee');
  cfg.impuls.lpVerstopt = false;
  dichtbij(draai(cfg, 1, 0.5, toestand).dP, MODEL.kolom(1000, 3), 1e-9, 'gezond: dampdruk valt weg');
});

test('Impulsleiding lekt: dP drijft weg (HP omlaag, LP natte poot omhoog)', () => {
  const cfg = niveauConfig();
  cfg.impuls.lek = { zijde: 'hp', snelheid: 2 };
  const na10 = draai(cfg, 10);
  const na20 = draai(cfg, 10, 0.5, na10);
  dichtbij(na10.dP, 196.2 - 20, 1e-9, 'na 10 s');
  dichtbij(na20.dP, 196.2 - 40, 1e-9, 'na 20 s');
  // Niet lager dan de atmosfeer.
  dichtbij(draai(cfg, 500).dP, 0, 1e-9, 'na lange tijd');
  const nat = nattePootConfig();
  nat.proces.h = 1.5;
  nat.impuls.lek = { zijde: 'lp', snelheid: 2 };
  assert.ok(draai(nat, 20).dP > draai(nat, 10).dP, 'natte poot lekt leeg: dP stijgt');
});

test('Droge poot loopt vol condensaat: extra kolom aan LP, meting te laag', () => {
  const cfg = niveauConfig();
  cfg.impuls.condensaat = 1;
  const eind = draai(cfg);
  dichtbij(eind.dP, 196.2 - 98.1, 1e-9, 'dP');
  dichtbij(eind.PV, 25, 1e-3, 'PV %');
  cfg.impuls.condensaat = 10;
  dichtbij(draai(cfg).dP, 196.2 - 392.4, 1e-9, 'condensaat niet hoger dan H');
});

test('Natte poot loopt leeg: referentiekolom valt weg, meting te hoog', () => {
  const cfg = nattePootConfig();
  cfg.proces.h = 1.5;
  const gezond = draai(cfg);
  dichtbij(gezond.PV, 50, 1e-3, 'gezond');
  cfg.impuls.vulling = 0.5;
  const half = draai(cfg);
  dichtbij(half.dP, MODEL.kolom(1000, 1.5) - MODEL.kolom(1000, 1.5), 1e-9, 'half leeg');
  dichtbij(half.I, 20, 1e-9, 'half leeg: lijkt vol');
  cfg.impuls.vulling = 0;
  const leeg = draai(cfg);
  dichtbij(leeg.dP, 147.15, 1e-9, 'helemaal leeg');
  assert.equal(leeg.I, 20.5);
});

test('Gas in de HP-leiding: ontbrekende kolom, meting te laag', () => {
  const cfg = niveauConfig();
  cfg.impuls.gasbel = 0.5;
  const eind = draai(cfg);
  dichtbij(eind.dP, MODEL.kolom(1000, 1.5), 1e-9, 'dP');
  dichtbij(eind.h_ind, 1.5, 1e-9, 'h_ind');
});

test('Meetcel: C = ε·A/d in rust, membraan buigt naar LP, verhouding geeft dP terug', () => {
  const m = MODEL.standaardConfigNiveau().meetcel;
  const rust = MODEL.meetcel(0, m);
  const C0 = 8.854e-12 * m.eps_r * m.A / m.d * 1e12;
  dichtbij(rust.C_HP, C0, 1e-9, 'C_HP in rust');
  dichtbij(rust.C_LP, C0, 1e-9, 'C_LP in rust');
  const cel = MODEL.meetcel(196.2, m);
  assert.ok(cel.C_LP > cel.C_HP, 'membraan naar de LP-kant');
  dichtbij((cel.C_LP - cel.C_HP) / (cel.C_LP + cel.C_HP), cel.x / m.d, 1e-12, 'verhouding = x/d');
  dichtbij(cel.dP_m, 196.2, 1e-9, 'dP terug');
  // Overlast: het membraan ligt tegen de steun, de cel meet niet verder dan dP_max.
  dichtbij(MODEL.meetcel(5000, m).dP_m, m.dP_max, 1e-9, 'overlast');
});

test('Meetcel defect: sensorfout, burnout 3,6 of 22 mA, status slecht', () => {
  const cfg = niveauConfig();
  cfg.meetcel.defect = true;
  let eind = draai(cfg);
  assert.equal(eind.sensorfout, true);
  assert.equal(eind.I, 3.6);
  assert.equal(eind.status, 'slecht');
  cfg.transmitter.burnout = 'upscale';
  eind = draai(cfg);
  assert.equal(eind.I, 22);
  assert.equal(eind.status, 'slecht');
});

test('Vanaf de transmitter dezelfde keten: lusbreuk 0 mA, vaste stroom, alarm H', () => {
  const cfg = niveauConfig();
  cfg.lus.breuk = true;
  assert.equal(draai(cfg).I, 0);
  cfg.lus.breuk = false;
  cfg.transmitter.vasteStroom = 16;
  dichtbij(draai(cfg).PV, 75, 1e-9, 'vaste stroom');
  cfg.transmitter.vasteStroom = null;
  cfg.proces.h = 3.4;
  const eind = draai(cfg);
  assert.equal(eind.alarmen.H, true);
  assert.equal(eind.alarmen.HH, false);
});

test('Pt100-keten ongewijzigd: geen niveauvelden in de toestand', () => {
  const cfg = MODEL.standaardConfig();
  const eind = draai(cfg);
  assert.ok(Number.isFinite(eind.T_sensor));
  assert.equal(eind.dP, undefined);
  assert.equal(eind.lekVerlies, undefined);
});

test('Meetcel met verschoven nulpunt: C en dP_m schuiven mee, ook bij open egalisatieklep', () => {
  const cfg = niveauConfig();
  cfg.meetcel.nulpunt = 15;
  const eind = draai(cfg);
  dichtbij(eind.dP_m, 196.2 + 15, 1e-9, 'dP gemeten');
  assert.ok(eind.C_LP > MODEL.meetcel(196.2, MODEL.standaardConfigNiveau().meetcel).C_LP, 'C_LP groter');
  cfg.ventielblok.egalisatie = true;
  dichtbij(draai(cfg).dP_m, 15, 1e-9, 'nulpuntcontrole');
});

/* 3-ventielblok: klepstanden en volgorde van bedienen */

test('Ventielblok: HP-blokklep dicht houdt de druk van dat moment vast aan de HP-kant van de cel', () => {
  const cfg = niveauConfig();
  let z = draai(cfg);
  cfg.ventielblok.hp = false;
  z = draai(cfg, 5, 0.5, z);
  cfg.proces.h = 3;
  z = draai(cfg, 5, 0.5, z);
  dichtbij(z.dP, 196.2, 1e-9, 'dP blijft staan');
  dichtbij(z.p_HP, MODEL.kolom(1000, 3), 1e-9, 'de leiding zelf volgt het niveau');
  cfg.ventielblok.hp = true;
  dichtbij(draai(cfg, 1, 0.5, z).dP, MODEL.kolom(1000, 3), 1e-9, 'weer open');
});

test('Ventielblok: egalisatie open met één blokklep dicht → dP 0, poot blijft goed', () => {
  const cfg = nattePootConfig();
  cfg.proces.h = 1.5;
  cfg.ventielblok = { hp: true, lp: false, egalisatie: true };
  const z = draai(cfg);
  assert.equal(z.dP, 0);
  assert.equal(z.pootLeeg, false);
});

test('Natte poot: egalisatie open terwijl HP en LP open staan → poot spoelt leeg, blijvend tot poot vullen', () => {
  const cfg = nattePootConfig();
  cfg.proces.h = 1.5;
  let z = draai(cfg);
  dichtbij(z.I, 12, 1e-9, 'gezond halfvol');
  cfg.ventielblok.egalisatie = true;
  z = draai(cfg, 1, 0.5, z);
  assert.equal(z.dP, 0);
  assert.equal(z.pootLeeg, true);
  cfg.ventielblok.egalisatie = false;
  z = draai(cfg, 5, 0.5, z);
  assert.equal(z.pootLeeg, true, 'blijft leeg na dichtzetten');
  dichtbij(z.dP, MODEL.kolom(1000, 1.5), 1e-9, 'geen referentiekolom meer');
  assert.equal(z.I, 20.5, 'te hoog, begrensd');
  z = draai(cfg, 5, 0.5, MODEL.herstelPoot(z));
  assert.equal(z.pootLeeg, false);
  dichtbij(z.I, 12, 1e-9, 'na poot vullen weer goed');
});

test('Droge poot: egalisatie open met HP en LP open → product in de LP-leiding, te laag tot aftappen', () => {
  const cfg = niveauConfig();
  cfg.ventielblok.egalisatie = true;
  let z = draai(cfg, 1);
  assert.equal(z.pootVol, true);
  cfg.ventielblok.egalisatie = false;
  z = draai(cfg, 5, 0.5, z);
  dichtbij(z.dP, 196.2 - 392.4, 1e-9, 'kolom product van H = 4 m aan LP');
  assert.equal(z.I, 3.8);
  z = draai(cfg, 5, 0.5, MODEL.herstelPoot(z));
  dichtbij(z.I, 12, 1e-9, 'na aftappen weer goed');
});

test('Volgorde in bedrijf nemen: egalisatie open, HP open, egalisatie dicht, LP open', () => {
  const stap = (klep, open) => ({ klep, open });
  const goed = [stap('egalisatie', true), stap('hp', true), stap('egalisatie', false), stap('lp', true)];
  assert.deepEqual({ ...MODEL.ventielVolgorde('inBedrijf', goed.slice(0, 2)) }.fout, null);
  assert.equal(MODEL.ventielVolgorde('inBedrijf', goed.slice(0, 3)).klaar, false);
  const klaar = MODEL.ventielVolgorde('inBedrijf', goed);
  assert.equal(klaar.klaar, true);
  assert.equal(klaar.fout, null);
  assert.deepEqual({ ...klaar.stand }, { hp: true, lp: true, egalisatie: false });
  // Eerst HP open: volle druk aan één kant van de cel.
  let r = MODEL.ventielVolgorde('inBedrijf', [stap('hp', true)]);
  assert.equal(r.fout, 'eenzijdig');
  assert.equal(r.stap, 0);
  // LP open terwijl egalisatie nog open staat: alles open, de poot spoelt leeg.
  r = MODEL.ventielVolgorde('inBedrijf', [stap('egalisatie', true), stap('hp', true), stap('lp', true)]);
  assert.equal(r.fout, 'allesOpen');
  assert.equal(r.stap, 2);
  // Een andere, niet gevaarlijke stap: alleen de volgorde klopt niet.
  r = MODEL.ventielVolgorde('inBedrijf', [stap('egalisatie', true), stap('lp', true)]);
  assert.equal(r.fout, 'volgorde');
});

test('Volgorde uit bedrijf nemen: LP dicht, egalisatie open, HP dicht (egalisatie daarna dicht mag)', () => {
  const stap = (klep, open) => ({ klep, open });
  const goed = [stap('lp', false), stap('egalisatie', true), stap('hp', false)];
  assert.equal(MODEL.ventielVolgorde('uitBedrijf', goed).klaar, true);
  assert.equal(MODEL.ventielVolgorde('uitBedrijf', goed.concat(stap('egalisatie', false))).fout, null);
  // Eerst de egalisatieklep open met HP en LP nog open: de poot spoelt leeg.
  assert.equal(MODEL.ventielVolgorde('uitBedrijf', [stap('egalisatie', true)]).fout, 'allesOpen');
  assert.equal(MODEL.ventielVolgorde('uitBedrijf', [stap('hp', false)]).fout, 'volgorde');
});

test('Ventielblok in de juiste volgorde bedienen: de natte poot blijft gevuld en de meting klopt', () => {
  const cfg = nattePootConfig();
  cfg.proces.h = 1.5;
  cfg.ventielblok = { hp: false, lp: false, egalisatie: false };
  let z = draai(cfg, 2);
  for (const [klep, open] of MODEL.VENTIEL_PROCEDURES.inBedrijf.stappen) {
    cfg.ventielblok[klep] = open;
    z = draai(cfg, 2, 0.5, z);
    assert.equal(z.pootLeeg, false, klep + ' ' + open);
  }
  dichtbij(z.I, 12, 1e-9, 'in bedrijf');
});

test('Zonder storing, ventielblok in bedrijf: dP = HP − LP en de cel ziet de leidingdrukken (ook met ruis)', () => {
  for (const poot of ['droog', 'nat']) {
    const cfg = niveauConfig({ poot });
    let z = MODEL.begintoestand(cfg);
    for (let i = 0; i < 400; i++) {
      cfg.proces.h = 2 + 0.01 * Math.sin(i * 1.7);
      cfg.proces.p_damp = 50 * Math.sin(i / 30);
      z = MODEL.stap(z, cfg, 0.5);
      assert.equal(z.dP, z.p_HP - z.p_LP, poot + ' stap ' + i);
      assert.equal(z.celHP, z.p_HP);
      assert.equal(z.celLP, z.p_LP);
    }
  }
});

test('Bereiken voor de drempel "wijkt af": Pt100 150 °C en 57,3 Ω, niveau 392,4 mbar', () => {
  const pt = MODEL.bereiken(MODEL.standaardConfig());
  dichtbij(pt.T, 150, 1e-9, 'T');
  dichtbij(pt.R, MODEL.cvd(150) - 100, 1e-9, 'R');
  assert.equal(pt.mA, 16);
  assert.equal(pt.ruw, MODEL.RUW_NOMINAAL);
  dichtbij(pt.PV, 150, 1e-9, 'PV');
  const dp = MODEL.bereiken(MODEL.standaardConfigNiveau({ eenheid: 'm' }));
  dichtbij(dp.druk, 392.4, 1e-9, 'druk');
  dichtbij(dp.PV, 4, 1e-9, 'PV m');
  assert.ok(dp.C > 2 && dp.C < 3, 'C ' + dp.C);
  dichtbij(MODEL.bereiken(MODEL.standaardConfigNiveau({ poot: 'nat' })).druk, 392.4, 1e-9, 'druk natte poot');
});
