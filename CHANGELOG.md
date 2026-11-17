# Changelog

Alle noemenswaardige wijzigingen in dit project. De stappen van de ontwikkeling (v0.0.1 tot en met v0.6.1) staan in de git-geschiedenis.

## [1.1.6] - 2026-11-17

Licentie MIT en schermafbeelding, als voorbereiding op publiceren. De inhoud, `MODEL`, `OPGAVEN` en `ZOEKEN` zijn niet veranderd.

### Gewijzigd

- **Licentie**: code én inhoud (lesteksten, uitleg, oefeningen, schema’s) vallen nu allebei onder MIT. De aparte inhoudslicentie (CC BY-SA 4.0, `LICENSE-CONTENT.md`) is vervallen.
- `LICENSE`: copyrightregel is nu "Copyright (c) 2026 Wouter de Weerd".
- README: de kop Licenties is één regel; de schermafbeelding staat onder de inleiding.
- `index.html`: commentaarregel met copyright en licentie direct onder `<!doctype html>`; `<title>` bevat "Sensorketen" als terugval voor GitHub en zoekmachines (`document.title = t('app.titel')` blijft).

### Toegevoegd

- `docs/schermafbeelding.png`: het tabblad Schema met TT-201 (1400 × 900).

### Verwijderd

- `LICENSE-CONTENT.md`.

## [1.1.5] - 2026-10-19

Naamgeving AI: AI is in deze module altijd Analog Input (analoge ingang), nooit kunstmatige intelligentie.

### Gewijzigd

- In alle schermtekst heet de AI-kaart nu "Ingangskaart (AI)" en de AI-bouwsteen "Meetbouwsteen (AI)" (het AI-kanaal: "ingangskanaal (AI)"). In het schema staan die namen op twee regels.
- Bij het eerste gebruik in hoofdstuk 0, in hoofdstuk 5 en 6 en in de schakelteksten van de ingangskaart en de meetbouwsteen: "AI = Analog Input, analoge ingang (niet: kunstmatige intelligentie)". Hoofdstuk 5 noemt ook de gangbare naam AI-kaart.
- Vraagbaak: het taalmodel heet "taalmodel"; de systeemregel zegt dat AI hier altijd analoge ingang betekent.
- README, `docs/wetten.md` en `docs/ontwerpkeuzes.md` gebruiken dezelfde namen.

### Toegevoegd

- Gouden vraag "Wat is een AI-kaart?" → de paragraaf over de ingangskaart (`h5-doet`).

## [1.1.4] - 2026-10-19

Toestand en actie gescheiden; nooit alleen kleur.

### Gewijzigd

- **Klepknoppen**: de knoptekst is de actie ("HP openen", "HP sluiten", idem LP en egalisatie), in neutrale stijl. Ernaast een toestandslabel "○ OPEN" of "● DICHT", ook te onderscheiden zonder kleur (symbool, tekst en doorgetrokken of gestippelde rand).
- **Klepoefening**: de startknoppen hebben dezelfde neutrale stijl (ook in Oefenen). Alleen tijdens een oefening staat er een opvallende balk "Oefening loopt (…): stap X van Y" met de knop "Stoppen".
- **Tekening ventielblok**: bij elke klep de tekst "open" of "dicht"; legenda onder de tekening (wit symbool = open, zwart = dicht, gekleurde leiding = onder druk, grijze stippellijn = achter een dichte klep). Leidingdelen achter een dichte klep zijn grijs en gestippeld.
- **Zelfde principe elders**: simulatie en onderdrukking op de faceplate ("Simulatie aanzetten" / "Simulatie uitzetten" met "● AAN" / "○ UIT"), elke storing in de lijst met "● AAN" / "○ UIT", pauze met "▶ LOOPT" / "❚❚ PAUZE" naast de knop. Keuzegroepen (snelheid, niveau A/B) krijgen naast de kleur een ✓; goed en fout bij antwoorden een ✓ of ✗; een actief alarm op de faceplate een ▲.
- Stappenlijst van de klepoefening zonder dubbele nummering.

## [1.1.3] - 2026-10-19

### Toegevoegd

- **Oefenen, onderdeel "Ventielblok bedienen"** (alleen bij LT-101): de knoppen "In bedrijf nemen" en "Uit bedrijf nemen" openen de simulator met de klepoefening gestart.
- **Score**: de klepoefening telt mee als vierde onderdeel ("Ventielblok"); elke oefening telt één keer, goed of fout.

### Gewijzigd

- **Simulator**: de klepoefening staat in een eigen kader direct onder de kleppen, met een korte uitleg erboven.
- **Na afloop van een klepoefening** (goed of fout): knop "Ventielblok terug in bedrijfsstand", zodat er geen klep ongemerkt dicht blijft.

## [1.1.2] - 2026-10-19

### Gewijzigd

