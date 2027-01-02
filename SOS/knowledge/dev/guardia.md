---
tipo: proceso
de: casa
rol: [sistemas, operaciones]
fase: sostiene
visible: pública
estado: vigente
etiquetas: [guardia, ia]
---
# El guardià · el saldo del pla que no es perd

Aprovat per l'Álvaro el 13/11/2026: quan al seu pla de Claude li sobra saldo,
una tasca programada el fa servir per polir el sistema en comptes de deixar-lo
perdre. Cada nit treballa **la cola que li toca pel dia** (taula de sota) i,
dins d'aquella cola, la primera peça sense marcar. Això mana per sobre de
«la primera peça de la cola» que pugui dir la tasca programada.

## Quan treballa

- Dilluns a divendres a les 22:41 i dissabte i diumenge a les 8:41 (hora de
  Madrid). Mai en horari de projecte de l'Álvaro (dl–dv de 8 a 17 h).
- Si la sessió pot veure el consum del pla (`/usage`, o els `rate_limits` de la
  línia d'estat): **no fa res** si la setmana va per sobre del ritme (el % gastat
  és més alt que el % de setmana que ha passat) o si ja passa del 85 %.
  Si no ho pot veure, treballa igualment: l'horari ja és la protecció.
- **Una peça per execució, un PR com a màxim.** Si topa amb el límit, para i no
  deixa res a mitges al main.

## Quina cola li toca cada nit (des del 20/11/2026)

L'Álvaro (20/11/2026): aprofitar les nits per fer un cervell de VNA més potent,
perquè el client treballi menys, i que totes les àrees tinguin el seu torn.
El dia de la setmana (hora de Madrid) tria la cola. Si la seva cola no té res
que es pugui fer, agafa la peça següent de la cola A–C.

| Nit | Cola | Model |
|---|---|---|
| dilluns, dimarts, dimecres, divendres | **D · Oficis VNA**: un lot de **20** classes de `pendents` | Sonnet |
| dimarts, si A–C torna a tenir peça | **A–C** (la de sempre) | el de la tasca |
| dijous i diumenge | **E · L'àrea de torn** del cervell | Sonnet |
| dissabte | **D · La jutgessa**: nota a cegues dels oficis de la setmana | Opus |

Els oficis els escriu la mateixa sessió amb el saldo del pla: no cal la clau de
l'API ni cap crèdit. Cada ofici passa per `salutOfici` (sota 70 es descarta) i
entra a `base/oficis-generats.json` com a **esborrany**: una persona el revisa
abans que el vegi un client.

**Esprint d'oficis (l'Álvaro, 19/12/2026).** «Si hay como 600 puestos y llevamos
90, hacer un sprint para que suba un poco más rápido». Des d'aquest dia els lots
són de 20 i també surten el dimarts mentre la cua A–C no tingui peça (espera el
#430): 80 oficis per setmana, i els 512 que queden, en unes sis setmanes i mitja.
A més, quan l'Álvaro té el pla lliure de dia, un fil pot fer un esprint de 30
(`oficis --lot 30 --a-ma`). La qualitat no baixa: `ingereixOficis` ara descarta
el que és **casi igual** a un ofici que ja hi és (paraules en comú ≥ 0,45; el
46.42 i el 46.16 en fan 0,52) i el que porta **més d'una transacció de plantilla**
(una que ja surt semblant en 5 oficis o més: el transportista que entrega, el
gremi que dona normativa per la quota, la gerència que comunica a les xarxes).
El context de cada classe porta els germans ja fets (`ja_fets`) i les plantilles
(`plantilla`), i el prompt demana el que és propi de l'ofici (en un majorista:
crèdit, devolucions, mermes, exclusives, impagament) i qui paga quan paga
l'administració. És el que va dir la jutgessa del 19/12 (#472).

