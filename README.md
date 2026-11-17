# Sensorketen

Trainingsmodule over de meetketen van een procesmeting: van de sensor in het veld tot de faceplate op het operatorscherm. Twee voorbeeldmetingen: een temperatuurmeting met een Pt100 (TT-201) en een niveaumeting met drukverschil (LT-101).

![Het tabblad Schema met de meetketen van TT-201](docs/schermafbeelding.png)

## Wat het is

De module is bedoeld voor procesoperators in opleiding op VaPro A- en B-niveau. Je volgt één meting, TT-201 (een Pt100 met een bereik van 0 tot 150 °C), door de hele keten:

1. sensor (Pt100)
2. bedrading (2-, 3- of 4-draads)
3. transmitter
4. lus (4–20 mA, 24 V)
5. ingangskaart (AI)
6. meetbouwsteen (AI) in het DCS
7. faceplate

AI staat in deze module voor Analog Input: analoge ingang, niet voor kunstmatige intelligentie. Het taalmodel van de vraagbaak heet gewoon "taalmodel".

De tweede meting is LT-101: het niveau in een vat met water (0 tot 4 m), gemeten met een dP-transmitter, met een droge of een natte poot. Vóór de transmitter heeft die keten eigen schakels:

1. vat (hydrostatische druk)
2. impulsleidingen met 3-ventielblok
3. meetcel (capacitief)
4. transmitter (mbar naar mA)

Vanaf de transmitter is de keten gelijk aan die van TT-201: lus, ingangskaart (AI), meetbouwsteen (AI) en faceplate.

Per schakel leer je wat hij doet, welke wet erachter zit, wat er in bedrijf misgaat en hoe je dat herkent. Als referentiesysteem dient Siemens SIMATIC PCS 7. De module gebruikt alleen generieke ISA-tags, zoals `TT-201` en `LT-101`, en hoort niet bij een bestaande installatie.

Alles zit in één bestand, `index.html`, zonder externe bronnen. Het werkt offline.

## De vijf tabbladen

Bovenaan kies je de meting (TT-201 of LT-101) en bij LT-101 de poot (droog of nat). Die keuze geldt voor Schema, Simulator en Oefenen.

- **Schema**: de keten van links naar rechts (veld, kast, DCS). Klik op een schakel voor wat hij doet, de wet erachter en de storingen. Bij LT-101 tekent het schema het vat met de HP- en LP-aftakking en de droge of natte poot.
- **Simulator**: stel de procestemperatuur of het niveau in (bij LT-101 ook vullen, legen en de druk in het vat), kies een profiel, zet storingen aan en volg de waarden langs de keten. Een meetpunt kleurt als het afwijkt van een gezonde keten. Met een generieke faceplate, trend, alarmlijst en een oefenstand met een verborgen storing. Bij LT-101 staat het vat met het 3-ventielblok erbij: de kleppen zijn klikbaar, de meting volgt de klepstanden, en je kunt het in en uit bedrijf nemen oefenen.
- **Lesboek**: deel A over TT-201 (hoofdstuk 0 tot en met 8: de keten, zeven schakels, storingzoeken) en deel B over LT-101 (hoofdstuk 9 tot en met 13: vat, impulsleidingen en ventielblok, meetcel, dP-transmitter, storingzoeken). Elk hoofdstuk heeft dezelfde opbouw: wat het doet, de wet, een rekenvoorbeeld met TT-201 of LT-101, de praktijk, en een knop die de simulator opent met de storing al ingesteld.
- **Oefenen**: rekenopgaven met willekeurige getallen op niveau A of B, voor de gekozen meting, scenariovragen en storingzoeken, en bij LT-101 het bedienen van het ventielblok (in en uit bedrijf nemen). Na elk antwoord de uitwerking met de wet en een link naar het lesboek. De score wordt in de browser bewaard.
- **Vraagbaak**: stel een vraag; de vraagbaak zoekt in het lesboek. Draait Ollama op je computer, dan schrijft een taalmodel een antwoord met bronnummers.

## Openen

Dubbelklik op `index.html`. De module opent in je standaardbrowser (Edge, Chrome of Firefox). Er is geen installatie en geen internet nodig.

## Vraagbaak met Ollama (optioneel)

Zonder Ollama toont de vraagbaak de best passende stukken uit het lesboek. Met Ollama op dezelfde computer schrijft een lokaal taalmodel een antwoord dat alleen die stukken gebruikt.

1. Installeer Ollama en haal een model op, bijvoorbeeld `ollama pull qwen3`. De vraagbaak kiest standaard het eerste model met “qwen” in de naam.
2. Omdat `index.html` als bestand draait (`file://`), moet Ollama verzoeken van zo’n bestand toestaan. Sluit de Ollama-app in het systeemvak en start in PowerShell:
   ```
   $env:OLLAMA_ORIGINS="*"; ollama serve
   ```
   Let op: met `*` mag elke webpagina op deze computer Ollama gebruiken. Gebruik dit alleen tijdens het oefenen.
3. Klik in de vraagbaak op “Opnieuw verbinden”.

## Tests

De rekenkern (`MODEL`), de rekenopgaven (`OPGAVEN`) en de zoekfunctie van de vraagbaak (`ZOEKEN`) staan als losse blokken in `index.html` en worden getest met Node.js (versie 22 of nieuwer), zonder extra pakketten:

```
node --test "tests/*.test.js"
```

## Clean room

Alle tekst, code en opbouw in deze repository is nieuw geschreven voor dit project. Er is niets overgenomen uit andere projecten, met één uitzondering: de huisstijl (alleen de CSS-variabelen voor kleur, lettertype en afstanden) komt uit de eigen repository *vetzuurkolom* van dezelfde auteur. De faceplate is een eigen, generiek ontwerp en bootst geen bestaand bedienscherm na.

## Licenties

MIT, © 2026 Wouter de Weerd, zie [LICENSE](LICENSE). Dit geldt voor code én inhoud.

## Documentatie

- [docs/ontwerpkeuzes.md](docs/ontwerpkeuzes.md): waarom de module is opgebouwd zoals hij is
- [docs/wetten.md](docs/wetten.md): alle wetten en formules per schakel, met rekenvoorbeelden
- [CHANGELOG.md](CHANGELOG.md)
