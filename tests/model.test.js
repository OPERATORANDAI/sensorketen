'use strict';

// Tests voor de rekenkern. Draaien met: node --test tests/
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

// Config zonder hulsfout, filter en draadweerstand: de keten rekent dan exact.
function schoneConfig() {
  const cfg = MODEL.standaardConfig();
  cfg.huls.k = 0;
  cfg.bouwsteen.tau_f = 0;
  cfg.bedrading.schakeling = 4;
  cfg.transmitter.schakeling = 4;
  return cfg;
}

function draai(cfg, seconden = 10, dt = 0.5) {
  let toestand = MODEL.begintoestand(cfg);
  for (let t = 0; t < seconden; t += dt) toestand = MODEL.stap(toestand, cfg, dt);
  return toestand;
}

test('Pt100: R(0) = 100 Ω, R(100) = 138,51 Ω, R(−100) = 60,26 Ω', () => {
  dichtbij(MODEL.cvd(0), 100, 1e-9, 'R(0)');
  dichtbij(MODEL.cvd(100), 138.51, 0.005, 'R(100)');
  dichtbij(MODEL.cvd(-100), 60.26, 0.005, 'R(−100)');
});

test('Inverse CVD geeft de temperatuur terug (−150 tot 800 °C)', () => {
  for (const T of [-150, -50, -0.5, 0, 75, 300, 800]) {
    dichtbij(MODEL.cvdInvers(MODEL.cvd(T)), T, 1e-6, `T = ${T}`);
  }
});

test('Keten: 75 °C → 12 mA → ruw 13824 → PV 75 °C', () => {
  const cfg = schoneConfig();
  const tx = MODEL.transmitter(MODEL.cvd(75), cfg.transmitter);
  dichtbij(tx.I, 12, 1e-9, 'stroom');
  const kaart = MODEL.aiKaart(tx.I, cfg.kaart);
  assert.equal(kaart.ruw, 13824);
  dichtbij(MODEL.schaal(kaart.ruw, cfg.bouwsteen), 75, 1e-9, 'PV');

  const eind = draai(cfg);
  dichtbij(eind.I, 12, 1e-6, 'stroom (hele keten)');
  dichtbij(eind.PV, 75, 0.01, 'PV (hele keten)');
  assert.equal(eind.status, 'goed');
});

test('2-draads: 1 Ω totaal ≈ +2,6 °C, 1 Ω per ader ≈ +5,2 °C', () => {
  const cfg = schoneConfig();
  cfg.proces.T = 50;
  cfg.bedrading.schakeling = 2;
  cfg.transmitter.schakeling = 2;
  cfg.bedrading.Ra = 0.5;
  cfg.bedrading.Rb = 0.5;
  dichtbij(draai(cfg).T_m - 50, 2.6, 0.05, 'fout bij 1 Ω totaal');
  cfg.bedrading.Ra = 1;
  cfg.bedrading.Rb = 1;
  dichtbij(draai(cfg).T_m - 50, 5.2, 0.05, 'fout bij 1 Ω per ader');
});

test('3-draads: gelijke aders compenseren, klemfout op a te hoog, op b te laag', () => {
  const cfg = schoneConfig();
  cfg.proces.T = 50;
  cfg.bedrading.schakeling = 3;
  cfg.transmitter.schakeling = 3;
  dichtbij(draai(cfg).T_m, 50, 1e-6, 'gelijke aders');
  cfg.bedrading.klem = { ader: 'a', R: 1 };
  dichtbij(draai(cfg).T_m - 50, 2.6, 0.05, 'klem op meetader');
  cfg.bedrading.klem = { ader: 'b', R: 1 };
  dichtbij(draai(cfg).T_m - 50, -2.6, 0.05, 'klem op compensatieader');
});

test('4-draads: draadweerstand doet niet mee', () => {
  const cfg = schoneConfig();
  cfg.bedrading.Ra = 5;
  cfg.bedrading.Rb = 5;
  cfg.bedrading.klem = { ader: 'a', R: 3 };
  dichtbij(draai(cfg).T_m, 75, 1e-6, 'T_m');
});