- **Kaarten in de simulator**: label en waarde blijven altijd binnen de kaart. Past het niet naast elkaar, dan schuift de waarde rechts onder het label; cijfers met tabular-nums, niets wordt afgekapt. Acht kaarten (LT-101) staan tot 1400 px in vier kolommen.
- **Drempel "wijkt af"**: 0,5 % van het bereik van die soort meetwaarde in de gezonde keten (`MODEL.bereiken`), in plaats van vaste marges per veld.
- **Impulsleidingen-kaart**: toont de drukken aan de cel (HP cel, LP cel) naast dP cel, zodat dP = HP − LP op de kaart altijd klopt. De drukken in de leidingen staan in de tekening van het ventielblok.
- **Ventielblok terug in bedrijf**: "Alle storingen uit, ventielblok in bedrijf" zet ook de kleppen in de stand voor bedrijf, stopt een klepoefening en herstelt een leeggespoelde of volgelopen poot. "Opnieuw beginnen" zet de kleppen in bedrijf, behalve tijdens een klepoefening. Staat het ventielblok niet in bedrijf, dan staat dat in een melding bij de tekening.

### Toegevoegd

- **Tests**: `tests/simulator.test.js` draait het rekendeel van de simulator in node: een gezonde keten kleurt bij geen enkel profiel, een procesverschil ter grootte van de ruis kleurt niets, en elke storing kleurt met zijn toonscenario minstens één kaart. In `tests/niveau.test.js`: zonder storing dP = HP − LP, en de bereiken voor de drempel.

## [1.1.0] - 2026-10-19

Niveaumeting met drukverschil (LT-101) compleet.

### Toegevoegd

- **3-ventielblok in de simulator**: tekening van het vat met het niveau van nu, impulsleidingen, poot, kleppen en meetcel. HP-blokklep, LP-blokklep en egalisatieklep zijn klikbaar (ook als knoppen). Het model volgt de klepstanden: een kant van de cel achter een dichte blokklep houdt zijn druk vast, egalisatie open geeft dP = 0, en egalisatie open terwijl HP en LP open staan spoelt een natte poot leeg (een droge poot loopt vol product), blijvend tot "natte poot vullen" of "LP-leiding aftappen". "HP-leiding ontluchten" verhelpt een gasbel.
- **Oefening in bedrijf nemen en uit bedrijf nemen**: de volgorde wordt gecontroleerd (`MODEL.ventielVolgorde`), met uitleg bij een fout: volle druk aan één kant van de cel, product door het blok (poot spoelt leeg), of een andere stap dan verwacht. Ook te starten vanuit hoofdstuk 10.
- **Simulator LT-101**: profielen vullen en legen (vanaf het niveau van nu, met instelbare snelheid), schuif voor de druk in het vat, keuze van de poot. Elke niveaustoring heeft een eigen toonscenario (o.a. "vullen" bij een verstopte HP-leiding, "drukvat" bij een verstopte LP-leiding).
- **Oefenen LT-101**: rekenopgaven LRV of URV bij een droge poot (niveau A) en URV bij een natte poot (niveau B); scenariovraag over een verstopte LP-leiding bij stijgende vatdruk.
- **Lesboek hoofdstuk 10**: paragraaf "Veilig aftappen, ontluchten en vullen" (`h10-veilig`); storingsteksten over condensaat, de natte poot en gas in de HP-leiding noemen werkvergunning, PBM en overleg met de wachtchef.
- **Tests**: klepstanden, leegspoelen tot vullen, volgorde in en uit bedrijf nemen, nieuwe opgaven.

## [1.1.0-beta] - 2026-10-19

### Toegevoegd

- **Keuze bovenaan**: meting (Pt100 TT-201 of niveau dP LT-101) en bij LT-101 de poot (droog of nat). Geldt voor Schema, Simulator en Oefenen; tekst per meting onder `m.<meting>.*` via `mt()`.
- **Schema LT-101**: vat met HP- en LP-aftakking → impulsleidingen + 3-ventielblok → meetcel → transmitter → lus, AI-kaart, bouwsteen, faceplate. De droge of natte poot is zichtbaar in de tekening. Per nieuwe schakel: wat het doet, de wet, wat er misgaat en de storingen (vat 1, impulsleidingen 7, meetcel 3, transmitter 3).
- **Simulator LT-101**: niveau in m, druk in het vat, meetpunten per schakel (dP vat, p HP, p LP, C HP, C LP, dP gemeten), alle storingen met toonscenario; storingen die alleen bij één soort poot horen, verschijnen alleen bij die poot.
- **Lesboek deel B**: hoofdstuk 9 (vat en hydrostatica), 10 (impulsleidingen en ventielblok, met de bedieningsvolgorde en de waarschuwing), 11 (meetcel, met een verwijzing naar hoofdstuk 1), 12 (dP-transmitter, LRV/URV en elevatie) en 13 (storingzoeken niveau, met tabel). Zelfde opbouw en vaste id's als deel A.
- **Oefenen LT-101**: rekenopgaven (niveau A: mbar, mA, niveau uit mA, NAMUR; niveau B: elevatie, stroom bij natte poot, dichtheid, condensaat) en vijf scenariovragen.
- **Vraagbaak**: vier gouden vragen over LT-101 en een voorbeeldvraag over de egalisatieklep.
- **Tests**: egalisatieklep open bij natte poot (dP 0 = URV → 20 mA → PV 100 %), `dP_vat`, nulpunt van de meetcel, opgaven LT-101, paragraaf-id's van deel B.

