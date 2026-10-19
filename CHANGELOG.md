# Changelog

Alle noemenswaardige wijzigingen in dit project.

## [0.6.1] - 2026-10-19

### Toegevoegd

- Lesboek hoofdstuk 8: paragraaf “Draadbreuk: 0 mA of storingsstroom?” (`h8-breuk`): breuk vóór de transmitter geeft een storingsstroom (downscale 3,6 of upscale 22 mA), breuk in de lus geeft 0 mA.
- Acht gouden vragen in `tests/vraagbaak.test.js`: per vraag de paragraaf die in de top 5 moet staan (59 tests in totaal).

### Gewijzigd

- Vraagbaak: 8 fragmenten als bronnen in plaats van 5.
- Systeemprompt: geen conclusies buiten de bronnen, “altijd/nooit” alleen als de bron dat zegt, niet jezelf tegenspreken, lopende tekst van 3–6 zinnen, NAMUR-indeling waar de bronnen die geven.

## [0.6.0] - 2026-10-19

### Toegevoegd

- Tabblad Vraagbaak: vraag stellen, zoeken in het lesboek, antwoord via Ollama (indien bereikbaar) met bronnummers en klikbare bronnen.
- Blok `ZOEKEN` (`<script id="zoeken">`): lesboek geknipt in fragmenten van ca. 80–150 woorden binnen een paragraaf; BM25 (k1 1,2, b 0,75); Nederlandse normalisatie (kleine letters, accenten weg, stopwoorden, eenvoudige stam); deelwoorden vanaf 4 tekens met half gewicht; synoniemen mA/milliampère, Pt100/weerstandsthermometer, DCS/PCS.
- Ollama: model uit `/api/tags` (standaard het eerste qwen-model), `/api/chat` met stream aan en `think: false`, top 5 fragmenten als bronnen.
- Terugval zonder Ollama (of bij een CORS-fout): alleen zoekresultaten, plus uitleg over Ollama starten en `OLLAMA_ORIGINS`.
- `tests/vraagbaak.test.js`: normalisatie, stam, knippen, BM25-formule, ranking (“draadbreuk”, “live zero”), deelwoorden en synoniemen (50 tests in totaal).

### Gewijzigd

- Lesboek: “live zero” bij de AI-kaart, “draadbreuk” in hoofdstuk 8 expliciet benoemd.
- `lesboekLijst()`: bij “Probeer het” alleen de uitleg, niet de knoplabels.
- Algemene CSS-regel `[hidden] { display: none !important }`.

## [0.5.0] - 2026-10-19

### Toegevoegd

- Tabblad Oefenen met keuze niveau A of B en een score per onderdeel (rekenopgaven, scenariovragen, storingzoeken), bewaard in localStorage met een knop om te wissen.
- Rekenopgaven met willekeurige getallen. Niveau A: T naar mA, mA naar PV, ruwe waarde naar PV, NAMUR-indeling. Niveau B daarbij: bereikfout, draadweerstand 2-draads, R_lus,max, Callendar-Van Dusen, lekweerstand, filter. Na het antwoord: goed/fout, de wet, de uitwerking stap voor stap en een link naar de lesboekparagraaf.
- Acht scenariovragen (meerkeuze, gehusselde volgorde) met uitleg en lesboeklink.
- Storingzoeken: knop naar de verborgen storing in de simulator; het resultaat telt mee in de score.
- Blok `OPGAVEN` (`<script id="opgaven">`): pure generator; het antwoord komt uit MODEL.
- `tests/opgaven.test.js`: per opgavetype 200 willekeurige opgaven tegen een onafhankelijke MODEL-berekening (41 tests in totaal).

## [0.4.1] - 2026-10-19

### Toegevoegd

- Hoofdstuk 8: paragraaf “Veilig meten” bovenaan (lus openen geeft 0 mA en kan een regelaar of beveiliging laten reageren; overleg met de wachtchef, regelaar op hand, werkvergunning, Ex-goedgekeurde meter, bij voorkeur meten zonder de lus te openen).
- Tabel “Wat je ziet en waar het zit”: verzadiging op 3,8/20,5 mA tegenover storing op 3,6/22 mA, PV die achterloopt (huls of filter), stroom onrustig of verschoven (aardfout).

### Gewijzigd

- “Meten in milliampère”: onderscheid tussen verzadiging en storingsstroom.
- “Wat het doet” in hoofdstuk 8: de alinea over veilig werken is verhuisd naar “Veilig meten”.

