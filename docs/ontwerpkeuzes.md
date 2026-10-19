# Ontwerpkeuzes

Vastgelegde keuzes over opbouw en techniek van de module, met de reden erbij.

## 1. Eén offline bestand

`index.html` bevat alle CSS en JavaScript inline en laadt geen externe bronnen. De module moet werken op een afgeschermde opleidings-pc zonder internet.

## 2. Alle schermtekst in een teksttabel

Schermtekst staat in `TEKST = { nl: {...}, en: {...} }` en wordt opgehaald met `t(sleutel)`. Ontbreekt een sleutel in de gekozen taal, dan valt `t()` terug op `nl`. De HTML zelf bevat geen zichtbare tekst.

## 3. De keten als datamodel

`CHAIN` is een geordende lijst schakels: sensor, bedrading, transmitter, lus, ingangskaart (AI), meetbouwsteen (AI), faceplate. Elke schakel heeft dezelfde velden: `watHetDoet`, `wet` (`formule`, `uitleg`), `watGaatMis` en `storingen[]`.

## 4. Verwisselbare sensor

De eerste schakel verwijst naar een sensor in `SENSORS`. Nu bestaat alleen `pt100`; `dp_niveau` volgt later. De rest van de keten blijft gelijk.

## 5. Inhoud als sleutels

De velden in `CHAIN` en `SENSORS` bevatten sleutels naar `TEKST`, geen tekst. De sleutels volgen één patroon: `<schakel>.watHetDoet`, `<schakel>.wet.formule`, `<schakel>.wet.uitleg`, `<schakel>.watGaatMis`, `<schakel>.storing.<n>.titel` en `.tekst`. Een vertaling hoeft dan alleen `TEKST.en` te vullen.

## 6. Formules als tekst

Formules staan als platte tekst in de teksttabel, niet als afbeelding. `_{...}` wordt subscript en `^{...}` superscript; de rest blijft tekst. Zo blijven ze doorzoekbaar, vertaalbaar en leesbaar voor schermlezers.

## 7. Indeling van het schema

Het schema loopt van links naar rechts door drie zones: veld (sensor, bedrading, transmitter), kast (lus, ingangskaart (AI)) en DCS (meetbouwsteen (AI), faceplate). De lus staat in de kast, omdat daar de voeding van de lus zit. Het schema gebruikt alleen de huisstijlvariabelen.

## 8. Huisstijl

Kleur, lettertype en afstanden komen als CSS-variabelen uit de eigen repository *vetzuurkolom*. Alleen de variabelen zijn overgenomen, geen andere CSS.

## 9. Rekenkern apart van de weergave

De simulator rekent met `MODEL`, een blok pure functies zonder DOM in een eigen `<script id="model">` in `index.html`. Zo blijft de module één bestand, en kan `tests/model.test.js` precies dat blok uit `index.html` lezen en in node testen: er is maar één bron. Toeval (ruis bij twee aardpunten) komt als getal binnen via de aanroeper, zodat de functies voorspelbaar en testbaar blijven.

De diagnose van de ingangskaart (AI) gebruikt ≤ 3,6 mA en ≥ 21 mA (NAMUR NE 43), zodat de downscale-storingsstroom van 3,6 mA zelf ook als storing telt.

## 10. Simulator: vergelijken met een gezonde keten

Naast de keten met storingen draait een tweede, gezonde keten mee met dezelfde procestemperatuur en dezelfde ruis. Een meetpunt kleurt als zijn waarde meer dan 0,5 % van het bereik van die soort meetwaarde afwijkt van de gezonde keten (`MODEL.bereiken`: graden en ohm over het bereik van de transmitter, 16 mA, 27648 voor de ruwe waarde, het PV-bereik, het drukbereik LRV–URV en de bijbehorende capaciteit). Een drempel relatief aan het bereik werkt voor °C, m, mbar en pF op dezelfde manier, en ligt ruim boven de ruis: zelfs een procesverschil ter grootte van de ruis kleurt niets (`tests/simulator.test.js`). Statussen en alarmen moeten precies gelijk zijn. Daardoor kleuren ook alle schakels ná een storing: de eerste gekleurde schakel wijst de plek aan. In de oefenstand staat het kleuren uit, zodat de cursist zelf moet meten en redeneren.

