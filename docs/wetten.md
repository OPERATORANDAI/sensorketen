# Wetten

Index van de natuurkundige en elektrotechnische wetten per schakel in de keten. Voorbeeldmeting: TT-201, Pt100, bereik 0–150 °C.

| Schakel | Wet | Formule |
|---|---|---|
| Sensor (Pt100) | Callendar-Van Dusen (IEC 60751) | T ≥ 0 °C: R = R0 · (1 + A·T + B·T²)<br>T < 0 °C: R = R0 · (1 + A·T + B·T² + C·(T − 100)·T³)<br>R0 = 100 Ω, A = 3,9083·10⁻³, B = −5,775·10⁻⁷, C = −4,183·10⁻¹² |
| Sensor (Pt100) | Eigen opwarming (Joule) | P = I² · R |
| Sensor (Pt100) | Parallelschakeling (vocht in het element) | 1/Rgemeten = 1/RPt100 + 1/Rlek → meting te laag |
| Sensor (Pt100) | Responstijd sensor + huls (eerste orde; zelfde wet als het filter in de AI-bouwsteen) | y(t) = 1 − e^(−t/τ); na τ 63 % van een sprong |
| Sensor (Pt100) | Warmtegeleiding langs de huls (Fourier) | q = −λ · dT/dx; te kleine insteekdiepte → te laag bij heet proces<br>Vuistregel: insteekdiepte L ≥ ca. 10 · dhuls |
| Bedrading | Wet van Ohm | U = I · R<br>2-draads: Rgemeten = RPt100 + 2 · Rdraad<br>Fout ≈ 2 · Rdraad / 0,385 Ω/°C (gemiddelde over 0–100 °C)<br>1 Ω totaal (heen + terug) ≈ 2,6 °C te hoog; 1 Ω per ader ≈ 5,2 °C te hoog<br>3-draads: gecompenseerd bij gelijke aders; 4-draads: valt weg |
| Bedrading | Parallelschakeling (lekweerstand door vocht) | 1/Rgemeten = 1/RPt100 + 1/Rlek → meting te laag |
| Transmitter | Wet van Ohm, brug van Wheatstone (principe), lineaire schaling | R = U / I<br>I = 4 + 16 · (T − Tmin) / (Tmax − Tmin) [mA] |
| Transmitter | Bereikfout (transmitter en DCS ongelijk) | Tx 0–200 °C, DCS 0–150 °C: PV_DCS = 150/200 · T = 0,75 · T |
| Lus | Spanningswet van Kirchhoff | Uvoeding = Utx + I · Rlus<br>Voorwaarde bij 22 mA: Uvoeding ≥ Utx,min + I · Rlus<br>Rlus = Rkabel + Rshunt (ingang AI-kaart) (+ barrière) |
| Lus | Stroomwet van Kirchhoff (tweede aardpunt) | Itx = Ikaart + Iaarde → kaart meet niet meer de hele stroom |

### Draadbreuk: vóór of in de lus

| Plaats van de breuk | Stroom | Afhankelijk van instelling transmitter? |
|---|---|---|
| Vóór de transmitter (sensorbedrading) | Storingsstroom: upscale > 21 mA of downscale < 3,6 mA | Ja |
| In de lus (transmitter–kast) | Altijd 0 mA | Nee |
| AI-kaart | Wet van Ohm (shunt), NAMUR NE 43 | U = I · Rshunt (250 Ω: 4 mA → 1 V, 20 mA → 5 V)<br>3,8–20,5 mA geldig; ≤ 3,6 of ≥ 21 mA storing; 0 mA draadbreuk |
| AI-kaart | ADC, ruwe waarde (PCS 7/S7 als voorbeeld) | ruw = (I − 4) / 16 · 27648<br>4 mA → 0, 20 mA → 27648; oversturing tot 32511 (≈ 22,8 mA); ondersturing tot ≈ −4864 (≈ 1,185 mA) |
| AI-bouwsteen | Lineaire schaling, grenzen met hysterese | PV = PVmin + (I − 4) / 16 · (PVmax − PVmin)<br>H: komt bij PV ≥ H, gaat bij PV < H − hysterese<br>APL: HH/LL = AH/AL (alarm), H/L = WH/WL (waarschuwing), TH/TL (tolerantie) |
| AI-bouwsteen | Eerste-orde filter (sprongantwoord) | y(t) = 1 − e^(−t/τ); na τ 63 %, na 3τ 95 %, na 5τ 99 % |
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
- AI-bouwsteen TT-201: I = 12 mA → PV = 0 + 8/16 · 150 = 75 °C.
- AI-bouwsteen vanuit ruwe waarde (S7): ruw = 13824 → PV = 13824 / 27648 · 150 = 75 °C.
- Filter: τ = 30 s → na 30 s 63 % van een sprong zichtbaar, na 90 s ca. 95 %.
- Lus: 24 V, Utx,min = 12 V → Rlus,max = (24 − 12) / 0,022 ≈ 545 Ω; met Rshunt = 250 Ω blijft ca. 295 Ω over voor kabel en barrière.
- AI-kaart: Rshunt = 250 Ω → 4 mA = 1 V, 20 mA = 5 V; 12 mA → ruw = 13824.
- AI-kaart (S7): ruw 32511 ≈ 22,81 mA; ruw −4864 ≈ 1,185 mA.

