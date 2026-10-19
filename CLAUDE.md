# Huisregels sensorketen

Deze regels gelden in elke sessie, zonder uitzondering.

## Clean room

- Lees, zoek of kopieer NOOIT iets buiten `$HOME\sensorketen` (`C:\Users\wdewe\sensorketen`).
- Is iets van buiten echt nodig? Stop en vraag het eerst, met het exacte pad. Ga pas verder na toestemming, en alleen voor dat ene pad.
- Programma's zoals Edge, node en git mag je zonder vragen gebruiken, zolang ze alleen bestanden uit deze map of uit de eigen kladmap openen.

## Inhoud

- Geen bedrijfsspecifieke tags, installaties of procesdata. Gebruik alleen generieke ISA-tags, zoals `TT-201` en `LT-101`.
- Alle schermtekst loopt via `TEKST` en `t()`. Geen losse tekst in de HTML of in de code.
- Elk onderwerp is gekoppeld aan zijn wet of formule (`wet.formule` en `wet.uitleg`), en `docs/wetten.md` blijft daarmee in lijn.

## Werkwijze

- Tijdelijke bestanden (testkopieën, screenshots, controlescripts) alleen in de eigen kladmap van de sessie, nooit in de repository.
- Na elke wijziging aan de blokken `MODEL`, `OPGAVEN` of `ZOEKEN`, of aan de lesboekteksten, in `index.html`: draai `node --test "tests/*.test.js"` en commit alleen als alles slaagt.