test('Lekweerstand 100 kΩ bij 100 °C: ca. 0,5 °C te laag', () => {
  const cfg = schoneConfig();
  cfg.proces.T = 100;
  cfg.sensor.R_lek = 100e3;
  dichtbij(draai(cfg).T_m - 100, -0.5, 0.05, 'fout');
});

test('Draadbreuk sensorkant: downscale 3,6 mA, upscale 22 mA, status slecht', () => {
  const cfg = schoneConfig();
  cfg.bedrading.breuk = true;
  let eind = draai(cfg);
  assert.equal(eind.sensorfout, true);
  assert.equal(eind.I, 3.6);
  assert.equal(eind.status, 'slecht');
  cfg.transmitter.burnout = 'upscale';
  eind = draai(cfg);
  assert.equal(eind.I, 22);
  assert.equal(eind.status, 'slecht');
});

test('Lusbreuk: altijd 0 mA, ongeacht burnout; zonder diagnose PV onder het bereik', () => {
  const cfg = schoneConfig();
  cfg.lus.breuk = true;
  for (const burnout of ['downscale', 'upscale']) {
    cfg.transmitter.burnout = burnout;
    const eind = draai(cfg);
    assert.equal(eind.I, 0);
    assert.equal(eind.ruw, MODEL.RUW_MIN);
    assert.equal(eind.status, 'slecht');
  }
  cfg.kaart.diagnose = false;
  const eind = draai(cfg);
  assert.equal(eind.status, 'goed');
  assert.ok(eind.PV < 0, `PV = ${eind.PV}`);
});

test('Lusweerstand te groot: stroom blijft hangen onder 20 mA', () => {
  const cfg = schoneConfig();
  cfg.proces.T = 150;
  cfg.lus.R_kabel = 400;
  const eind = draai(cfg);
  dichtbij(eind.I_tx, 20, 1e-6, 'transmitter wil');
  dichtbij(eind.I, 12 / 650 * 1000, 1e-6, 'lus haalt');
  assert.ok(eind.I < 20);
});

test('Kortsluiting in de lus: 25 mA, ruw begrensd op 32511, status slecht', () => {
  const cfg = schoneConfig();
  cfg.lus.kortsluiting = true;
  const eind = draai(cfg);
  assert.equal(eind.I, 25);
  assert.equal(eind.ruw, MODEL.RUW_MAX);
  assert.equal(eind.status, 'slecht');
});

test('Aardfout: één aardpunt alleen een melding, twee aardpunten verstoren de stroom', () => {
  const cfg = schoneConfig();
  cfg.lus.aardpunten = 1;
  let eind = draai(cfg);
  assert.equal(eind.aardfoutmelding, true);
  dichtbij(eind.I, 12, 1e-9, 'stroom bij één aardpunt');
  cfg.lus.aardpunten = 2;
  eind = draai(cfg);
  dichtbij(eind.I, 12 + cfg.lus.aardOffset, 1e-9, 'stroom bij twee aardpunten (rnd 0,5)');
  const ruis = MODEL.lus(12, cfg.lus, 1).I - MODEL.lus(12, cfg.lus, 0).I;
  assert.ok(ruis > 0, 'ruis verandert de stroom');
});

test('Bereikfout: transmitter 0–200, DCS 0–150, 100 °C → PV 75 °C', () => {
  const cfg = schoneConfig();
  cfg.proces.T = 100;
  cfg.transmitter.Tmax = 200;
  dichtbij(draai(cfg).PV, 75, 0.01, 'PV');
});

test('Transmitter op Pt1000 ingesteld met een Pt100: sensorfout', () => {
  const cfg = schoneConfig();
  cfg.transmitter.sensortype = 'pt1000';
  const eind = draai(cfg);
  assert.equal(eind.sensorfout, true);
  assert.equal(eind.status, 'slecht');
});

test('Kortsluiting in het element: sensorfout', () => {
  const cfg = schoneConfig();
  cfg.sensor.kortsluiting = true;
  assert.equal(draai(cfg).sensorfout, true);
});

test('Transmitter begrenst op 3,8 en 20,5 mA (NE 43)', () => {
  const cfg = schoneConfig();
  cfg.proces.T = -50;
  dichtbij(draai(cfg).I, 3.8, 1e-9, 'onder bereik');
  cfg.proces.T = 200;
  dichtbij(draai(cfg).I, 20.5, 1e-9, 'boven bereik');
});

