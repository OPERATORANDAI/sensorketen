# Wetten

Index van de natuurkundige en elektrotechnische wetten per schakel in de keten. Voorbeeldmetingen: TT-201, Pt100, bereik 0–150 °C (hieronder), en LT-101, niveau met drukverschil (laatste sectie).

| Schakel | Wet | Formule |
|---|---|---|
| Sensor (Pt100) | Callendar-Van Dusen (IEC 60751) | T ≥ 0 °C: R = R0 · (1 + A·T + B·T²)<br>T < 0 °C: R = R0 · (1 + A·T + B·T² + C·(T − 100)·T³)<br>R0 = 100 Ω, A = 3,9083·10⁻³, B = −5,775·10⁻⁷, C = −4,183·10⁻¹² |
| Sensor (Pt100) | Eigen opwarming (Joule) | P = I² · R |
| Sensor (Pt100) | Parallelschakeling (vocht in het element) | 1/Rgemeten = 1/RPt100 + 1/Rlek → meting te laag |
| Sensor (Pt100) | Responstijd sensor + huls (eerste orde; zelfde wet als het filter in de meetbouwsteen) | y(t) = 1 − e^(−t/τ); na τ 63 % van een sprong |
| Sensor (Pt100) | Warmtegeleiding langs de huls (Fourier) | q = −λ · dT/dx; te kleine insteekdiepte → te laag bij heet proces<br>Vuistregel: insteekdiepte L ≥ ca. 10 · dhuls |
| Bedrading | Wet van Ohm | U = I · R<br>2-draads: Rgemeten = RPt100 + 2 · Rdraad<br>Fout ≈ 2 · Rdraad / 0,385 Ω/°C (gemiddelde over 0–100 °C)<br>1 Ω totaal (heen + terug) ≈ 2,6 °C te hoog; 1 Ω per ader ≈ 5,2 °C te hoog<br>3-draads: gecompenseerd bij gelijke aders; 4-draads: valt weg |
| Bedrading | Parallelschakeling (lekweerstand door vocht) | 1/Rgemeten = 1/RPt100 + 1/Rlek → meting te laag |
| Transmitter | Wet van Ohm, brug van Wheatstone (principe), lineaire schaling | R = U / I<br>I = 4 + 16 · (T − Tmin) / (Tmax − Tmin) [mA] |
| Transmitter | Bereikfout (transmitter en DCS ongelijk) | Tx 0–200 °C, DCS 0–150 °C: PV_DCS = 150/200 · T = 0,75 · T |
| Lus | Spanningswet van Kirchhoff | Uvoeding = Utx + I · Rlus<br>Voorwaarde bij 22 mA: Uvoeding ≥ Utx,min + I · Rlus<br>Rlus = Rkabel + Rshunt (in de ingangskaart) (+ barrière) |
| Lus | Stroomwet van Kirchhoff (tweede aardpunt) | Itx = Ikaart + Iaarde → kaart meet niet meer de hele stroom |

### Draadbreuk: vóór of in de lus

| Plaats van de breuk | Stroom | Afhankelijk van instelling transmitter? |
|---|---|---|
| Vóór de transmitter (sensorbedrading) | Storingsstroom: upscale > 21 mA of downscale < 3,6 mA | Ja |
| In de lus (transmitter–kast) | Altijd 0 mA | Nee |
| Ingangskaart (AI) | Wet van Ohm (shunt), NAMUR NE 43 | U = I · Rshunt (250 Ω: 4 mA → 1 V, 20 mA → 5 V)<br>3,8–20,5 mA geldig; ≤ 3,6 of ≥ 21 mA storing; 0 mA draadbreuk |
| Ingangskaart (AI) | ADC, ruwe waarde (PCS 7/S7 als voorbeeld) | ruw = (I − 4) / 16 · 27648<br>4 mA → 0, 20 mA → 27648; oversturing tot 32511 (≈ 22,8 mA); ondersturing tot ≈ −4864 (≈ 1,185 mA) |
| Meetbouwsteen (AI) | Lineaire schaling, grenzen met hysterese | PV = PVmin + (I − 4) / 16 · (PVmax − PVmin)<br>H: komt bij PV ≥ H, gaat bij PV < H − hysterese<br>APL: HH/LL = AH/AL (alarm), H/L = WH/WL (waarschuwing), TH/TL (tolerantie) |
| Meetbouwsteen (AI) | Eerste-orde filter (sprongantwoord) | y(t) = 1 − e^(−t/τ); na τ 63 %, na 3τ 95 %, na 5τ 99 % |
| Faceplate | Geen natuurwet; weergave-afspraak | % = (PV − PVmin) / (PVmax − PVmin) · 100 |