## [0.4.0] - 2026-10-19

### Toegevoegd

- Tabblad Lesboek: hoofdstuk 0 (de keten in één oogopslag), 1 t/m 7 (één per schakel) en 8 (storingzoeken langs de keten).
- Vaste opbouw per hoofdstuk: Wat het doet, De wet (formule + stap voor stap), Rekenvoorbeeld met TT-201, In de praktijk, Probeer het.
- “Probeer het” opent de simulator met de gekozen storing en het toonscenario; hoofdstuk 8 start een verborgen storing.
- Vaste paragraaf-id’s (bijv. `h3-wet`), inhoudsopgave met links, en `lesboekLijst()` die het lesboek teruggeeft als lijst `{id, hoofdstuk, kop, tekst}`.

## [0.3.1] - 2026-10-19

### Toegevoegd

- Toonscenario per storing (bijv. helling naar 140 °C, sprong van 20 °C, schommeling rond H, lusbreuk na 1 minuut). De oefenstand start het scenario automatisch; bij een storing die handmatig aan staat verschijnt de knop "Toon symptoom".
- Profiel "Schommeling" (±1,5 °C, periode 20 s).
- MODEL: lekweerstand in de aansluitkop schommelt met het weer, R_lek · (1 + 0,5 · sin(2π t / 120 s)); test erbij (30 in totaal).

### Gewijzigd

- Faceplate: simulatie uitzetten herstelt de storing "Simulatie blijft aan staan", met de melding "Hersteld: simulatie uitgezet". Hetzelfde geldt voor onderdrukking opheffen bij "Alarm onderdrukt en vergeten".
- "Slechte status niet opgemerkt": de breuk komt pas na een minuut, zodat de PV een laatste goede waarde vasthoudt.
- Trend: de viewBox volgt de werkelijke breedte, zodat de tekst ook op smalle schermen leesbaar blijft.

## [0.3.0] - 2026-10-19

### Toegevoegd

- Tabblad Simulator: procestemperatuur met profielen (vast, langzame helling, sprong), pauze en snelheid 1×/10×.
- Meetpunten per schakel (T sensor, R, R gemeten, T berekend, I, ruw, PV, status); een meetpunt kleurt als het afwijkt van een gezonde keten die parallel meedraait. Klik opent de uitleg in het schema.
- Alle 28 storingen uit de lesinhoud aan/uit te zetten, met parameters waar nodig.
- Generieke faceplate (TT-201): PV, balk met grenzen, status, alarmen, simulatie en onderdrukking.
- Trend (T proces en PV, laatste 5 minuten) en alarmlijst met komen/gaan.
- Oefenstand: verborgen storing, antwoord kiezen, daarna uitleg met de wet.
- MODEL: aansluitwijze ingesteld versus aangesloten, drift, vocht in de aansluitkop, kaart zonder voeding of defect, signaalstatus negeren, aparte kaartstatus; 7 tests erbij (29 in totaal).

### Gewijzigd

- Getallen op het scherm zonder duizendtalscheiding, zodat 20903 niet als 20,903 gelezen wordt.

## [0.2.0] - 2026-10-19

### Toegevoegd

- Rekenkern `MODEL` in een eigen scriptblok (`<script id="model">`): pure functies per schakel (huls, Pt100, bedrading, transmitter, lus, AI-kaart, bouwsteen, faceplate-vlaggen) en `stap()` voor één tijdstap door de hele keten.
- `tests/model.test.js`: 22 tests met `node --test`; het MODEL-blok wordt rechtstreeks uit `index.html` geladen.

### Gewijzigd

- Formuleblok: geen maximale regelbreedte meer, zodat formuleregels op een breed scherm niet onnodig afbreken; op smalle schermen loopt een afgebroken regel ingesprongen door.
- Lopende tekst (watHetDoet, uitleg, watGaatMis) toont nu ook sub- en superscript; "R_lus" in de lus-uitleg stond er letterlijk.
- Sub- en superscript verhogen de regelafstand niet meer.

## [0.1.0] - 2026-10-19

Schema inhoudelijk compleet voor de Pt100.

### Gewijzigd

- Sensor, storing slecht contact met de beschermhuls: gekoppeld aan responstijd (eerste orde, verwijzing naar het filter in de AI-bouwsteen) en warmtegeleiding (Fourier), met vuistregel insteekdiepte ≥ ca. 10 × hulsdiameter.
- Sensor, formule en uitleg: responstijd, Fourier en vuistregel insteekdiepte toegevoegd.
- `docs/wetten.md`: responstijd, warmtegeleiding en rekenvoorbeeld insteekdiepte.