test('Vaste stroom na lustest: meting beweegt niet mee', () => {
  const cfg = schoneConfig();
  cfg.transmitter.vasteStroom = 8;
  for (const T of [20, 75, 140]) {
    cfg.proces.T = T;
    assert.equal(draai(cfg).I, 8);
  }
});

test('Huls: na τ 63 % van een sprong, stationaire fout k · (T − T_omg)', () => {
  const cfg = MODEL.standaardConfig();
  cfg.huls.k = 0;
  let T = MODEL.huls(20, { T: 120, T_omg: 20 }, cfg.huls, cfg.huls.tau);
  dichtbij((T - 20) / 100, 0.632, 0.001, 'fractie na τ');
  cfg.huls.k = 0.05;
  T = MODEL.huls(0, { T: 120, T_omg: 20 }, { tau: 0, k: 0.05 }, 1);
  dichtbij(T, 115, 1e-9, 'stationair met k = 0,05');
});

test('Filter: na τ_f 63 %, na 3τ_f 95 % van een sprong', () => {
  dichtbij(MODEL.filter(0, 100, 30, 30), 63.2, 0.05, 'na τ');
  let y = 0;
  for (let i = 0; i < 90; i++) y = MODEL.filter(y, 100, 30, 1);
  dichtbij(y, 95.0, 0.05, 'na 3τ');
});

test('Alarm H met hysterese: komt bij 120, blijft bij 119, gaat weg onder 118', () => {
  const g = MODEL.standaardConfig().bouwsteen.grenzen;
  let a = { HH: false, H: false, L: false, LL: false };
  a = MODEL.alarmen(119.9, a, g);
  assert.equal(a.H, false);
  a = MODEL.alarmen(120, a, g);
  assert.equal(a.H, true);
  a = MODEL.alarmen(119, a, g);
  assert.equal(a.H, true);
  a = MODEL.alarmen(117.9, a, g);
  assert.equal(a.H, false);
  a = MODEL.alarmen(9, a, g);
  assert.equal(a.L, true);
  assert.equal(a.LL, true);
});

test('Slechte status: laatste waarde vasthouden of vervangwaarde', () => {
  const cfg = schoneConfig();
  let toestand = MODEL.begintoestand(cfg);
  toestand = MODEL.stap(toestand, cfg, 0.5);
  cfg.lus.breuk = true;
  const vast = MODEL.stap(toestand, cfg, 0.5);
  assert.equal(vast.status, 'slecht');
  dichtbij(vast.PV, 75, 0.01, 'vastgehouden PV');
  cfg.bouwsteen.bijSlecht = 'vervang';
  cfg.bouwsteen.vervangwaarde = -10;
  assert.equal(MODEL.stap(toestand, cfg, 0.5).PV, -10);
});

test('Faceplate: simulatie overschrijft PV, onderdrukking houdt meldingen tegen', () => {
  const cfg = schoneConfig();
  cfg.faceplate.simulatie = true;
  cfg.faceplate.simWaarde = 125;
  let eind = draai(cfg);
  assert.equal(eind.PV, 125);
  assert.equal(eind.status, 'simulatie');
  assert.equal(eind.alarmen.H, true);
  assert.equal(eind.gemeld.H, true);
  cfg.faceplate.onderdrukt = true;
  eind = draai(cfg);
  assert.equal(eind.alarmen.H, true);
  assert.equal(eind.gemeld.H, false);
});

test('Aansluitwijze: transmitter verwacht meer aders dan er zijn → open → sensorfout', () => {
  const cfg = schoneConfig();
  cfg.bedrading.schakeling = 2;
  cfg.transmitter.schakeling = 3;
  let eind = draai(cfg);
  assert.equal(eind.sensorfout, true);
  assert.equal(eind.status, 'slecht');
  cfg.bedrading.schakeling = 3;
  cfg.transmitter.schakeling = 4;
  eind = draai(cfg);
  assert.equal(eind.sensorfout, true);
});

