# Changelog

Alle noemenswaardige wijzigingen in dit project. De stappen van de ontwikkeling (v0.0.1 tot en met v0.6.1) staan in de git-geschiedenis.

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