Elke storing uit de lesinhoud heeft in `SIM_STORINGEN` een functie die de MODEL-configuratie aanpast. Storingen die op zichzelf geen meetbaar symptoom geven (draadbreukdiagnose uit, signaalstatus niet gebruikt) of die hetzelfde symptoom geven als een andere storing (slechte status niet opgemerkt), doen niet mee in de oefenstand.

De faceplate is een eigen, generiek ontwerp; het bootst geen bestaand bedienscherm na.

## 11. Toonscenario per storing

Sommige storingen geven alleen onder bepaalde procesomstandigheden een symptoom: een te grote lusweerstand pas bij hoge stroom, een te zwaar filter alleen bij een verandering, een te kleine hysterese alleen rond een grens. Daarom heeft elke storing in `SIM_STORINGEN` een `scenario` (`SCENARIOS`): een profiel en temperatuur, eventueel met een gebeurtenis (bijv. lusbreuk na 1 minuut). De oefenstand start het scenario automatisch, maar toont de omschrijving niet, want die zou de storing verraden.

De juiste operatoractie herstelt een bedieningsstoring: simulatie uitzetten of onderdrukking opheffen op de faceplate zet de storing uit.

## 12. Lesboek: één beschrijving voor weergave en zoeken

Elk hoofdstuk wordt opgebouwd door `lesboekParagrafen(h)`: een lijst paragrafen met een vast id (`h<nr>-doet`, `-wet`, `-voorbeeld`, `-praktijk`, `-probeer`, plus extra paragrafen zoals `h8-ohm`) en blokken (tekst, formule, stappen, rekenvoorbeeld, storingen, tabel, probeer-knoppen). Dezelfde beschrijving voedt de weergave én `lesboekLijst()`, die het lesboek als platte lijst `{id, hoofdstuk, kop, tekst}` teruggeeft voor de Vraagbaak. Zo kunnen weergave en zoekindex niet uit elkaar lopen.

Hoofdstuk 1 t/m 7 bouwen voort op de inhoud in `CHAIN`: de formule en de storingen komen daar vandaan, zodat schema, simulator en lesboek dezelfde wet en dezelfde storingen gebruiken.

## 13. Oefenen: antwoord uit MODEL, uitwerking uit de les

Rekenopgaven komen uit `OPGAVEN`, een eigen scriptblok zonder DOM, net als `MODEL`. Elke opgave heeft twee getallen: `antwoord` (berekend met MODEL) en `uitkomst` (berekend met de formule zoals de cursist die leert, bijvoorbeeld de vuistregel 0,385 Ω/°C). De test controleert dat het antwoord klopt met een onafhankelijke MODEL-berekening (meestal de hele keten via `stap()`), en dat de uitwerking binnen de tolerantie van het antwoord valt. Zo wordt een cursist die netjes volgens de les rekent nooit fout gerekend.

Sjablonen in de teksttabel gebruiken `{{naam}}` voor getallen, zodat ze niet botsen met `_{…}` en `^{…}` voor sub- en superscript.

De score staat in `localStorage` (sleutel `sensorketen.oefenen`). Lezen en schrijven gebeuren in try/catch: zonder opslag werkt alles, alleen wordt de score dan niet bewaard.

## 14. Vraagbaak: lokaal zoeken, taalmodel optioneel

De vraagbaak werkt altijd, ook zonder taalmodel: `ZOEKEN` (een eigen scriptblok zonder DOM) knipt `lesboekLijst()` in fragmenten van ca. 80–150 woorden op zinsgrenzen, binnen één paragraaf, en rangschikt met BM25. Elk fragment houdt het anker van zijn paragraaf, zodat een bron altijd naar de juiste plek in het lesboek springt.