## Kengetallen Pt100

| Grootheid | Waarde |
|---|---|
| R bij 0 °C | 100 Ω |
| R bij 100 °C | 138,5 Ω |
| Gemiddelde gevoeligheid 0–100 °C | ≈ 0,385 Ω/°C |
| Gevoeligheid bij 0 °C / 100 °C | ≈ 0,391 / 0,379 Ω/°C |

## Rekenvoorbeelden

- Insteekdiepte: huls met diameter 12 mm → minstens ca. 120 mm in het proces.
- Bedrading 2-draads: 1 Ω per ader = 2 Ω totaal → 2 / 0,385 ≈ 5,2 °C te hoog.
- Lekweerstand 100 kΩ bij 100 °C: 138,51 Ω wordt 138,31 Ω → ca. 0,5 °C te laag.
- Transmitter TT-201, 0–150 °C: T = 75 °C → I = 4 + 16 · 75/150 = 12 mA.
- Bereikfout: transmitter 0–200 °C, DCS 0–150 °C, T = 100 °C → I = 12 mA → PV_DCS = 75 °C (25 °C te laag).
- Meetbouwsteen (AI) TT-201: I = 12 mA → PV = 0 + 8/16 · 150 = 75 °C.
- Meetbouwsteen (AI) vanuit ruwe waarde (S7): ruw = 13824 → PV = 13824 / 27648 · 150 = 75 °C.
- Filter: τ = 30 s → na 30 s 63 % van een sprong zichtbaar, na 90 s ca. 95 %.
- Lus: 24 V, Utx,min = 12 V → Rlus,max = (24 − 12) / 0,022 ≈ 545 Ω; met Rshunt = 250 Ω blijft ca. 295 Ω over voor kabel en barrière.
- Ingangskaart (AI): Rshunt = 250 Ω → 4 mA = 1 V, 20 mA = 5 V; 12 mA → ruw = 13824.
- Ingangskaart (AI) (S7): ruw 32511 ≈ 22,81 mA; ruw −4864 ≈ 1,185 mA.

## Getallen in de rekenkern (MODEL)

| Grootheid | Waarde |
|---|---|
| Verzadiging transmitter | 3,8 mA en 20,5 mA |
| Burnout transmitter | downscale 3,6 mA, upscale 22 mA |
| Diagnose ingangskaart (AI) (status slecht) | I ≤ 3,6 mA of I ≥ 21 mA |
| Kortsluiting lus (begrenzing kaart) | 25 mA |
| Ruwe waarde S7 | 0..27648 nominaal, begrensd op −4864..32511 |
| Sensorfout transmitter | berekende temperatuur buiten −200..850 °C (IEC 60751) |
| Huls | eerste orde met τ_huls; stationair T_sensor = T_proces − k · (T_proces − T_omg) |
| Aansluitwijze ingesteld > aangesloten | open kring → sensorfout |
| Aansluitwijze ingesteld 2-draads bij 3/4 aangesloten | R_m = R + Ra + Rb |
| Kaart defect | ruwe waarde 32767, status slecht |
| Vocht in de aansluitkop met het weer | R_lek(t) = R_lek · (1 + 0,5 · sin(2π t / 120 s)) |

## Niveau met dP (LT-101)

Tweede voorbeeldmeting (lesboek deel B, hoofdstuk 9 t/m 13): niveau in een vat met water, bereik 0–4 m, gemeten met een drukverschiltransmitter. Schakels vóór de transmitter: vat → impulsleidingen + 3-ventielblok → meetcel. Vanaf de transmitter is de keten gelijk aan die van TT-201. g = 9,81 m/s², 1 mbar = 100 Pa.