test('Aansluitwijze: ingesteld 2-draads bij 3- of 4-draads aangesloten → R + Ra + Rb, te hoog', () => {
  const cfg = schoneConfig();
  cfg.proces.T = 50;
  cfg.transmitter.schakeling = 2;
  for (const aangesloten of [3, 4]) {
    cfg.bedrading.schakeling = aangesloten;
    const eind = draai(cfg);
    dichtbij(eind.R_m - eind.R, 1, 1e-9, `extra weerstand bij ${aangesloten}-draads`);
    dichtbij(eind.T_m - 50, 2.6, 0.05, `fout bij ${aangesloten}-draads`);
  }
  // Ingesteld 3-draads bij 4-draads aangesloten: werkt als 3-draads, gecompenseerd.
  cfg.bedrading.schakeling = 4;
  cfg.transmitter.schakeling = 3;
  dichtbij(draai(cfg).T_m, 50, 1e-6, '3 op 4');
});

test('Drift in de transmitter: T_m en PV schuiven mee', () => {
  const cfg = schoneConfig();
  cfg.transmitter.drift = 3;
  const eind = draai(cfg);
  dichtbij(eind.T_m, 78, 1e-6, 'T_m');
  dichtbij(eind.PV, 78, 0.01, 'PV');
});

test('Vocht in de aansluitkop: R van de sensor klopt, R gemeten te laag', () => {
  const cfg = schoneConfig();
  cfg.proces.T = 100;
  cfg.bedrading.R_lek = 100e3;
  const eind = draai(cfg);
  dichtbij(eind.R, MODEL.cvd(100), 1e-9, 'R sensor');
  assert.ok(eind.R_m < eind.R);
  dichtbij(eind.T_m - 100, -0.5, 0.05, 'fout');
});

test('Ingangskaart (AI): geen voeding → 0 mA; kaart defect → ruw 32767, status slecht', () => {
  const cfg = schoneConfig();
  cfg.kaart.voeding = false;
  let eind = draai(cfg);
  assert.equal(eind.I, 0);
  assert.equal(eind.status, 'slecht');
  cfg.kaart.voeding = true;
  cfg.kaart.defect = true;
  eind = draai(cfg);
  dichtbij(eind.I, 12, 1e-9, 'stroom in de lus');
  assert.equal(eind.ruw, MODEL.RUW_STORING);
  assert.equal(eind.status, 'slecht');
});

test('Signaalstatus genegeerd: bij lusbreuk status goed en PV onder het bereik', () => {
  const cfg = schoneConfig();
  cfg.lus.breuk = true;
  cfg.bouwsteen.statusNegeren = true;
  const eind = draai(cfg);
  assert.equal(eind.status, 'goed');
  assert.ok(eind.PV < 0, `PV = ${eind.PV}`);
});

test('Kaartstatus blijft apart zichtbaar naast de status van de bouwsteen', () => {
  const cfg = schoneConfig();
  cfg.faceplate.simulatie = true;
  let eind = draai(cfg);
  assert.equal(eind.kaartStatus, 'goed');
  assert.equal(eind.status, 'simulatie');
  cfg.faceplate.simulatie = false;
  cfg.lus.breuk = true;
  cfg.bouwsteen.statusNegeren = true;
  eind = draai(cfg);
  assert.equal(eind.kaartStatus, 'slecht');
  assert.equal(eind.status, 'goed');
});

test('Vocht in de aansluitkop schommelt met het weer (sinus, periode 120 s)', () => {
  const b = { ...MODEL.standaardConfig().bedrading, schakeling: 4, R_lek: 10e3, lekSchommeling: 0.5, lekPeriode: 120 };
  const R = MODEL.cvd(100);
  const droog = MODEL.bedrading(R, b, 4, 30);    // sin = 1: R_lek 15 kΩ
  const nat = MODEL.bedrading(R, b, 4, 90);      // sin = −1: R_lek 5 kΩ
  dichtbij(droog, 1 / (1 / R + 1 / 15e3), 1e-9, 'R_m bij 15 kΩ');
  dichtbij(nat, 1 / (1 / R + 1 / 5e3), 1e-9, 'R_m bij 5 kΩ');
  dichtbij(MODEL.bedrading(R, b, 4, 150), droog, 1e-9, 'na één periode gelijk');
  assert.ok(nat < droog);
});