Draait Ollama op `localhost:11434`, dan krijgt het model de acht beste fragmenten als genummerde bronnen en de opdracht om alleen daaruit te antwoorden, met bronnummers. Het antwoord komt gestreamd binnen; `[n]` wordt een knop naar bron n. Een mislukte verbinding en een CORS-fout zien er voor de browser hetzelfde uit; in beide gevallen valt de vraagbaak terug op alleen de zoekresultaten met uitleg over `OLLAMA_ORIGINS`. De pagina zelf laadt nog steeds niets van buiten: de enige verbinding is die met Ollama op de eigen computer, en alleen als die er is.

Gouden vragen in `tests/vraagbaak.test.js` leggen vast welke paragraaf bij een vraag in de top 5 moet staan. Ze toetsen op het anker van de paragraaf, niet op het volgnummer van het fragment: dat nummer verschuift als een paragraaf langer of korter wordt. Verandert de lesboektekst, dan laten deze tests zien of de vraagbaak nog de juiste stukken vindt.

## 15. Twee metingen, één staart

LT-101 (niveau met dP) staat naast TT-201 (Pt100). Beide ketens delen alles vanaf de transmitter: lus, ingangskaart (AI), meetbouwsteen (AI) en faceplate. Daarom zijn er niet twee losse modules, maar één verzameling schakels (`SCHAKELS`) en per meting een lijst van schakel-id's (`KETENS`). In `MODEL` kiest `stap()` de schakels vóór de transmitter op `cfg.sensor.type`; de rest van de stap is gelijk.

De keuze bovenaan (`KEUZE`: meting en poot) geldt voor Schema, Simulator en Oefenen. Het lesboek en de vraagbaak tonen altijd beide delen: het lesboek is één boek met deel A en deel B, en de knoppen bij "Probeer het" zetten zelf de juiste meting en poot. Tekst die per meting verschilt, staat onder `m.<meting>.<deel>` en loopt via `mt()`.

De simulator rekent per meting in de eigen eenheid: °C of m (`PROCES`). Toonscenario's hebben een naam die bij beide metingen hoort (normaal, helling, bovenH …), met per meting de getallen. Gedeelde storingen in lus, kaart, bouwsteen en faceplate krijgen bij niveau andere standaardwaarden (bijv. PVmax 5 m in plaats van 200 °C). Een storing die alleen bij een droge of een natte poot bestaat, verschijnt alleen bij die poot.

De natte poot met open egalisatieklep is bewust een eigen test en een eigen scenariovraag: dP = 0 is daar de URV, dus 20 mA en PV 100 % met status goed. Een leeg vat lijkt vol, zonder storingsmelding.

## 16. Toestand en actie gescheiden, nooit alleen kleur

Een knop zegt wat er gebeurt als je klikt ("HP sluiten", "Simulatie aanzetten"), in neutrale stijl. De stand van nu staat ernaast in een toestandslabel met tekst en symbool: "○ OPEN" / "● DICHT", "● AAN" / "○ UIT", "▶ LOOPT" / "❚❚ PAUZE" (`toestandLabel()` en `zetToestand()`). Een gevulde knop die ook "aan" kan betekenen, is daarmee verdwenen; `aria-pressed` blijft alleen voor keuzegroepen (snelheid, niveau A/B), en die krijgen naast de kleur een vinkje.

Kleur draagt nooit als enige de betekenis. In de tekening van het ventielblok staat bij elke klep "open" of "dicht", een dichte klep is zwart gevuld, en een leidingdeel achter een dichte klep is grijs én gestippeld; een legenda legt dat uit. Een opvallende kleur is gereserveerd voor wat aandacht vraagt: de balk "Oefening loopt", meldingen en afwijkingen.