| Schakel | Wet | Formule |
|---|---|---|
| Vat | Hydrostatische druk | p = ρ · g · h (h = niveau boven de HP-aftakking)<br>Droge poot: dP = ρ · g · h<br>Natte poot: dP = ρ · g · h − ρref · g · H (H = afstand tussen de aftakkingen)<br>LT-101, water, 2 m: dP = 196,2 mbar<br>Dichtheidsfout: haangewezen = h · ρecht / ρingesteld |
| Impulsleidingen + 3-ventielblok | Hydrostatische druk in de leidingen | Druk aan de cel = druk in het vat + vloeistofkolom in de leiding<br>Droge poot: pLP = pdamp; natte poot: pLP = pdamp + ρref · g · H<br>Condensaat in de droge poot: dP = ρ · g · h − ρc · g · hc (te laag)<br>Gasbel in de HP-leiding: dP = ρ · g · (h − L) (te laag)<br>Egalisatieklep open: pHP = pLP → dP = 0<br>Blokklep dicht: die kant van de cel houdt de druk van het moment van sluiten vast<br>Egalisatie open terwijl HP en LP open staan: natte poot spoelt leeg, droge poot loopt vol product (blijvend tot vullen of aftappen)<br>Verstopte leiding: de druk achter de prop blijft staan |
| Meetcel | Capaciteit van een condensator | C = ε · A / d, ε = ε0 · εr (ε0 = 8,854·10⁻¹² F/m)<br>Membraan buigt x naar LP: CHP = ε·A/(d + x), CLP = ε·A/(d − x)<br>(CLP − CHP) / (CLP + CHP) = x / d, evenredig met dP<br>Piëzoresistief: brug van Wheatstone |
| Transmitter (dP) | Lineaire schaling (geen worteltrekking) | I = 4 + 16 · (dP − LRV) / (URV − LRV) [mA]<br>LRV = ρingesteld · g · hmin − ρref · g · H, URV = ρingesteld · g · hmax − ρref · g · H (droge poot: zonder ρref-term)<br>Droge poot 0–4 m water: LRV = 0, URV = 392,4 mbar<br>Natte poot H = 3 m water: LRV = −294,3 mbar (elevatie), URV = 0<br>NAMUR NE 43: begrenzing 3,8 en 20,5 mA; storing ≤ 3,6 of ≥ 21 mA |

| Storing | Effect |
|---|---|
| Dichtheid anders dan ingesteld | haangewezen = h · ρecht / ρingesteld (900 i.p.v. 1000 → 10 % te laag), status goed |
| HP-leiding verstopt | druk aan HP-kant bevriest → dP bevriest op de waarde van dat moment |
| LP-leiding verstopt | druk aan LP-kant bevriest → niveau wordt gevolgd, maar een drukverandering in het vat lijkt niveau |
| Impulsleiding lekt | druk aan die kant zakt met een vaste snelheid (niet onder atmosfeer) → HP: te laag, natte poot: te hoog |
| Droge poot loopt vol condensaat | extra kolom ρc · g · hc aan LP (hc ≤ H) → te laag |
| Natte poot loopt leeg | referentiekolom korter → te hoog |
| Gas in HP-leiding | ontbrekende vloeistofkolom ρ · g · L → te laag |
| Egalisatieklep open | dP = 0. Droge poot: 4 mA, het vat lijkt leeg. Natte poot: dP = 0 = URV → 20 mA → PV 100 %, status goed: een leeg vat lijkt vol (gevaarlijk) |
| Meetcel defect | sensorfout → storingsstroom 3,6 of 22 mA, status slecht |
| Bereik meetcel te klein | membraan tegen de steun → meting blijft hangen op het celbereik |
| Nulpunt meetcel verschoven | hele meting een vast aantal mbar verschoven; bij open egalisatieklep ≠ 0 mbar |
| Bereik transmitter anders dan in het DCS | Tx 0–5 m, DCS 0–4 m: PV = 0,8 · h |
| Elevatie niet ingesteld (natte poot) | LRV = 0 i.p.v. −ρref · g · H → altijd ≤ 4 mA, begrensd op 3,8 mA: het vat lijkt leeg |
| Vaste stroom na lustest | meting beweegt niet meer |

Bediening 3-ventielblok: in bedrijf nemen = egalisatie open, HP open, egalisatie dicht, LP open; uit bedrijf in omgekeerde volgorde (LP dicht, egalisatie open, HP dicht, egalisatie dicht of open volgens de afspraken). Nooit de egalisatieklep openen terwijl HP en LP allebei open staan (natte poot spoelt leeg). Aftappen, ontluchten en vullen alleen met werkvergunning, juiste PBM en in overleg met de wachtchef.

Rekenvoorbeelden:

- Droge poot, 2 m water: dP = 1000 · 9,81 · 2 = 19 620 Pa = 196,2 mbar; bereik 0–392,4 mbar (0–4 m) → I = 12 mA.
- Natte poot, H = 3 m water: LRV = −294,3 mbar; leeg → −294,3 mbar = 4 mA; halfvol → −147,2 mbar = 12 mA; vol → 0 mbar = 20 mA.
- Dichtheid 900 kg/m³, ingesteld 1000: 2 m wordt 1,8 m aangewezen (10 % te laag).
- Condensaat 0,5 m water in de droge poot bij 2 m: dP = 196,2 − 49,05 ≈ 147,2 mbar → 1,5 m aangewezen.
- Meetcel LT-101: A = 2 cm², d = 0,2 mm, εr = 2,7 → C ≈ 23,9 pF in rust; bij 196,2 mbar CLP ≈ 25,1 pF, CHP ≈ 22,8 pF.