### Gewijzigd

- `MODEL`: `impulsleidingen()` geeft ook `dP_vat` (wat het vat aanbiedt), de meetcel kent een `nulpunt`.
- Storingstekst egalisatieklep: bij een natte poot lijkt een leeg vat vol (gevaarlijk), zonder storingsmelding.
- Toonscenario's hebben namen die bij beide metingen horen (normaal, hoog, helling …).

## [1.1.0-alpha] - 2026-10-19

### Toegevoegd

- **Rekenkern niveau (dP)**, sensor `dp_niveau`, tag LT-101: vat (droge en natte poot) → impulsleidingen + ventielblok → capacitieve meetcel → lineaire dP-transmitter (LRV/URV in mbar, natte poot met elevatie). Vanaf de transmitter dezelfde keten als bij de Pt100. Nieuw in `MODEL`: `kolom`, `dpBereik`, `hoogteIndicatie`, `impulsleidingen`, `meetcel`, `transmitterDp`, `standaardConfigNiveau`.
- **Storingen niveau**: HP- of LP-leiding verstopt, impulsleiding lekt, condensaat in de droge poot, natte poot loopt leeg, gas in de HP-leiding, dichtheid anders dan ingesteld, egalisatieklep open, meetcel defect.
- **Tests**: `tests/niveau.test.js`.
- `docs/wetten.md`: sectie niveau met dP.

### Gewijzigd

- `MODEL.stap()` kiest de schakels vóór de transmitter op `cfg.sensor.type`; voor de Pt100 blijft alles gelijk. De transmitteruitgang (vaste stroom, burnout, begrenzing) is één gedeelde functie.

## [1.0.0] - 2026-10-19

Eerste volledige versie: de meetketen van een temperatuurmeting met een Pt100 (TT-201), van sensor tot faceplate.

### Toegevoegd

- **Eén offline bestand** (`index.html`) zonder externe bronnen, met vijf tabbladen. Alle schermtekst via de teksttabel `TEKST` en `t()`. Huisstijl via CSS-variabelen, met licht en donker thema.
- **Schema**: klikbare keten in drie zones (veld, kast, DCS) met ISA-ballon TT-201. Per schakel: wat het doet, de wet (formule en uitleg) en de storingen in bedrijf.
- **Inhoud per schakel** voor de Pt100: Callendar-Van Dusen (IEC 60751), eigen opwarming, responstijd en warmtegeleiding langs de huls; 2-, 3- en 4-draads met lekweerstand; transmitter met linearisatie, schaling en burnout; lus met de spanningswet en de stroomwet van Kirchhoff; AI-kaart met shunt (250 Ω), ruwe waarde (S7) en NAMUR NE 43; AI-bouwsteen met schaling, filter, grenzen en hysterese (APL als voorbeeld); faceplate met status, simulatie en onderdrukking. In totaal 28 storingen.
- **Rekenkern `MODEL`**: pure functies per schakel en `stap()` voor één tijdstap door de hele keten, inclusief alle storingen.
- **Simulator**: procestemperatuur met profielen (vast, helling, sprong, schommeling), pauze en snelheid; meetpunten die kleuren tegen een gezonde keten; alle storingen met parameters en een toonscenario per storing; generieke faceplate met herstel door de juiste operatoractie; trend en alarmlijst; oefenstand met verborgen storing.
- **Lesboek**: hoofdstuk 0 tot en met 8 met vaste opbouw (wat het doet, de wet, rekenvoorbeeld met TT-201, in de praktijk, probeer het), vaste paragraaf-id’s, inhoudsopgave, en hoofdstuk 8 over storingzoeken (veilig meten, meten in ohm en mA, ruwe waarde en PV, draadbreuk: 0 mA of storingsstroom, zoektabel). `lesboekLijst()` geeft het lesboek als lijst `{id, hoofdstuk, kop, tekst}`.
- **Oefenen**: rekenopgaven op niveau A en B (antwoord uit `MODEL`, uitwerking stap voor stap met de wet en een lesboeklink), acht scenariovragen, storingzoeken in de simulator, score in localStorage.
- **Vraagbaak**: zoeken in het lesboek met BM25 en Nederlandse normalisatie; antwoord via Ollama op de eigen computer met 8 bronnen en bronnummers; terugval op alleen zoekresultaten als Ollama niet bereikbaar is.
- **Tests** (Node.js, zonder pakketten): rekenkern, rekenopgaven tegen `MODEL`, zoeken en acht gouden vragen.
- **Documentatie**: README, `docs/ontwerpkeuzes.md`, `docs/wetten.md`, `CLAUDE.md` met de huisregels.
- **Licenties**: MIT voor code, CC BY-SA 4.0 voor inhoud.
