# Sensorketen

Trainingsmodule over de meetketen van een temperatuurmeting: van de Pt100 in het veld tot de faceplate op het operatorscherm.

## Wat het is

De module is bedoeld voor procesoperators in opleiding op VaPro A- en B-niveau. Je volgt één meting, TT-201 (een Pt100 met een bereik van 0 tot 150 °C), door de hele keten:

1. sensor (Pt100)
2. bedrading (2-, 3- of 4-draads)
3. transmitter
4. lus (4–20 mA, 24 V)
5. AI-kaart
6. AI-bouwsteen in het DCS
7. faceplate

Per schakel leer je wat hij doet, welke wet erachter zit, wat er in bedrijf misgaat en hoe je dat herkent. Als referentiesysteem dient Siemens SIMATIC PCS 7. De module gebruikt alleen generieke ISA-tags, zoals `TT-201` en `LT-101`, en hoort niet bij een bestaande installatie.

Alles zit in één bestand, `index.html`, zonder externe bronnen. Het werkt offline.

## De vijf tabbladen

- **Schema**: de keten van links naar rechts (veld, kast, DCS). Klik op een schakel voor wat hij doet, de wet erachter en de storingen.
- **Simulator**: stel de procestemperatuur in, kies een profiel, zet storingen aan en volg de waarden langs de keten. Een meetpunt kleurt als het afwijkt van een gezonde keten. Met een generieke faceplate, trend, alarmlijst en een oefenstand met een verborgen storing.
- **Lesboek**: negen hoofdstukken (de keten, zeven schakels, storingzoeken), elk met dezelfde opbouw: wat het doet, de wet, een rekenvoorbeeld met TT-201, de praktijk, en een knop die de simulator opent met de storing al ingesteld.
- **Oefenen**: rekenopgaven met willekeurige getallen op niveau A of B, scenariovragen en storingzoeken. Na elk antwoord de uitwerking met de wet en een link naar het lesboek. De score wordt in de browser bewaard.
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

- **Code**: MIT, zie [LICENSE](LICENSE).
- **Inhoud** (lesteksten, uitleg, oefeningen, schema’s): CC BY-SA 4.0, zie [LICENSE-CONTENT.md](LICENSE-CONTENT.md).

## Documentatie

- [docs/ontwerpkeuzes.md](docs/ontwerpkeuzes.md): waarom de module is opgebouwd zoals hij is
- [docs/wetten.md](docs/wetten.md): alle wetten en formules per schakel, met rekenvoorbeelden
- [CHANGELOG.md](CHANGELOG.md)