## [0.0.6] - 2026-10-19

### Toegevoegd

- AI-bouwsteen, storing 5: filter te zwaar (eerste-orde filter, y(t) = 1 − e^(−t/τ)).
- AI-bouwsteen, formule: APL-grenzen en sprongantwoord van het filter.

### Gewijzigd

- AI-bouwsteen, uitleg: APL-koppeling expliciet (HH/LL = AH/AL, H/L = WH/WL, TH/TL tolerantie) en filter benoemd.
- `docs/wetten.md`: APL-grenzen, filter en rekenvoorbeeld.

## [0.0.5] - 2026-10-19

### Toegevoegd

- AI-kaart: rekenvoorbeeld shunt 250 Ω (4 mA = 1 V, 20 mA = 5 V).
- AI-kaart: ruwe waarde PCS 7/S7 (0..27648 nominaal, oversturing tot 32511, ondersturing tot ca. −4864 ≈ 1,185 mA), doorgegeven aan de AI-bouwsteen.
- AI-bouwsteen, formule: schaling vanuit de ruwe waarde.

### Gewijzigd

- Lus: R_shunt telt mee in R_lus; met 250 Ω blijft ca. 295 Ω over voor kabel en barrière.
- `docs/wetten.md`: ruwe waarde, shunt en rekenvoorbeelden bijgewerkt.

## [0.0.4] - 2026-10-19

### Gewijzigd

- Lus, storing aardfout: in twee stappen (één aardfout bij zwevende voeding meestal onzichtbaar; tweede aardpunt geeft parallel stroompad).
- Lus, watGaatMis: verschil tussen draadbreuk vóór de transmitter (storingsstroom, upscale of downscale) en in de lus (altijd 0 mA).
- Lus, storing draadbreuk: 0 mA ongeacht de upscale/downscale-instelling.
- Lus, formule: stroomwet van Kirchhoff voor het parallelle stroompad toegevoegd.
- `docs/wetten.md`: stroomwet van Kirchhoff en tabel draadbreuk vóór of in de lus.
- Sensor, storing 4: beperkt tot vocht in het sensorelement; vocht in de aansluitkop staat bij bedrading.
- Transmitter, storing bereikfout: rekenvoorbeeld PV_DCS = 0,75 · T (100 °C wordt 75 °C).
- `docs/wetten.md`: parallelschakeling bij de sensor en de bereikfout bij de transmitter.

## [0.0.3] - 2026-10-19

### Gewijzigd

- Bedrading, formule: onderscheid 1 Ω totaal (≈ 2,6 °C) en 1 Ω per ader (≈ 5,2 °C); 0,385 Ω/°C benoemd als gemiddelde over 0–100 °C; lekweerstand toegevoegd.
- Bedrading, storing losse klem: bij 3-draads te hoog óf te laag, afhankelijk van de ader.
- Bedrading, storing draadbreuk: storingsstroom upscale (> 21 mA) of downscale (< 3,6 mA).
- Storingsteksten tonen nu ook sub- en superscript.

### Toegevoegd

- Bedrading, storing 5: vocht of vervuiling in de aansluitkop (lekweerstand parallel aan de sensor).

## [0.0.2] - 2026-10-19

### Toegevoegd

- Tab Schema: SVG van de keten (veld → kast → DCS) met zeven klikbare schakels en ISA-ballon TT-201.
- Detailpaneel per schakel met drie kopjes: Wat het doet, Welke wet erachter zit, Wat er in bedrijf misgaat.
- Inhoud voor `SENSORS.pt100` en alle schakels in `CHAIN`, met 3 of 4 storingen per schakel; alle tekst in `TEKST.nl`.
- Formules als tekst, met `_{...}` en `^{...}` voor sub- en superscript.
- `docs/wetten.md` ingevuld per schakel.

## [0.0.1] - 2026-10-19

### Toegevoegd

- Skelet van de repository: README, licenties (MIT voor code, CC BY-SA 4.0 voor inhoud), `docs/`.
- `index.html`: offline bestand met tabbladen Schema, Simulator, Lesboek en Oefenen (lege placeholders).
- Teksttabel `TEKST` met `t(sleutel)` en terugval naar Nederlands.
- Datamodel `CHAIN` met zeven schakels en `SENSORS` met een leeg `pt100`-skelet.
