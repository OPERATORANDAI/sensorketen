# Sensorketen

Trainingsmodule over de meetketen: van de sensor in het veld tot de faceplate in de operatorpost.

## Doel

Deze module is bedoeld voor procesoperators in opleiding op VaPro A- en B-niveau. Stap voor stap volg je één meting door de hele keten:

1. sensor in het veld
2. bedrading
3. transmitter
4. lus (4–20 mA)
5. AI-kaart
6. AI-bouwsteen in het besturingssysteem
7. faceplate op het operatorscherm

Per schakel leer je wat hij doet, welke natuurkundige wet erachter zit, wat er mis kan gaan en hoe een storing zich op de faceplate laat zien.

Als referentiesysteem dient Siemens SIMATIC PCS 7. De module gebruikt generieke ISA-tags, zoals `TT-201` (temperatuur) en `LT-101` (niveau), en is niet gekoppeld aan een bestaande installatie.

De module is één offline HTML-bestand (`index.html`) zonder externe bronnen, met vier tabbladen: Schema, Simulator, Lesboek en Oefenen.

## Clean room

Alle tekst, code en opbouw in deze repository is nieuw geschreven voor dit project. Er is niets overgenomen uit andere projecten, met één uitzondering: de huisstijl (alleen de CSS-variabelen voor kleur, lettertype en afstanden) komt uit de eigen repository *vetzuurkolom* van dezelfde auteur.

## Licenties

- **Code**: MIT, zie [LICENSE](LICENSE).
- **Inhoud** (lesteksten, uitleg, oefeningen, schema's): CC BY-SA 4.0, zie [LICENSE-CONTENT.md](LICENSE-CONTENT.md).

## Status

**In opbouw (v0.5.0).** Het tabblad Schema werkt: een klikbaar schema van de keten met inhoud per schakel voor de Pt100 (TT-201). Het tabblad Simulator werkt: procesbediening, meetpunten langs de keten met vergelijking tegen een gezonde keten, alle storingen uit de lesinhoud, een generieke faceplate, trend, alarmlijst en een oefenstand met verborgen storing. Het tabblad Lesboek werkt: negen hoofdstukken met een vaste opbouw en knoppen die de simulator openen met een storing. Het tabblad Oefenen werkt: rekenopgaven op niveau A en B, scenariovragen en storingzoeken, met score.

## Tests

De rekenkern (`MODEL`) en de rekenopgaven (`OPGAVEN`) worden getest met Node.js (versie 22 of nieuwer), zonder extra pakketten:

```
node --test "tests/*.test.js"
```

## Documentatie

- [docs/ontwerpkeuzes.md](docs/ontwerpkeuzes.md)
- [docs/wetten.md](docs/wetten.md)
- [CHANGELOG.md](CHANGELOG.md)