## Getallen in de rekenkern (MODEL)

| Grootheid | Waarde |
|---|---|
| Verzadiging transmitter | 3,8 mA en 20,5 mA |
| Burnout transmitter | downscale 3,6 mA, upscale 22 mA |
| Diagnose AI-kaart (status slecht) | I ≤ 3,6 mA of I ≥ 21 mA |
| Kortsluiting lus (begrenzing kaart) | 25 mA |
| Ruwe waarde S7 | 0..27648 nominaal, begrensd op −4864..32511 |
| Sensorfout transmitter | berekende temperatuur buiten −200..850 °C (IEC 60751) |
| Huls | eerste orde met τ_huls; stationair T_sensor = T_proces − k · (T_proces − T_omg) |
| Aansluitwijze ingesteld > aangesloten | open kring → sensorfout |
| Aansluitwijze ingesteld 2-draads bij 3/4 aangesloten | R_m = R + Ra + Rb |
| Kaart defect | ruwe waarde 32767, status slecht |
| Vocht in de aansluitkop met het weer | R_lek(t) = R_lek · (1 + 0,5 · sin(2π t / 120 s)) |

## Niveau met dP (LT-101, rekenkern)

Tweede voorbeeldmeting, nog alleen in `MODEL` (geen schermtekst): niveau in een vat met een drukverschiltransmitter. Schakels vóór de transmitter: vat → impulsleidingen + ventielblok → meetcel. Vanaf de transmitter is de keten gelijk aan die van TT-201. g = 9,81 m/s², 1 mbar = 100 Pa.

| Schakel | Wet | Formule |
|---|---|---|
| Vat | Hydrostatische druk | p = ρ · g · h<br>Droge poot: dP = ρ · g · h<br>Natte poot: dP = ρ · g · h − ρref · g · H (H = afstand tussen de aftakkingen) |
| Meetcel | Capaciteit van een condensator | C = ε · A / d; membraan buigt x: CHP = ε·A/(d + x), CLP = ε·A/(d − x)<br>(CLP − CHP) / (CLP + CHP) = x / d ~ dP |
| Transmitter | Lineaire schaling (geen worteltrekking) | I = 4 + 16 · (dP − LRV) / (URV − LRV) [mA]<br>Natte poot: LRV negatief (elevatie) |
| AI-bouwsteen | Dichtheidsfout | hind = h · ρecht / ρingesteld |

| Storing | Effect in de rekenkern |
|---|---|
| HP-leiding verstopt | druk aan HP-kant bevriest → dP bevriest op de waarde van dat moment |
| LP-leiding verstopt | druk aan LP-kant bevriest → niveau wordt gevolgd, maar een drukverandering in het vat lijkt niveau |
| Impulsleiding lekt | druk aan die kant zakt met een vaste snelheid (niet onder atmosfeer) → dP drijft weg |
| Droge poot loopt vol condensaat | extra kolom ρcond · g · hcond aan LP (hcond ≤ H) → te laag |
| Natte poot loopt leeg | referentiekolom kleiner → te hoog |
| Gas in HP-leiding | ontbrekende vloeistofkolom ρ · g · Lgas → te laag |
| Dichtheid anders dan ingesteld | hind = h · ρecht / ρingesteld |
| Egalisatieklep open | dP = 0 (droge poot: 4 mA, leeg; natte poot: 20 mA, vol) |

Rekenvoorbeelden:

- Droge poot, 2 m water: dP = 1000 · 9,81 · 2 = 19 620 Pa = 196,2 mbar; bereik 0–392,4 mbar (0–4 m) → I = 12 mA.
- Natte poot, H = 3 m water: LRV = −294,3 mbar; leeg → −294,3 mbar = 4 mA; vol → 0 mbar = 20 mA.
- Dichtheid 900 kg/m³, ingesteld 1000: 2 m wordt 1,8 m aangewezen (10 % te laag).