**Més de pressa (l'Álvaro, 30/12/2026).** «Un sprint para acabar con los CNAEs
más rápido». Dues coses fan que un lot costi menys sense baixar el llistó:
demanar el lot ja no triga cinc minuts sinó dotze segons (les plantilles de la
base es calculen un sol cop per lot), i el lot es pot escriure en **format
compacte** (`SOS/tools/lot-compacte.mjs`): cada text un sol cop com
«castellà|català|anglès» i els rols de cada transacció per número, un terç menys
de text. La mateixa eina comprova el lot **abans** d'ingerir-lo (salut, les
dotze àrees, qui decideix, casi duplicats, plantilles, rols solts, la meitat
d'intangibles) i diu què falla a cada ofici, sense tocar la base. Amb això un
esprint de dia pot fer dos lots de 30 seguits.

**Que no pari (l'Álvaro, 02/12/2026).** L'ordre de `pendents` el marquen els
quatre focus del negoci (`FOCUS` a `build-base-vna.js`): lot A Fent Pinya,
B Events Penedès, C TeamTowers Humà, D SOS comunitari, E la resta del barri;
després, la resta del catàleg. Si el PR del lot anterior encara no s'ha
mergejat, el lot nou **no espera**: surt d'una branca nova feta sobre la del PR
obert, i el seu PR ho diu («va sobre el #N»). La tanda els entra en ordre.

## Què no fa mai

- Mergear, tocar producció o Netlify, escriure fora (correus, Zoho, la web
  d'EP), posar preus públics, o decidir per l'Álvaro (si una peça demana una
  tria seva, la salta i ho deixa escrit aquí sota «Esperen l'Álvaro»).
- Tocar un fitxer que ja té un PR obert d'algú altre: salta la peça.
- `cliente/` i `SOS/index.html` (l'app) mentre els seus fils hi treballin.
- Saltar o desactivar un test per posar-ho en verd.

## Com tanca una peça

1. Branca nova des de `origin/main`; canvi petit; els checks de `ci.yml` i el
   test de Playwright del que ha tocat, en verd en local.
2. PR amb el títol en castellà i «Guardián ·» al davant, que espera la tanda de
   les 13:00 o les 20:00 (CLAUDE.md). Assignat a `asolache`.
3. En el mateix PR, marca la peça `[x]` aquí amb el número del PR.

## Les cues (prioritzades · només coses que es poden fer soles i comprovar)

La nit tria la cua (taula «Quina cola li toca cada nit»); dins de cada cua, de dalt a baix.

**A · Pantalles, no rotlles** (estàndard a `pantalles.md`)
1. [x] `cataleg.html` en pantalles (bilingüe: `data-pantalla-nom` per idioma o noms des de l'i18n) (#368)
2. [x] `qui-som.html` en pantalles: sis pantalles amb noms en català i castellà (#390)
3. [x] `SOS/vna.html` en pantalles (#369)
4. [x] `SOS/uneix-te.html`, `SOS/compra.html`, `premsa.html` en pantalles
   - [x] `premsa.html` · quatre pantalles, noms en català i castellà (#394)
   - [x] `SOS/uneix-te.html` · nou pantalles, de 2,2 alçades com a molt, noms en català (#400)
   - [x] `SOS/compra.html` · Inici i les set pestanyes pròpies, ara de `pantalla.js`; taules, comanda i mapes llisquen (≤ 2,9 alçades) (#406)
5. [x] Pantalles de més de 3 alçades a conecta/ia/escola: a `conecta/` els flujos (4,1) i el catàleg (5,7) ara són llistes que llisquen (1,5); ia i escola ja hi cabien; el test exigeix ≤ 3 (#397)
6. [x] `SOS/blog.html`: llista d'entrades que llisca i una entrada per pantalla. Quatre pantalles: Entrades (la llista, feta sola dels `<article>`, bilingüe i amb la data; llisca ella, 1,6 alçades) · Lectura (una entrada: la de l'URL o la més nova, amb «Més nova · Totes · Més antiga») · Avisa'm · Per on començar. **Una entrada nova va dins de `<section id="lectura">`, la primera.** La més llarga, la tanda del 22/10 20:00, fa 5,6 alçades: és una sola lectura. `test-blog-pantalles.mjs` (#477)
   - Saltada el 24/11/2026: el PR #430 toca `SOS/blog.html`; el #430 es va mergejar el 17/12.
7. [x] `SOS/vedes.html`: filtre fix a dalt; Inici · Índex · Les vedes · Context; índex i vedes llisquen (≤ 1,4 alçades) (#431)
8. [x] Quan n'hi hagi 8 o més: el `<script>` dins de les marques de `build-nav.js`. Diumenge 27/12/2026: la cua E ja havia fet la volta sencera de les dotze àrees, i la nit va a A–C. N'hi havia 15 amb `data-pantalla`; ara el peu generat (`<!--TT-PEU-->`) hi posa `pantalla.js` (relatiu al SOS, `/SOS/lib/` a l'arrel), `build-vedes.js` ja no l'escriu, i `build-nav.js --check` falla si una pàgina el torna a portar fora del peu. `/cliente/` es queda amb el seu (el seu fil) (#483)

**B · Que el que diu el repo sigui veritat**
9. [ ] Passar `node SOS/tests/run.mjs` sencer i arreglar la causa dels que fallin (un per PR)
   - Passada del 15/11/2026: 10 de 137 fitxers fallen.
   - [x] `test-escola` · l'escola ja va en pantalles; el test hi arriba per `#id`, i la prova de la lletra ja no depèn de la font (#381)
   - [ ] `test-cost`, `test-endreca`, `test-ia`, `test-mapavalor`, `test-menu`, `test-vna-llenc` · toquen fitxers dels PR oberts #376/#378 (portada, catàleg, `vna.html`, `build-nav.js`): tornar-hi quan es mergegin
   - [ ] `test-rols`, `test-ux-flux` · són de l'app `SOS/index.html` (fil «Revisión UX de SOS»)
   - [ ] `test-cliente` · és de `cliente/` (fil del kanban)
   - Nota: les peces 1–8 es van saltar el 15/11 perquè #376/#378 toquen aquells fitxers.
   - Passada del 15/12/2026 (dimarts, cua A–C): **21 de 155** fitxers fallen. Cap no es pot arreglar sense tocar un fitxer d'un PR obert o d'un altre fil, i per això aquesta nit no hi ha peça de codi:
     - [ ] De l'app `SOS/index.html`: `test-cami` (la frase «Aquí també et formes»), `test-eines` (§4, l'app sense el bloc generat no arrenca: temps esgotat), `test-gent` (el botó d'alta porta a la portada de gestió), `test-links` (`#/fons/impacte` no diu «Impacte»), a més de `test-rols` i `test-ux-flux`.
     - [ ] `test-sw`: la segona visita fa **14** peticions (el llindar és 4) perquè l'app ja carrega deu peces de `lib/` i cadascuna porta el seu refresc de fons. La causa és l'estratègia de `SOS/sw.js` (refresca fins i tot el que l'empremta de `CAU` ja cobreix), i `sw.js` és al #430: tornar-hi quan es mergegi. Pujar el llindar no és arreglar-ho.
     - [ ] Del #430 (portada `index.html`, `vna.html`): `test-portada`, `test-redisseny`, `test-organisme`, `test-dues-vistes` (temps esgotat), a més de `test-cost`, `test-endreca`, `test-mapavalor`, `test-menu`, `test-vna-llenc` i `test-vna`.
     - [ ] De `cliente/` (fil del kanban): `test-tauler-client`, a més de `test-cliente`. De `formacio.html` (fil del catàleg formatiu): `test-formacio` (l'app modela menys de 22 mòduls, falta el Bloc B), a més de `test-ia`.
     - La resta de la cua A–C (A6, A8, B11, C12, C13 i C14) també espera el #430, obert des del 24/11. Mentre no es mergegi, els dimarts del guardià no tenen peça: vegeu «Esperen l'Álvaro».
   - [x] `test-portada` · dimarts 29/12/2026 (el #430 ja és a main; A8 és al #483). La causa no era la portada: la prova l'obria per `file://`, on `/SOS/lib/portada.js` (camí des de l'arrel) no arriba, i la portada es quedava en la versió curta de «Què vols fer?» sense el botó «Mira-ho tot»: el castell (`#ctBtn`) no es veia i la prova petava abans de mirar res. Ara l'obre per http (`serve.mjs`) i hi entra pel botó, com un visitant; i la crida del hero s'espera al diagnòstic d'un minut (decidit el 19/11/2026), no a `/cliente/`. 80 de 80 (#485)
     - Següents, amb la mateixa causa: `test-organisme` i `test-dues-vistes` (no troben el castell ni el mapa viu, amagats a la versió curta), també obren la portada per `file://`, i caldrà veure si és la mateixa causa a `test-endreca` i `test-mapavalor`. `test-cost` és una altra cosa: espera un enllaç a pressupost a les crides del hero i ja no n'hi ha (¿tria de l'Álvaro o forat?). `test-menu`, `test-vna`, `test-vna-llenc` i `test-sw` toquen fitxers del #483 (`build-nav.js`, `vna.html`, `sw.js`, `aigua.html`).
10. [x] Enllaços morts del lloc i del SOS: `test-enllacos.mjs` (a la CI) rastreja els `href` de 91 pàgines contra fitxers i `_redirects`; els tres morts de `/ia` i `/finances.html` van on viu ara allò (#432)
   - 25/11/2026 (dimecres, cua D): el lot 2 d'oficis espera el #424 (mateixos fitxers); A6 i A8 esperen el #430 (`blog.html`, `build-nav.js`); de B9, `test-cost`/`test-endreca` són de la portada (#430), `test-mapavalor`/`test-vna-llenc` de `vna.html` (#430) i `test-ia` de `formacio.html`.
11. [ ] Textos sense traduir: bloc de la pinya de `vna.html` (19 cadenes), bloc de l'embut del blog

**C · Accessibilitat i pes**
12. [ ] Camps sense nom i botons sense text accessible a les pàgines del SOS
   - [x] Passada del 27/11/2026 (divendres; la cua D espera el #424): de les pàgines `SOS/*.html` sense PR obert, només `compra.html` en tenia, 112 camps; ara porten `aria-label` amb el producte i la unitat, i `test-compra.mjs` ho exigeix (#436)
   - [ ] Falten les del #430 (`vna.html`, `blog.html`, els tres diagnòstics, `pressupost.html`, `vna-suport.html`) i l'app `SOS/index.html`: tornar-hi quan es mergegin
13. [ ] Zones tàctils de menys de 44 px a mòbil a les pàgines amb `data-pantalla`
   - [x] Passada del 28/11/2026 (dissabte; la jutgessa no té res a jutjar: el lot 1 encara és al #424): a les 13 pàgines amb `data-pantalla` (menys `cliente/`), les pestanyes de `pantalla.js` feien 40 px d'alt i la creu de l'avís del mòdul (`modul-pantalla.js`) 14 × 16; ara, al dit, 44 × 44. `test-tactil.mjs` ho mesura a l'iPhone 13 (#437)
   - [ ] Falta la barra de navegació (marca, «casa», menú, «Entra», CTA i el CA/ES de `visio.html`: de 23 a 37 px d'alt). És de `build-nav.js`, que toca el #430: tornar-hi quan es mergegi
14. [ ] Pes: cap pàgina per sobre del seu sostre gzip (portada 67 KB, app 550 KB); avisar si s'hi acosta
   - [x] Passada del 30/11/2026 (dilluns; la cua D espera el #424 i A–C, el #430): cap pàgina passa el sostre, però dues hi toquen. `check-kiss.js` arrodoneix al KB, i per això falla quan es passa de mig KB: l'app `SOS/index.html` fa 563.707 B gzip (550,50 KB de 550) i en té **5 B** de marge; `premsa.html`, 14.841 B (14,49 de 14), **7 B**. La portada `index.html`, 394 B (75,12 de 75); `cataleg.html`, `qui-som.html`, `avis-legal.html` i `SOS/vna.html`, entre 1,2 i 1,9 KB. Qualsevol línia a l'app o a premsa demana aprimar o pujar el sostre a consciència (#444)
   - [ ] Sense sostre i de les més pesades: `SOS/vna-suport.html` 214 KB, `SOS/vedes.html` 144, `cliente/index.html` 86, `SOS/blog.html` 79, `SOS/formacio.html` 54. Posar-los sostre amb el pes del dia és a `check-kiss.js`, que toca el #430: tornar-hi quan es mergegi

**D · El cervell de VNA** (`SOS/knowledge/vna/`, veda 186)
15. [x] Mode sense API a `banc-mapes.mjs`: `oficis --lot 10 --a-ma` escriu les
    peticions del lot a `banc-mapes/resultats/a-ma/`, i `--ingereix <fitxer>`
    fa passar les respostes pel mateix camí (salut, descartats, `build-base-vna.js`).
    Test que ho cobreixi. (#405)
16. [ ] Lots de 20 (fins al 19/12/2026, de 10) en l'ordre de `pendents` (des del 02/12/2026, els focus A–E; abans, l'hostaleria 55.x).
    Marca aquí el lot i el PR: «lot N · codis · entrats/descartats (#457)».
    Cada ofici diu les àrees que li falten (`arees_falten`, de `MapaValor.arees`):
    una àrea crítica que falta va a «falta», o l'ofici no entra.
    - [x] lot 1 · 55.10 55.30 55.40 55.90 56.12 56.21 56.22 56.40 46.11 46.12 · 10/0 · salut 100, les dotze àrees i qui decideix a tots (#424)
    - [x] lot 2 · focus A (Fent Pinya) · 93.12 94.99 85.51 85.52 93.29 93.19 90.31 72.20 78.10 94.12 · 10/0 · salut 100, les dotze àrees i qui decideix a tots; va sobre el #447 (#448)
    - [x] lot 3 · focus B (Events Penedès) · 01.21 11.01 46.34 47.25 79.11 79.12 49.39 74.20 96.23 77.39 · 10/0 · salut 100, les dotze àrees i qui decideix a tots (#452)
    - [x] lot 4 · focus C (TeamTowers Humà) · 69.20 69.10 73.11 62.10 62.20 63.10 59.11 18.12 73.20 82.99 · 10/0 · salut 100, les dotze àrees i qui decideix a tots (#457)
    - [x] lot 5 · focus D (SOS comunitari) · 84.11 88.10 88.91 88.99 87.30 35.14 91.11 10.71 47.21 01.13 · 10/0 · salut 100, les dotze àrees i qui decideix a tots; va sobre el #457 (#459)
    - [x] lot 6 · focus E (el barri) · 38.21 81.30 96.21 47.22 41.00 43.99 91.21 91.30 49.32 53.20 · 10/0 · salut 100, les dotze àrees i qui decideix a tots (#462)
    - [x] lot 7 · la resta del catàleg (intermediaris i majoristes) · 46.13 46.14 46.15 46.16 46.17 46.18 46.19 46.21 46.22 46.23 · 10/0 · salut 100, les dotze àrees i qui decideix a tots; va sobre el #462 (#465)
    - [x] lot 8 · la resta del catàleg (majoristes d'alimentació i tèxtil) · 46.24 46.31 46.32 46.33 46.35 46.36 46.37 46.38 46.39 46.41 · 10/0 · salut 100, les dotze àrees i qui decideix a tots; va sobre el #465 (#467)
    - [x] lot 9 · la resta del catàleg (majoristes de llar, salut, tecnologia i maquinària agrícola) · 46.42 46.43 46.44 46.45 46.46 46.47 46.48 46.49 46.50 46.61 · 10/0 · salut 100, les dotze àrees i qui decideix a tots (#471)
    - Nota: `test-vna` ja falla a main (els dotze textos de la pinya de la portada); no és d'aquest lot.
    - [x] lot 10 · esprint de dia (19/12/2026), 30 classes · la resta del catàleg (majoristes de maquinària, vehicles, combustibles, metalls, materials, química i residus; botigues de pa, peix, tabac, informàtica, teixits, ferreteria, terres, electrodomèstics, mobles, llibres, premsa i esports) · 46.62–46.90 i 47.12–47.63 · 30/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat i cap amb més d'una transacció de plantilla; va sobre el #472 (#474)
    - [x] lot 11 · segon esprint de dia (21/12/2026, l'Álvaro: «Mete otro sprint»), 30 classes · botigues (joguines, música, roba, sabates, farmàcia, ortopèdia, perfumeria, floristeria, joieria, òptica, segona mà, cotxes, pneumàtics, motos), plataformes i agents de venda, associacions empresarials, sindicats, comunitats religioses i agrupacions locals de partit, tallers de reparació (informàtica, electrònica, electrodomèstics, calçat, mobles, rellotges, motos), central d'avisos, tintoreria i estètica · 47.64–47.92, 94.11–94.92, 95.10–95.40, 96.10, 96.22 · 30/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat i cap amb més d'una plantilla (#474)
    - [x] lot 12 · el primer de 20 (dilluns 21/12/2026, nit) · serveis personals (funerària, agència de cuidadores, treball de la llar, encàrrecs), tot l'ensenyament (escola bressol, primària, institut, FP, certificats de professionalitat, escola superior, autoescola, plataforma de tutors, gabinet d'orientació), creació (literària i musical, arts visuals, escènica) i patrimoni i natura (arxius, monuments, jardí botànic, reserva natural) · 96.30 96.40 96.91 96.99 85.10 85.20 85.31 85.32 85.33 85.40 85.53 85.61 85.69 90.11 90.12 90.13 91.12 91.22 91.41 91.42 · 20/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat ni cap transacció de plantilla; on paga l'administració (concert, subvenció, concessió, servei d'ocupació) es diu a canvi de què; va sobre el #474 (#476)
    - [x] lot 13 · el segon de 20 (dimecres 23/12/2026, nit) · joc i apostes, esport (gestora de poliesportiu en concessió, gimnàs de barri, parc d'aventura), salut (clínica quirúrgica petita, medicina de família, especialista, clínica dental, laboratori d'anàlisis, ambulàncies, llevadora, plataforma de cites, podologia), residències (convalescència, comunitat terapèutica, assessoria per buscar residència, pisos per a joves extutelats), oficina central d'un grup familiar, estudi d'arquitectura i enginyeria de projectes · 92.00 93.11 93.13 93.21 86.10 86.21 86.22 86.23 86.91 86.92 86.94 86.97 86.99 87.10 87.20 87.91 87.99 70.10 71.11 71.12 · 20/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat ni cap transacció de plantilla; on paga l'administració (concessió, concert, contracte de zona, places contractades) es diu a canvi de què; va sobre el #476 (#478)
    - [x] lot 14 · el tercer de 20 (divendres 25/12/2026, nit) · laboratori d'assajos de materials, R+D aplicada per a pimes, exclusiva comercial de mitjans locals, gabinet de premsa, disseny (de producte, interiorisme, gràfic i de marca), traducció, agent de propietat industrial, pèrit taxador, clínica veterinària i lloguers (cotxes, camions, bicis i caiacs, material de nadó i ajudes tècniques, maquinària agrícola i d'obra, rènting d'ordinadors, xàrter nàutic, avionetes) · 71.20 72.10 73.12 73.30 74.11 74.13 74.14 74.30 74.91 74.99 75.00 77.11 77.12 77.21 77.22 77.31 77.32 77.33 77.34 77.35 · 20/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat ni cap transacció de plantilla; on paga l'administració (ajut d'innovació, contracte menor, ajut a maquinària compartida) es diu a canvi de què (#481)
    - [x] lot 15 · el primer de 20 de la setmana (dilluns 28/12/2026, nit) · torna la 47.76 com a **floristeria de barri** sola (la jutgessa del 26/12: el viver i els animals, a «falta»), i franquiciadora de marca local, intermediaris de lloguer (autocaravanes entre particulars, plataforma d'eines del barri), ETT de comarca, detectiu, vigilància i alarmes, serveis integrals a comunitats, neteja (oficines, industrial i façanes, pisos turístics), oficina administrativa per a autònoms, centre de trucades, intermediària de serveis, recobrament amistós, taller de manipulat i obra civil petita (camins i asfaltat, manteniment de via, passeres i obres de pas, xarxes d'aigua) · 47.76 77.40 77.51 77.52 78.20 80.01 80.09 81.10 81.21 81.22 81.23 82.10 82.20 82.40 82.91 82.92 42.11 42.12 42.13 42.21 · 20/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat ni cap transacció de plantilla; on paga l'administració (licitació, contracte públic, certificació) es diu a canvi de què; va sobre el #482 (#484)
    - [x] lot 16 · tercer esprint de dia (30/12/2026, l'Álvaro: «un sprint para acabar con los CNAEs más rápido»), 30 classes · construcció especialitzada (xarxes elèctriques i de fibra, basses de reg, pistes esportives i parcs infantils, enderrocs i desamiantatge, excavacions, sondejos, instal·ladora elèctrica, lampisteria i clima, aïllament, ascensors, guixos, muntadors de cuines, paviments, pintura i vidrieria, neteja de final d'obra, teulades, bastides, perforació dirigida, plataforma de reformes, colla de paletes) i conreus (cereal de secà, arròs, canya de sucre, tabac, cotó, alfals, alvocat i mango, cítrics, fruita dolça, fruita seca) · 42.22–43.91 i 01.11–01.25 · 30/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat ni cap transacció de plantilla; va sobre el #484 (#488)
    - [x] lot 17 · el mateix esprint (30/12/2026), 30 classes més · oliverar, te i cafè, safrà i aromàtiques, arbres de Nadal, viver, vaques de llet, boví de carn en extensiu, eugassada, camells, ramat amb pastor, porcs en integració, gallines camperes, apicultor, granja mixta, serveis agrícoles i ramaders, assecador de gra, vedat de caça, finca forestal, tales, lleva de suro, treballs forestals, barca artesanal, pescador de maresma i llac, batea de musclo, piscifactoria de truita, xarxeres, escorxador comarcal, escorxador d'aus i obrador d'embotits · 01.26–03.30 i 10.11–10.13 · 30/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat ni cap transacció de plantilla; on paga l'administració (ajut per rotació, per pasturar, per inundar, concessió) es diu a canvi de què (#488)
    - [x] lot 18 · el primer de 20 de l'any (divendres 01/01/2027, nit) · la indústria alimentària: conservera de peix, magatzem i peladora de patates, sucs amb fruita fora de calibre, conserves vegetals, molí d'oli cooperatiu, greixos sense palma per a pastisseria, formatgeria de llet crua, gelateria de barri, molí fariner, fècules sense gluten, galetes i carquinyolis, pasta fresca, sucrera cooperativa de remolatxa, xocolata del gra a la rajola, torrefactor de cafè, salses de la terra, cuina central de menjadors escolars, textures per a disfàgia, brous de barri i pinsos cooperatius · 10.20 10.31 10.32 10.39 10.41 10.42 10.51 10.52 10.61 10.62 10.72 10.73 10.81 10.82 10.83 10.84 10.85 10.86 10.89 10.91 · 20/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat ni cap transacció de plantilla; on paga l'administració (concessió i beques de menjador, ajut acoblat a la remolatxa) es diu a canvi de què (#491)
    - [x] lot 19 · esprint de dia (dissabte 02/01/2027, l'Álvaro: «sigue haciendo los oficios y ves mergeando»), 20 classes · pinso natural per a gossos i gats, begudes (trull de sidra, vermut artesà, microcervesera amb taproom, malteria d'ordi local, envasadora d'aigua de font del poble) i tot el tèxtil petit (filatura de llana local, teixidoria per encàrrec, tints i estampat de sèries curtes, punt per a bany i esport, roba de llar i cortines a mida, catifes d'espart, corderia de caps i xarxes esportives, feltre i geotèxtil amb fibra recuperada, lones per a camions i envelats, brodat d'estendards i faixes de colla, peces de punt, confecció per a marques petites, cotilleria a mida i de després de la mastectomia, roba de treball) · 10.92 11.03 11.04 11.05 11.06 11.07 13.10 13.20 13.30 13.91 13.92 13.93 13.94 13.95 13.96 13.99 14.10 14.21 14.22 14.23 · 20/0 · salut 100, les dotze àrees i qui decideix a tots; cap casi duplicat ni cap transacció de plantilla; cap parell de rols repetit en el mateix sentit (el que va trobar la jutgessa del 02/01); on paga l'administració (concessió de la font, ajut a la llana, pròtesi del catàleg) es diu a canvi de què; al mateix PR que la jutgessa del 02/01 (#492)
17. [ ] La jutgessa del dissabte: `rubrica-ofici.md` sobre els oficis de la
    setmana; els de nota baixa tornen a `pendents` amb el motiu.
    També mira les dotze àrees: les que falten, ¿són de debò fora de l'ofici?
    - [x] 05/12/2026 · 30 oficis (lots 1–3): mitjana global 3,77 (23 amb 4, 7 amb 3); cap torna a `pendents`. Els pitjors: 49.39, 46.11, 46.12, 56.40, 77.39, 85.52, 93.29. Es repeteix el rol que recomana genèric (11 de 30) i les classes àmplies reduïdes al focus. Cap `arees_falten`. Informe a `banc-mapes/resultats/jutgessa-2026-12-05/`; va sobre el #452 (#453)
    - [x] 12/12/2026 · 20 oficis (lots 4–5): mitjana global 3,90 (18 amb 4, 2 amb 3); cap torna a `pendents`. Els pitjors: 35.14 (el peatge el cobra la comercialitzadora) i 82.99 (classe calaix). Reciprocitat, la més baixa (3,55): l'última transacció sovint no torna amb sentit. Encara genèric el rol que recomana (14 de 20) i no es veu qui paga quan paga l'administració. Cap `arees_falten`. Informe a `banc-mapes/resultats/jutgessa-2026-12-12/` (#463)
    - [x] 19/12/2026 · 40 oficis (lots 6–9): mitjana global 3,60 (24 amb 4, 16 amb 3); cap torna a `pendents`. El lot 6 (barri), 4,0; els majoristes dels lots 7–9, 3,4–3,5: tres transaccions de plantilla (transportista, gremi, xarxes) i no es veu el que fa majorista un majorista (crèdit, devolucions, mermes, exclusives). 46.42 gairebé repeteix l'agència 46.16. Cap `arees_falten`. Informe a `banc-mapes/resultats/jutgessa-2026-12-19/`; va sobre el #471 (#472)
    - [x] 26/12/2026 · 120 oficis (lots 10–14): mitjana global 3,76 (4 amb 5, 84 amb 4, 31 amb 3, 1 amb 2). **47.76 torna a `pendents`**: barreja floristeria, viver i animals. Els lots 12–14, 4,0–4,1; el lot 11, 3,23 i reciprocitat 2,77: paraules d'àrea encaixades als retorns («producción de looks», «visibilidad y difusión», «normativa … clara») per fer les dotze àrees. Cap `arees_falten`. Informe i notes a `banc-mapes/resultats/jutgessa-2026-12-26/`; va sobre el #481 (#482)
    - [x] 02/01/2027 · 100 oficis (lots 15–18): mitjana global 3,97, la més alta (8 amb 5, 81 amb 4, 11 amb 3); cap torna a `pendents`. La 47.76, refeta com a floristeria sola, fa 4. El lot 15, 3,60: a l'obra civil la licitació surt dos cops (42.11, 42.13, 42.21) i a la seguretat i les oficines hi ha classes calaix (82.40, 81.10). Es repeteixen qui dona la norma mal triat (80.09, 10.73, 10.81), «normativa … complerta» com a retorn (12 de 100) i el relat a l'etiqueta al lot 18 (19 de 20). Cap `arees_falten`. Informe a `banc-mapes/resultats/jutgessa-2027-01-02/`; va sobre el #491 (#492)
18. [ ] Cada 4 lots: la cobertura de `base.json` (exacta / aproximada /
    només sector) en una línia aquí, per veure si el client ha de triar menys.
    - [x] 07/12/2026, després del lot 4: de 651 classes, 59 exactes, 318 aproximades i 274 només sector (cap sense res); 40 oficis generats a la base, tots esborrany (#457)
    - [x] 19/12/2026, després del lot 10: 139 exactes, 374 aproximades i 138 només sector; 120 oficis generats, tots esborrany (#474)
    - [x] 21/12/2026, després del lot 11: 169 exactes, 356 aproximades i 126 només sector; 150 oficis generats, tots esborrany (#474)
    - [x] 23/12/2026, després del lot 13: 209 exactes, 349 aproximades i 93 només sector; 190 oficis generats, tots esborrany (#478)
    - [x] 25/12/2026, després del lot 14: 229 exactes, 344 aproximades i 78 només sector; 210 oficis generats, tots esborrany (#481)
    - [x] 30/12/2026, després del lot 17: 308 exactes, 289 aproximades i 54 només sector; 289 oficis generats, tots esborrany; en queden 343 a `pendents` (#488)
    - [x] 01/01/2027, després del lot 18: 328 exactes, 274 aproximades i 49 només sector; 309 oficis generats, tots esborrany; en queden 323 a `pendents` (#491)
    - [x] 18/12/2026, després del lot 9 (la del lot 8 no es va fer): de 651 classes, 109 exactes, 359 aproximades i 183 només sector (cap sense res); 90 oficis generats a la base, tots esborrany (#471)
19. [ ] Qui decideix (`MapaValor.decideix`, 22/11/2026): a cada ofici i model
    sense ningú que decideixi, el rol que ho fa (propietària, gerència, junta)
    amb el que dona i rep. `build-base-vna.js` ho compta: avui 33 de 35 peces
    amb intercanvis no ho diuen, 13 d'elles oficis.

**E · L'àrea de torn** (les 12 de `taxonomia-universal.json`, per ordre; dues
per setmana, la volta sencera en sis setmanes)
- A cada torn: els documents de l'àrea al cervell del repo (`cervell.js --check`),
  els que hi falten, els enllaços morts i el que el VNA hi diu (els rols i
  intangibles de la base que toquen l'àrea). Un PR petit o, si no cal res, una
  línia aquí.
- [x] direcció i estratègia (#417) · [x] comunicació (#433) · [x] màrqueting (#439) · [x] vendes (#446) ·
  [x] finances (#449) · [x] logística (#454) · [x] producció (#458) · [x] operacions (#460) · [x] persones (#464) ·
  [x] xarxa i aliances (#469) · [x] sistemes i dades (#475) · [x] legal i compliment (#479)
- Segona volta (des del 31/12/2026, el mateix ordre): [x] direcció i estratègia (#489) · [ ] comunicació · [ ] màrqueting ·
  [ ] vendes · [ ] finances · [ ] logística · [ ] producció · [ ] operacions · [ ] persones · [ ] xarxa i aliances ·
  [ ] sistemes i dades · [ ] legal i compliment
- Torn de **direcció i estratègia** (22/11/2026, #417):
  - Documents: de 25 amb el tronc comú, només `vna/sectors/negoci.md` porta el
    rol; el pla de negoci de la casa (ara a `Teamtowers-estrategia/negocio-huma/formacio-mentoria.md`, privat) i els altres
    quatre de `negoci/` sense capçalera no hi són (vegeu «Esperen l'Álvaro»).
    `cervell.js --check` i `build-nav.js --check` en verd; cap enllaç intern mort
    a `negoci/` ni a `vna/sectors/negoci.md`.
  - VNA (`MapaValor.arees` sobre les 80 peces de `base.json`): 31 cobreixen
    l'àrea (sobretot per «direcció», «gerent», «patronat»), 49 no. Hi falten
    13 dels 14 oficis i els 7 models, `negoci` inclòs: el centre («El negocio»,
    «La bodega»…) decideix, però cap rol ni intercanvi ho diu. Per a la cua D:
    a cada ofici, el rol de qui decideix (propietària, gerència, junta) amb el
    que dona i rep, o `arees.strategy` amb el rol del centre.
  - Decidit per l'Álvaro (22/11/2026): de moment, tot el que porta xifres va a
    privat. Els quatre de `negoci/` amb euros entren al cervell com a `privada` (#419)
    i el mateix dia passen al repositori privat `Teamtowers-estrategia/negocio-huma/`;
    més endavant, una auditoria del cervell (organització i estructura).

- Torn de **comunicació** (26/11/2026, #433):
  - Documents: 9 del tronc comú porten el rol (guia d'estil de la IA, noms
    oficials, portades, guia i flux de valor, els dos de Molekulon i els
    sectors acollida, cultura i joventut). Hi faltaven els dos de
    `knowledge/marketing/`, sense capçalera: ara entren al cervell amb
    comunicació i màrqueting. La guia d'estil de marca, pública i vigent;
    `social-posts.md`, privada i esborrany perquè el sedàs atura «pilot» a la
    crida final. `vision/comando-peli.md` també parla del relat però el genera
    `build-comando.js`: la capçalera s'hi ha de posar al generador (peça a part).
    Cap enllaç relatiu mort als onze; `cervell.js --check` en verd.
  - VNA (`MapaValor.arees` sobre les 35 peces de `base.json` amb intercanvis):
    9 cobreixen l'àrea (sobretot per «relat», «difusió»), 26 no. Hi falten 5
    dels 7 models (`negoci` inclòs), 11 de 14 sectors i 10 de 14 oficis
    (restaurant, botiga, esdeveniments, escola d'idiomes…). Acollida i
    joventut diuen comunicació a la capçalera i el seu mapa no té cap rol ni
    intercanvi que ho digui. Per a la cua D: a cada ofici, qui explica el
    negoci fora (xarxes, ressenyes, premsa local) amb el que dona i rep, o
    `arees.communication: "no-aplica"` si de debò no n'hi ha.

- Torn de **màrqueting** (29/11/2026, #439):
  - Documents: 17 del tronc comú porten el rol (els dos de `marketing/`,
    portades, embut, disseny web, frontera Molekulon, els dos de Molekulon i
    nou sectors i models del VNA). Hi faltava `negoci/trajectoria.md`, la
    biografia d'on surten la portada, les propostes i la premsa, sense
    capçalera: ara entra amb màrqueting i comunicació, vigent i **privada**:
    no porta xifres, però anomena clients que el sedàs atura i no deixa que
    sigui pública. Si la vols pública, cal treure'n els noms (vegeu «Esperen
    l'Álvaro»). El seu enllaç a `mapa-web.md` era mort
    (el fitxer va passar a privat amb els quatre de xifres): ara cita
    `Teamtowers-estrategia/negocio-huma/mapa-web.md` (privat), com fa
    `vision/embut-comu.md`. `cervell.js --check` en verd, 55 documents.
  - VNA (`MapaValor.arees` sobre les 35 peces de `base.json` amb intercanvis):
    17 cobreixen l'àrea (sobretot per «visibilidad», «reseña», «promoción»),
    18 no. Hi falten 3 dels 7 models (`negoci`, `cura_social`, `formacio`),
    11 de 14 sectors i 4 de 14 oficis (escola d'idiomes, formació de
    professionals, restaurant, salut autònoma). `negoci`, `formacio` i
    `cultura` diuen màrqueting a la capçalera i el seu mapa no ho diu.
    `negoci` té el rol «Quien te recomienda», però «recomana/recomienda» no és
    cap paraula de l'àrea: es podria afegir a `taxonomia-universal.json`
    (canvi del motor, peça a part). Per a la cua D: a cada ofici, qui el fa
    conèixer (web, ressenyes, prescriptors, campanyes) amb el que dona i rep,
    o `arees.marketing: "no-aplica"` si de debò no n'hi ha.

- Torn de **vendes** (01/12/2026, dimarts; la cua A–C no tenia res a fer:
  A6, A8, B11 i C12–C14 esperen el #430 o el #445, i els 20 tests vermells de
  `run.mjs` són de l'app, la portada, `vna.html`, `sw.js`, `formacio.html` o
  `cliente/`, tots amb PR obert o d'un altre fil · #446):
  - Documents: 12 del tronc comú porten el rol (alta en un toc, guia de Zoho,
    embut comú, taulers de la colla, leads públics i set sectors del VNA:
    alimentació, dinamització comercial, negoci, ocupació, producte artesà,
    servei tècnic i turisme). Cap enllaç relatiu mort als dotze;
    `cervell.js --check` en verd. Hi faltaria `legal/encargo-cliente.md` (el
    contracte que se signa quan el client diu sí), però és la plantilla que
    `rgpd.js` omple tal qual: la capçalera s'hauria de saltar al generador
    abans de posar-n'hi (peça a part, com `comando-peli.md`).
  - VNA (`MapaValor.arees` sobre les 35 peces de `base.json` amb intercanvis):
    29 cobreixen l'àrea (sobretot per «clientes», «servicio», «producto»), 6
    no. Els 7 models hi són. Hi falten 5 sectors comunitaris (habitatge,
    energia, joventut, acollida, territori), on el «sí» el donen veïnat,
    famílies, sòcies consumidores o unitats de convivència, i un ofici:
    formació de professionals, que diu «matrícula» i «contrato y pago» però
    cap paraula de l'àrea. Es podria afegir «matricul», «inscrip», «contract»
    i «veïnat/vecindario» a `taxonomia-universal.json` (canvi del motor, peça
    a part). Cap sector que diu vendes a la capçalera queda sense l'àrea al
    mapa. Per a la cua D: als sectors comunitaris, qui s'hi apunta i com
    (inscripció, quota, adhesió) amb el que dona i rep, o
    `arees.sales: "no-aplica"` si de debò no n'hi ha.

- Torn de **finances** (04/12/2026; la ronda de dijous 03/12 no va poder córrer i es fa l'endemà · #449, va sobre el #446):
  - Documents: 4 del tronc comú porten el rol (fons mentre la xarxa, tokenització
    d'actius i els sectors energia i habitatge). Hi faltaven dos que parlen de
    com entren els diners: `vision/taulers-colla.md` (els models de negoci dels
    taulers: cobraments, fee, descompte, intermediació) i `dev/alta-en-un-toc.md`
    (el cobrament de l'alta amb Stripe i Apple Pay). Ara porten `finanzas`,
    sense canviar res més: cap import, els preus segueixen al pla de negoci
    privat. Cap enllaç relatiu mort als sis; `cervell.js --check` en verd.
  - VNA (`MapaValor.arees` sobre les 35 peces de `base.json` amb intercanvis):
    31 cobreixen l'àrea (sobretot per «pago», «cuota», «financ»), 4 no:
    `cura_social`, `ocupacio`, `turisme` i `acollida`. Diuen «apoyo
    económico», «salario», «comisión» i «tasas», però cap és paraula de l'àrea:
    «econòmic/económico» no comença per «economia». Es podria afegir «econom»,
    «salari», «comisi/comissi» i «tasa/taxa» a les paraules de finances
    (canvi del motor, peça a part). Energia i habitatge, que diuen finances a
    la capçalera, sí que ho diuen al mapa. Per a la cua D: a cada ofici, qui
    paga, qui cobra i com (quota, factura, subvenció) amb el que dona i rep.

- Torn de **logística** (06/12/2026, diumenge · #454):
  - Documents: 3 del tronc comú porten el rol, els tres sectors del VNA
    alimentació, mobilitat i economia circular. Hi faltava
    `vna/sectors/producte_artesa.md`, on «Proveïdors locals» dona i rep en sis
    transaccions (matèria primera, estoc i terminis, previsió de demanda): ara
    porta `logistics`. Cap enllaç relatiu mort als quatre; `cervell.js --check`
    en verd, 56 documents.
  - VNA (`MapaValor.arees` sobre les 55 peces de `base.json` amb intercanvis):
    39 cobreixen l'àrea (sobretot per «proveed», «material», «espacios»), 16
    no: 4 de 7 models (servei de proximitat, servei tècnic, producte digital,
    cura social), 7 de 14 sectors (dinamització comercial, ocupació, energia,
    alimentació, cures, turisme, acollida) i 5 de 34 oficis (productora
    cultural, escola d'idiomes, casa rural, coworking, salut autònoma).
    **Alimentació diu logística a la capçalera i el mapa no ho diu**, tot i
    tenir «Punto de reparto» i «materia prima». Mateix forat de paraules que a
    finances: «reparto» no comença per «repartidor», «materia» no comença per
    «material» i «compra» no comença per «compras»; la casa rural compra a
    «Productores locales», el coworking té «Propiedad del local» i energia,
    «instalación». Es podria afegir «repart», «materia», «compra», «local» (o
    «lloguer/alquiler») i «instal·la/instala» a les paraules de logística
    (canvi del motor, peça a part). Per a la cua D: a cada ofici, qui li porta
    el material, l'espai o el transport amb el que dona i rep, o
    `arees.logistics: "no-aplica"` si de debò no n'hi ha.

- Torn de **producció** (08/12/2026, dimarts; la cua A–C torna a no tenir res
  a fer: A6, A8, B11 i C12–C14 esperen el #430, i els tests vermells de
  `run.mjs` són de l'app, la portada, `vna.html`, `formacio.html` o `cliente/`
  · #458, va sobre el #457):
  - Documents: 6 del tronc comú porten el rol (els sectors alimentació,
    economia circular, energia i producte artesà, `vision/taulers-colla.md` i
    `vision/aigua-solar-xarxa.md`). Hi faltaven dos: `vna/sectors/producte_digital.md`,
    on l'«Equip producte» fa la funcionalitat (desenvolupament, que és
    producció al tronc comú), i `vision/aigua-escola-sector.md`, la germana
    d'`aigua-solar-xarxa.md`, que diu que cada planta és la llavor d'un sector
    (qui fabrica, qui conrea, qui en treu un producte). Ara porten `production`
    / `producción`, sense canviar res més. Cap enllaç relatiu mort als vuit;
    `cervell.js --check` en verd, 56 documents.
  - VNA (`MapaValor.arees` sobre les 75 peces de `base.json` amb transaccions,
    lot 4 inclòs): 56 cobreixen l'àrea (sobretot per «produc», «elabor»,
    «diseño», «bodega»), 19 no: 3 de 7 models (servei de proximitat, servei
    tècnic, cura social), 9 de 14 sectors (ocupació, habitatge, energia, cures,
    cultura, digitalització, joventut, mobilitat, acollida) i 7 oficis (escola
    d'idiomes, formació de professionals, coworking, experiències
    turístiques, esdeveniments, salut autònoma, serveis professionals).
    **Energia diu producció a la capçalera i el mapa no ho diu**, tot i tenir
    «energía», «instalación» i «puesta en marcha». En els oficis de serveis la
    cosa que es fa té un altre nom: «entregable especializado» (servei
    tècnic), «evento listo» (esdeveniments), «obra y ensayo» i «programación»
    (cultura). Es podria afegir «entregable», «obra», «programaci»,
    «generaci» i «energi» a les paraules de producció (canvi del motor, peça a
    part). Per a la cua D: a cada ofici, qui fa la cosa que es ven (el servei,
    la sessió, l'esdeveniment) amb el que dona i rep, o
    `arees.production: "no-aplica"` si de debò no n'hi ha.

- Torn d'**operacions** (10/12/2026, dijous · #460, va sobre el #459 i el #458):
  - Documents: 12 del tronc comú porten el rol (el backlog, el guardià, el
    kanban amb IA, el backlog beta, la guia del flux de valor i set sectors del
    VNA: cura social, cures, mobilitat, producte digital, servei de proximitat,
    servei tècnic i territori). Hi faltava `vna/sectors/turisme.md`, on els
    guies fan l'experiència i porten «reserves i grups», i els allotjaments
    acullen el visitant cada dia: ara porta `operations`, sense canviar res
    més. Cap enllaç relatiu mort als tretze; `cervell.js --check` en verd.
  - VNA (`MapaValor.arees` sobre les 85 peces de `base.json` amb transaccions,
    lots 4 i 5 inclosos): 69 cobreixen l'àrea (sobretot per «atención»,
    «entrega», «calidad», «mantenimiento»), 16 no: 3 de 7 models (negoci,
    producte artesà, producte digital), 10 de 14 sectors (dinamització
    comercial, ocupació, habitatge, cures, cultura, economia circular,
    digitalització, joventut, mobilitat, acollida) i 3 de 64 oficis (formació
    de professionals, restaurant, serveis professionals). Els oficis gairebé
    hi són tots; el forat és als sectors comunitaris. **Cures, mobilitat i
    producte digital diuen operacions a la capçalera i el mapa no ho diu**, tot
    i tenir «acompañamiento», «frecuencia y cobertura» i «servidores». El
    restaurant té «comida y bebida servidas», l'economia circular
    «reparación» i la digitalització «incidencias» i «servicios mantenidos»
    (que no casa amb «mantenim»). Es podria afegir «servid/servit», «acompa»,
    «repara», «incidenc», «freqüènc/frecuenc» i «manten» a les paraules
    d'operacions (canvi del motor, peça a part). Per a la cua D: a cada
    ofici, qui fa que funcioni cada dia (atenció, entrega, manteniment,
    incidències) amb el que dona i rep, o `arees.operations: "no-aplica"` si
    de debò no n'hi ha.

- Torn de **persones** (13/12/2026, diumenge · #464):
  - Documents: 12 del tronc comú porten el rol (noms oficials, equip gestor,
    dossier personal, `vision/aigua-escola-sector.md` i vuit sectors del VNA:
    acollida, cura social, cures, digitalització, formació, joventut, ocupació
    i servei de proximitat). Hi faltava `vision/taulers-colla.md`, que és tot
    de persones: els estils d'equip, la colla que vol saber on és cadascú i
    què li falta, la formació que tapa el forat i les hores del co-dissenyador
    comptades en llesques. Ara porta `personas`, sense canviar res més. Cap
    enllaç relatiu mort als tretze; `cervell.js --check` en verd.
  - VNA (`MapaValor.arees` sobre les 85 peces de `base.json` amb transaccions):
    83 cobreixen l'àrea (sobretot per «equipo», «formación», «horas»), 2 no:
    el model servei tècnic, on les persones són «Consultores/as» i el «Núcleo
    operativo», i el sector habitatge, on el «Grupo motor» posa la
    implicació i el cuidat. Cultura només hi entra per «equipamientos», que
    comença per «equip» però no és cap equip: un fals positiu. Es podria
    afegir «consultor», «grupo motor/grup motor», «socia/sòcia» i
    «cuidado/cura» a les paraules de persones, i fer que «equip» no casi amb
    «equipamiento» (canvi del motor, peça a part). Per a la cua D: a cada
    ofici, qui hi posa les hores i què rep a canvi (sou, formació,
    reconeixement), o `arees.people: "no-aplica"` si de debò no n'hi ha.

- Torn de **xarxa i aliances** (17/12/2026, dijous · #469):
  - Documents: 21 del tronc comú porten el rol (equip gestor, sis de `vision/`
    —les dues de l'aigua, fons mentre la xarxa, mapa estratègic de la regió,
    leads públics— i catorze sectors del VNA). Hi faltava
    `vna/sectors/servei_tecnic.md`, on la «Xarxa de partners» dona i rep en sis
    transaccions (revisió entre iguals, sub-encàrrecs, contractes marc,
    capacitat extra): ara porta `network`, sense canviar res més. Cap enllaç
    relatiu mort als vint-i-dos; `cervell.js --check` en verd.
  - VNA (`MapaValor.arees` sobre les 115 peces de `base.json` amb
    transaccions, lots 1–8 inclosos): 102 cobreixen l'àrea (sobretot per
    «colabor», «red», «soci», «vecin»), 13 no: 2 de 7 models (negoci, servei
    de proximitat), 4 de 14 sectors (ocupació, alimentació, turisme,
    territori) i 7 de 94 oficis (productora cultural, escola d'idiomes, casa
    rural, formació de professionals, salut autònoma, hotel petit, parada de
    menjar). **Ocupació, turisme i territori diuen xarxa a la capçalera i el
    mapa no ho diu**, tot i tenir «Entidades formativas», «Ente de destino» i
    «Voluntariado». `negoci` té «Aliados» i servei de proximitat «Ecosistema
    aliado», però «aliad» no és cap paraula de l'àrea («alianz» i «alianc» sí).
    Als oficis la xarxa té un altre nom: «patrocinadores», «centros
    examinadores», «actividades del entorno», «profesional que deriva»,
    «colegio», «organizadores de mercados». Es podria afegir «aliad»,
    «entidad/entitat», «patrocin», «deriva», «colegio/col·legi»,
    «voluntari» i «ente de» a les paraules de xarxa (canvi del motor, peça a
    part). Per a la cua D: a cada ofici, amb qui s'alia (entitats, gremi,
    altres negocis del poble, qui li deriva clients) amb el que dona i rep, o
    `arees.network: "no-aplica"` si de debò no n'hi ha.

- Torn de **sistemes i dades** (20/12/2026, diumenge · #475, va sobre el #474):
  - Documents: 20 del tronc comú porten el rol (la cartera de `dev/`, els dos de
    `cervell/`, frontera Molekulon, mapa del kanban amb IA, quatre de `vision/`
    i els sectors README, digitalització i producte digital). Hi faltaven dos:
    `vision/tokenitzacio-actius.md`, que és un registre d'apunts signats (qui té
    quin dret sobre quin actiu, comptabilitat de triple entrada, el «notari del
    poble»), i `vision/guia-i-flux-de-valor.md`, «que l'eina s'expliqui sola»: la
    guia que viu dins l'app del SOS. Ara porten `sistemas`, sense canviar res
    més. Cap enllaç relatiu mort als dos; `cervell.js --check` en verd.
  - VNA (`MapaValor.arees` sobre les 155 peces de `base.json` amb
    transaccions, l'esprint del #474 inclòs): 136 cobreixen l'àrea (sobretot per
    «datos», «plataforma», «digital», «app»), 19 no: 4 de 7 models (negoci,
    servei de proximitat, producte artesà, servei tècnic), 7 de 14 sectors
    (dinamització comercial, habitatge, alimentació, cultura, joventut,
    acollida, territori) i 8 de 134 oficis, tots dels primers escrits a mà
    (estudi creatiu, productora cultural, escola d'idiomes, formació de
    professionals, celler, restaurant, botiga, salut autònoma). Els oficis
    generats hi són tots. Digitalització i producte digital, que diuen
    sistemes a la capçalera, també ho diuen al mapa. Les dades hi són amb un
    altre nom: «trazabilidad» (alimentació, producte artesà), «seguimiento»
    (servei tècnic, acollida, escola d'idiomes, salut autònoma), «agenda» i
    «programación» (productora cultural), «informe» i «ficha» (celler). Es
    podria afegir «trazab/traçab», «registr», «seguim/seguiment», «inventari»,
    «historial» i «fitxa/ficha» a les paraules de sistemes (canvi del motor,
    peça a part). Per a la cua D: a cada ofici, amb què porta el registre
    (reserves, comandes, historial, estoc) i qui l'hi manté, amb el que dona
    i rep, o `arees.systems: "no-aplica"` si de debò no n'hi ha.

- Torn de **legal i compliment** (24/12/2026, dijous · #479, va sobre el #475;
  amb aquest torn la primera volta de les dotze àrees és sencera):
  - Documents: només 3 del tronc comú portaven el rol (`vision/tokenitzacio-actius.md`
    i els sectors habitatge i territori). Hi faltaven dos. El registre
    d'activitats de tractament (`legal/registro-actividades.md`, art. 30 RGPD),
    el document més legal de la casa, no era al cervell perquè `rgpd.js` el
    genera sense capçalera: ara el generador n'hi posa una (informe, `legal` i
    `sistemas`, vigent, pública) i el fitxer entra a `cervell.json`;
    `rgpd.js --check` segueix en verd. I `vna/sectors/servei_tecnic.md`, on els
    clients institucionals donen «licitacions i marc de contractació» i la xarxa
    de partners rep «contractes marc»: ara porta `legal`, sense canviar res més.
    La plantilla `legal/encargo-cliente.md` es queda sense capçalera a propòsit:
    `rgpd.js --encargo` la copia tal qual al contracte del client. Cap enllaç
    relatiu mort; `cervell.js --check` en verd, 57 documents.
  - VNA (`MapaValor.arees` sobre les 155 peces de `base.json` amb
    transaccions): 139 cobreixen l'àrea (sobretot per «normativa», «contrat»,
    «ayuntamiento», «cumplimiento»), 16 no: 6 de 7 models (tots menys servei
    tècnic), 2 de 14 sectors (alimentació i cures) i 8 de 134 oficis, tots dels
    primers escrits a mà (estudi creatiu, casa rural, coworking, experiències
    turístiques, celler, esdeveniments, botiga, taller). Els oficis generats hi
    són tots, però 23 de 120 només per la «normativa» que dona el gremi o
    l'associació per la quota: la transacció de plantilla que va veure la
    jutgessa del 19/12. Habitatge i territori, que diuen legal a la capçalera,
    també ho diuen al mapa. El legal hi és amb un altre nom: «garantía»
    (taller, servei de proximitat), «consentimiento» (cura social),
    «propiedad del local» (coworking), «condiciones» (taller). En una casa
    rural, un celler o un esdeveniment hi ha llicències, registre sanitari i
    assegurances que el mapa no diu. Es podria afegir «garant», «consentim»,
    «propietat/propiedad», «condici», «sanitari», «registre/registro» i
    «gestoria» a les paraules de legal (canvi del motor, peça a part). Per a
    la cua D: a cada ofici, què l'obliga (llicència, registre sanitari,
    assegurança, contracte, dades personals) i qui l'hi demana o l'hi revisa,
    amb el que dona i rep, i no la normativa del gremi per la quota; o
    `arees.legal: "no-aplica"` si de debò no n'hi ha.

- Torn de **direcció i estratègia**, segona volta (31/12/2026, dijous · #489):
  - Documents: 7 del tronc comú porten el rol (README del cervell, auditoria de
    mapes, mapa estratègic de la regió, les quatre preguntes, revisió del flux de
    valor, README dels sectors i `vna/sectors/negoci.md`); a la primera volta
    només n'hi havia un. Hi faltava `negoci/equip-gestor-v1.md`, que és tot de
    governança: l'equip que posa un territori en marxa, qui decideix i qui no
    («no decideix ella: fa que es decideixi»), el relleu previst i la sessió que
    decideix si hi ha segon any. Ara porta `estrategia`, sense canviar res més.
    Cap enllaç relatiu mort als vuit; `cervell.js --check` en verd.
  - VNA (`MapaValor.arees` sobre les 225 peces de `base.json` de main, lots 1–13):
    200 cobreixen l'àrea (sobretot per «gerencia», «propietaria», «dirección»), 25
    no. **Els 190 oficis generats hi són tots** i diuen qui decideix
    (`MapaValor.decideix`): la cua D ho exigeix des del 22/11. El forat és tot de
    les peces escrites a mà: 3 de 7 models (servei tècnic, cura social, formació),
    11 de 14 sectors i 11 de 14 oficis antics. I `decideix` falla a **33 peces**,
    totes les escrites a mà menys dues: el centre («El negocio», «Bodega
    familiar», «Núcleo gestor», «Ente de destino») decideix, però el mapa no ho
    diu. És la peça 19 de la cua D, que no s'ha mogut des del 22/11: és la que
    tancaria l'àrea. Els lots 14–17 (#481, #484, #487, #488) no hi són perquè
    encara no s'han mergejat.

## Esperen l'Álvaro (el guardià no les toca)

- `mapa-web/`: és de venda; ¿fa de «landing» amb scroll o va en pantalles?
- `negoci/trajectoria.md`: ¿pública sense els noms de clients que atura el sedàs, o es queda privada? (#439)
- `SOS/formacio.html`: la porta el fil del catàleg formatiu.
- `knowledge-base/stakeholders.html` («Stakeholders Dashboard», en anglès, de la generació anterior): publicada, sense cap enllaç que hi porti i sense estils (`styles.css` no existeix). ¿Es retira amb un 301 com les catorze de l'01/10? Fins llavors, `test-enllacos.mjs` la té apartada.
- ~~El PR #430 bloqueja tota la cua A–C~~: mergejat el 17/12/2026; la cua torna a córrer (A6, 22/12).
