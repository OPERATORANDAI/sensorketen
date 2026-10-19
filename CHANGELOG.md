# Changelog

Alle noemenswaardige wijzigingen in dit project.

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
