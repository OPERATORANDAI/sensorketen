# Ontwerpkeuzes

Vastgelegde keuzes over opbouw en techniek van de module, met de reden erbij.

## 1. Eén offline bestand

`index.html` bevat alle CSS en JavaScript inline en laadt geen externe bronnen. De module moet werken op een afgeschermde opleidings-pc zonder internet.

## 2. Alle schermtekst in een teksttabel

Schermtekst staat in `TEKST = { nl: {...}, en: {...} }` en wordt opgehaald met `t(sleutel)`. Ontbreekt een sleutel in de gekozen taal, dan valt `t()` terug op `nl`. De HTML zelf bevat geen zichtbare tekst.

## 3. De keten als datamodel

`CHAIN` is een geordende lijst schakels: sensor, bedrading, transmitter, lus, AI-kaart, AI-bouwsteen, faceplate. Elke schakel heeft dezelfde velden: `watHetDoet`, `wet` (`formule`, `uitleg`), `watGaatMis` en `storingen[]`.

## 4. Verwisselbare sensor

De eerste schakel verwijst naar een sensor in `SENSORS`. Nu bestaat alleen `pt100`; `dp_niveau` volgt later. De rest van de keten blijft gelijk.

## 5. Huisstijl

Kleur, lettertype en afstanden komen als CSS-variabelen uit de eigen repository *vetzuurkolom*. Alleen de variabelen zijn overgenomen, geen andere CSS.
