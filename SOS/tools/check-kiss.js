#!/usr/bin/env node
/* Guarda de KISS · el que impedeix que l'app només creixi.
   ────────────────────────────────────────────────────────
   El SOS ha crescut sempre per addició i no s'ha tret mai res. Cada tanda hi
   afegia una portada, una pestanya o una entrada de menú, i ningú ho mesurava.
   Aquest fitxer posa **sostres declarats**: no prohibeix créixer, però obliga
   que créixer sigui una decisió que algú pren i escriu, no un descuit.

   Corre a cada PR (`.github/workflows/ci.yml`), sense dependències i en menys
   d'un segon. Va aquí i no als tests de Playwright perquè aquells **no corren
   al CI**: el `npm test` no fa res perquè no hi ha `package.json`.

   Per pujar un sostre: canvia el número, i explica al commit per què. Aquesta
   fricció és tot el que fa el fitxer, i és tota la seva utilitat. */
const { readFileSync, existsSync } = require('node:fs');
const { gzipSync } = require('node:zlib');
const { join } = require('node:path');

const APP = process.argv[2] || join(__dirname, '..', 'index.html');
const src = readFileSync(APP, 'utf8');

/* ── Els sostres. Cada número és una decisió presa, no un límit tècnic. ── */
/* Pujat de 400 a 450 el 2026-08-09, i val la pena deixar escrit per què, que
   és tot el sentit d'aquesta guarda.

   En arribar al 94 % es va mesurar d'on venia el pes. No és de les dades —cap
   bloc en passa de 5 KB gzip— sinó **dels comentaris**: 170 KB en cru, 72 KB
   gzip, el 20 % del fitxer. És a dir: les vedes escrites dins del codi, que és
   la pràctica que fa que algú pugui entendre això d'aquí a dos anys.

   Es va desduplicar el que estava verificat que ja era a `knowledge/codex.md`
   (10 blocs, 3,45 KB gzip). Buidar els 32 blocs grans restants donaria 12,5 KB
   més: **3 punts percentuals a canvi de 32 explicacions**. I 16 KB en un fitxer
   que es cacheja no els nota ningú, ni amb dades mòbils d'un poble.

   El sostre no era una veritat: era una xifra posada a ull perquè créixer fos
   una decisió i no un descuit. Ha funcionat exactament així —ha forçat la
   mesura i la conversa—, i el resultat de la conversa és que el text val més
   que els 50 KB. Es puja el número, no es baixa el criteri.

   ── Segona pujada · 450 → 490 ──────────────────────────────────────────────
   En arribar al 97 % es va tornar a mesurar, i aquest cop es va buscar de debò
   què es podia treure abans de tocar el número:

   · **Codi mort: no n'hi ha.** El primer anàlisi en va donar tres funcions
     (7,3 + 3,4 + 0,5 KB) i era un error de l'anàlisi: comptava com a «dins
     d'ella mateixa» qualsevol crida entre una funció i la següent. Verificades
     una per una, les tres estan cridades.
   · **Comentaris duplicats al codex: gairebé cap.** De 82 blocs grans, només 3
     tenen més del 60 % de solapament (1,5 KB gzip). 29 se solapen parcialment
     —diuen coses relacionades, no iguals— i **50 existeixen només aquí**
     (33,9 KB). Esborrar-los no seria aprimar: seria perdre'ls.
   · **El relat** són 29,9 KB gzip (6,9 %) i treure'l és una decisió de producte
     que segueix esperant saber si encara enganxa gent. No es fa per pes.

   Conclusió: el fitxer pesa perquè fa molt i s'explica, no perquè arrossegui
   pes mort. La comprovació segueix servint per al mateix —obligar a mesurar
   abans de créixer— i aquesta és la segona vegada que ho ha aconseguit.

   ── Tercera pujada · 490 → 510 ─────────────────────────────────────────────
   Aquesta no compra una funcionalitat nova: en compra **una de menys**.

   El SOS sabia què calia fer i ho sabia en vuit llocs diferents —missions,
   safata de vistiplaus, tauler d'atenció, riscos, blocatges, alertes de cures,
   taulers de projecte i forats de la xarxa—, i cap d'ells deia «això és el que
   et toca a tu». Vuit safates és cap safata: el cost de saber què has de fer
   era obrir vuit pantalles i recordar-les totes.

   «Les meves tasques» les uneix en una, amb els dos eixos que ja existien al
   codi i no es feien servir junts —territori (endins i enfora) i tema—, i amb
   les columnes del tauler que cada projecte ja té. **No calcula res de nou**:
   normalitza el que ja hi havia.

   Podia haver anat a una pàgina a part, com el directori, i no s'ha fet a
   posta: una pantalla que ha de dir «què em toca» vivint fora de l'aplicació
   seria la novena safata. El que això ve a arreglar és precisament que n'hi
   hagi més d'una.

   El preu mesurat és de 5 KB gzip (483 → 488). El sostre puja a 510 perquè un
   marge de 2 KB no és un marge: obliga a decidir en cada línia si val la pena
   escriure el comentari que la justifica, i aquest repositori es defensa amb
   els comentaris.

   ── Quarta pujada · 510 → 540, i el que la paga ────────────────────────────
   Aquesta vegada es va mesurar **què vol dir el sostre de debò** abans de
   tocar-lo, perquè el comentari d'aquí dalt sempre havia dit «el que es
   descarrega d'un cop, amb dades mòbils d'un poble» i ningú havia comprovat
   què costava això:

   | | |
   |---|---|
   | 3G lent (400 kbps) | **10,2 s** |
   | 3G (1,6 Mbps) | 2,5 s |
   | 4G rural (4 Mbps) | 1,0 s |
   | Analitzar i arrencar (local) | 465–654 ms · 10 MB de heap |

   I la troballa que ho decideix tot: **eren 10 segons a cada visita, no el
   primer dia.** L'app no tenia service worker, o sigui que es tornava a baixar
   sencera cada cop que algú l'obria.

   Per això el que paga aquesta pujada no és un argument, és `SOS/sw.js`: amb
   la còpia local, el fitxer es baixa **un cop** i després s'obre a l'instant i
   també sense cobertura. I això canvia el sentit del número: mentre es baixava
   sempre, cada KB sortia de la tarifa de dades de qui l'obria; ara el pes és
   una qüestió de **claredat del codi** —els comentaris segueixen sent el 18 %
   del gzip, 90 KB, i segueixen valent el que valen— i no de la butxaca de
   ningú.

   Els 30 KB nous es gasten en el primer tram de l'automatització amb frens:
   els intents d'IA que preparen un entregable a partir del flux del mapa. Es
   puja a 540 i no a 600 perquè el sostre ha de seguir fent la seva feina —
   forçar la mesura i la conversa—, i un sostre que no s'acosta mai no força
   res. Si la pròxima tanda hi torna a tocar, tocarà tornar a mesurar. */

/* ── 540 → 546 KB (01/10/2026) · el zoom ────────────────────────────────────
   «Si la pròxima tanda hi torna a tocar, tocarà tornar a mesurar»: hi ha
   tornat a tocar. L'app era a 540 de 540 exactes i el zoom del mapa no hi
   cabia.

   El criteri d'aquest sostre no és el número, és **què es compra**: es puja
   quan el que s'obté són *menys* pantalles, no més. I aquí el que es compra és
   literalment això. Fins avui, el que hi ha dins d'un node es navegava per
   l'arbre del costat —un explorador de fitxers— i el mapa només sabia dibuixar
   un nivell. Eren **dues maneres d'ensenyar la mateixa jerarquia**, i la que es
   llegeix com un mapa és la del graf.

   El zoom les ajunta: els llocs de dins surten al centre del mapa i clicar-hi
   el fa el mapa sencer. L'arbre es queda com a drecera, no com a única manera
   d'arribar enlloc. Són 6 KB —el gest reusa `selectNode` i `ancestors`, que ja
   hi eren— i no hi ha cap llibreria de llenç al mig: és zoom **semàntic**.

   Es puja a 546 i no a 560 pel motiu de sempre: un sostre que no s'acosta mai
   no força cap mesura. */

/* ── 546 → 548 KB (10/10/2026) · l'interès entre dues persones ─────────────
   Mesurat: 545,2 → 546,4 KB, o sigui 1,2 KB, i el sostre arrodonit quedava a
   0,06 KB de petar al pròxim canvi de qualsevol.

   El que es compra és **un pas en fals menys**: «m'interessa» davant d'una
   oferta obria «Registra un intercanvi» i demanava les hores d'una feina que
   no havia passat. Ara deixa un interès que no toca el registre, i el
   formulari d'apuntar és el de sempre, quan ja està fet. No hi ha cap
   pantalla nova al llançador ni cap ruta: una mena de tasca i un modal petit.
   Es puja 2 KB i no més: el pròxim tram (l'acord amb fil) és més gros i
   haurà de tornar a mesurar. */
/* ── 548 → 549 KB (17/10/2026) · que la base no s'esborri ──────────────────
   Mesurat: 548,42 → 548,51 KB, 0,1 KB. Main ja arrodonia a 548 amb 0,08 KB de
   marge. El que es compra és que el navegador no buidi la IndexedDB quan va
   just d'espai (`navigator.storage.persist()`, test-persistent): sense això un
   client pilot pot perdre el node sencer sense cap avís. Es puja 1 KB i no més:
   l'acord amb fil haurà de mesurar i aprimar. */
/* ── 549 → 550 KB (17/10/2026) · el flux de valor com una comanda ─────────
   Mesurat: 548,98 → 549,98 KB. Es compren les quatre propostes del codex UX
   (test-ux-flux): «El meu negoci» com a primera opció, la caixa «Què ha
   passat?», l'estat de cada flux (promès, en camí, lliurat, rebut) i una
   benvinguda sense el Comando. Es treu el CSS de l'arquetip que ja no surt. */
/* ── 549,98 → 529,6 KB (18/10/2026) · mudança a lib/ ────────────────────────
   Les comarques (CAT_MAP, 11,7 KB gzip) i el codificador de QR (6,9 KB) passen
   a `lib/` i es carreguen quan s'obre el mapa o cal un QR; el service worker
   els guarda igual. El sostre es queda a 550: 20 KB de marge per a la beta. */
/* ── 550 → 552 KB (24/10/2026) · cada vista, un enllaç ────────────────────
   Mesurat: 550,38 → 551,69 KB. Regla de l'Álvaro: «la màxima de tot és un
   enllaç». Les rutes de node passen de l'id local (que no obria a cap altre
   mòbil) al camí de noms #/t/catalunya/…/socis, amb historial i botó 🔗
   (test-links). La propera peça gran ha de sortir d'una mudança a lib/
   (candidat: AI_INTENTS, ~41 KB en cru). */
/* ── 552 → 550 KB (24/10/2026) · les intencions de la IA, a lib/ ──────────
   AI_INTENTS (13 KB gzip) passa a `lib/ia-intents.js` i es carrega la primera
   vegada que algú demana IA (AI.carrega). Mesurat: 551,7 → 539 KB. El sostre
   torna a 550, amb 11 KB de marge. */
const MAX_GZIP_KB = 550;   // baixat un cop i cachejat (sw.js), no a cada visita
const MAX_HOME_VIEWS = 5;  // portades que competeixen entre elles
/* 20 → 30 (03/11/2026) · pantalla completa: el diagnòstic d'UX passa totes les
   finestretes a pàgina, i una pàgina sense enllaç trenca «la màxima de todo es
   un link». El sostre segueix: obliga a agrupar (fase 3) i no a fer-ne una per
   pantalla. */
const MAX_MODAL_ROUTES = 30;
const MAX_MENU_ITEMS = 12;
const MAX_LAUNCHER = 36;   // la superfície més gran de totes, i la que ningú mirava
const MIN_LAUNCHER_GROUPS = 5;  // sense grups, una llista llarga és un directori

let fails = 0, warns = 0;
const ok = m => console.log('  ✓ ' + m);
const bad = m => { fails++; console.log('  ✗ ' + m); };

console.log('\nGuarda de KISS · ' + APP.replace(/^.*\//, ''));

// ── 1 · Pes ──────────────────────────────────────────────────────────────
const kb = Math.round(gzipSync(Buffer.from(src)).length / 1024);
const pct = Math.round(kb / MAX_GZIP_KB * 100);
if (kb <= MAX_GZIP_KB) ok(`pes ${kb} KB gzip · ${pct} % del sostre (${MAX_GZIP_KB} KB)`);
else bad(`pes ${kb} KB gzip · PASSA el sostre de ${MAX_GZIP_KB} KB. O s'aprima, o es puja el sostre a consciència.`);

/* ── 1b · I `/vna`, que des del 03/10/2026 és el producte ──────────────────
   La pàgina del mapa de valor **no tenia sostre**: 107 KB en cru i ningú
   mirant-ho. Se li posa ara, amb 59 KB de gzip mesurats, i no el dia que algú
   se la trobi a 300 KB — que és el que passa sempre amb una pàgina que creix
   sense que res la compti.

   El marge és per a la fase 2 (el constructor de mapes). Quan s'hi gasti,
   això ho dirà i es decidirà a consciència, que és l'única cosa que un sostre
   ha de fer. */
/* ── Els sostres de les pàgines públiques ─────────────────────────────────
   `/vna` el va estrenar el 03/10/2026. **Les tres pàgines d'arrel el tenen des
   de l'endreça** (04/10/2026), i el motiu és el que el pla va escriure: *si
   l'endreça no baixa el pes, no hem endreçat: hem mogut.*

   Els sostres es posen **amb el pes del dia que es declaren**, arrodonit cap
   amunt amb poc marge. Un sostre generós no és un sostre: és una xifra que
   ningú arribarà a tocar i que, per tant, no dirà mai res.

   `/vna` puja de 90 a 95 KB a posta: hi han arribat les construccions i el
   mapa de la casa, que eren 90 KB de la portada. No és creixement, és mudança
   —i el que compta és que **ningú es baixa les quatre**. Abans, qui obria la
   portada es baixava 141 KB i hi trobava el catàleg sencer i la trajectòria;
   ara se'n baixa 58 i, si vol el catàleg, 42 més.

   `premsa.html` puja de 14 a 15 KB a posta (24/11/2026): la barra i el peu
   porten el logo de TeamTowers amb «Humà» (marca/). Mesurat: 14,48 → 14,59 KB,
   que arrodonit passava a 15. El CSS del logo ja només va a les pàgines del lloc.
   I de 12 a 14 KB a posta (09/10/2026): hi arriba l'embut
   «Per on començar» (`build-embut.js`), que és el pas següent de qui hi entra
   des d'un mitjà. Sense ell, la pàgina de prova s'acabava en un correu.

   `index.html` puja de 65 a 67 KB a posta (09/10/2026): hi arriba «El negoci
   operatiu» (#operatiu), l'oferta principal de l'estratègia nova, amb què
   inclou i l'escala d'ofertes. És el que la portada ha de vendre ara.

   I de 67 a 69 KB (22/10/2026): la portada passa a vendre directament —què
   t'emportes, «El teu camí» (generat de camiClient) i «Per què nosaltres»—, i
   per pagar-ho s'han tret els comentaris d'història que ja eren a git.

   I a 73 KB el mateix dia, a petició de l'Àlvaro: «La intel·ligència que hi
   ha darrere» (mètode, cervell amb l'exemple viu, codex, IA) i «El que ja
   automatitzem», cada flux amb el seu estat. El dibuix del cervell no pesa
   aquí: és de `SOS/cervell/`, que ja es carregava.
   I a 74 KB el 03/11/2026, a petició de l'Àlvaro: el cinquè «Què t'emportes»,
   que fet en equip el mapa alinea l'equip i el fa pensar en sistema.
   I a 75 KB el 04/11/2026, a petició de l'Àlvaro: les vistes del cervell amb
   el seu enllaç i l'esquema del sistema sencer (navegador, domini, Netlify,
   GitHub, Google i els connectors), que porta a /conecta/. */
const SOSTRES = [
  /* 95 → 101 (29/11/2026): la consultoria ara obre amb la promesa i hi entra el
     diagnòstic del cas fet pel motor comú (salut, deu regles, dotze àrees),
     les cinc capes, el castell de castell-colla.js i les tres portes. Baixarà
     quan el vocabulari del castell i les construccions marxin a la seva pàgina. */
  ['SOS/vna.html', 101, 'la promesa, el cas, el diagnòstic, les tres vistes, com es fa, les tres portes, i el mètode per dins (el llenç, les lectures, les construccions i el mapa de la casa)'],
  ['index.html', 75, 'la portada ven el mapa de valor, el que t\'emportes (també l\'equip alineat), el teu camí, la intel·ligència amb l\'esquema del sistema i el que ja automatitzem, i porta a les altres tres pàgines'],
  ['cataleg.html', 48, 'vint-i-un paquets i el mapa de cost'],
  ['qui-som.html', 32, 'el perfil, la trajectòria, els clients i les objeccions'],
  ['premsa.html', 15, 'nou aparicions amb font, la barra, l\'embut i el logo'],
  ['avis-legal.html', 20, 'el titular, les condicions i la privacitat completa (RGPD art. 13) en dues llengües, la barra i el peu']
];
SOSTRES.forEach(([rel, max, que]) => {
  const f = join(__dirname, '..', '..', rel);
  if (!existsSync(f)) return bad(`no existeix ${rel}`);
  const v = Math.round(gzipSync(readFileSync(f)).length / 1024);
  if (v <= max) ok(`${rel} · ${v} KB gzip · ${Math.round(v / max * 100)} % del seu sostre (${max} KB)`);
  else bad(`${rel} · ${v} KB gzip · PASSA el sostre de ${max} KB — ${que}`);
});

// ── 2 · Cap context sense guia ───────────────────────────────────────────
/* La veda ho diu: «Un context sense entrada a CONTEXT_GUIDES és un context que
   la persona haurà d'endevinar». Es va incomplir en afegir la conversa, i com
   que no ho comprovava ningú, no ho va veure ningú. */
const tabIds = [...new Set([...src.matchAll(/tdefs\.push\(([^;]*?)\);/g)]
  .flatMap(m => [...m[1].matchAll(/\['([a-z_]+)'\s*,/g)].map(x => x[1])))];
const guides = [...new Set([...(src.match(/^const CONTEXT_GUIDES=\{[\s\S]*?\n\};/m) || [''])[0]
  .matchAll(/^\s{2}([a-z_]+):\{ic:/gm)].map(m => m[1]))];
const missing = tabIds.filter(t => !guides.includes(t));
if (!missing.length) ok(`${tabIds.length} pestanyes, totes amb guia contextual`);
else bad(`pestanyes sense guia a CONTEXT_GUIDES: ${missing.join(', ')} — qui hi entri ho haurà d'endevinar`);

// ── 3 · El hook de test no pot tenir duplicats ───────────────────────────
/* 700 exports amb 39 repetits vol dir que ningú mira aquesta llista. Un
   duplicat és inofensiu per a JS i és el senyal que la llista ha deixat de ser
   una decisió i s'hi va afegint el que calgui. */
const hook = (src.match(/window\.__SOS=\{([\s\S]*?)\};/) || [])[1] || '';
const names = hook.split(',').map(x => x.split(':')[0].trim()).filter(Boolean);
const seen = new Set(), dups = new Set();
names.forEach(n => { if (seen.has(n)) dups.add(n); seen.add(n); });
if (!dups.size) ok(`hook de test amb ${names.length} exports, cap duplicat`);
else bad(`${dups.size} exports duplicats al hook: ${[...dups].slice(0, 8).join(', ')}${dups.size > 8 ? '…' : ''}`);

// ── 3b · Cap taula llegida com si fos una llista ─────────────────────────
/* `(ARCHETYPES||[]).find(...)` sobre un objecte indexat per clau va tombar el
   taulell sencer de qui hagués declarat arquetips. El `||[]` semblava una
   precaució i era el contrari: amagava que allò mai havia estat un array.
   Això no és una asserció de comportament sinó una lectura del codi, i per això
   va aquí i no als tests: cap constant declarada com a objecte pot rebre un
   mètode d'array. Veda 106. */
const ARRAY_M = 'find|filter|forEach|map|slice|some|every|reduce|sort|join|indexOf|push|concat|flatMap';
const objConsts = [...src.matchAll(/^const\s+([A-Za-z_$][\w$]*)\s*=\s*\{/gm)].map(m => m[1]);
const abusos = objConsts.flatMap(n => {
  const re = new RegExp('\\b' + n + '\\s*(?:\\|\\|\\s*\\[\\]\\s*\\))?\\s*\\.(?:' + ARRAY_M + ')\\s*\\(', 'g');
  return [...src.matchAll(re)].map(m => n + ' · línia ' + src.slice(0, m.index).split('\n').length);
});
if (!objConsts.length) bad('no s\'ha trobat cap constant objecte: aquesta guarda no pot llegir res');
else if (!abusos.length) ok(`${objConsts.length} taules declarades, cap llegida com a llista`);
else bad(`taules llegides com si fossin llistes: ${abusos.join(' · ')} — el «||[]» no protegeix, amaga el tipus`);

// ── 4 · Superfícies de nivell superior ───────────────────────────────────
/* Es llegeix la LLISTA DECLARADA, no el patró `state.homeView==='x'` pel codi.
   Comptar llegint els `if` lligava aquesta guarda a com estigués escrit el
   `switch`: primer va comptar «tauler» dues vegades (se sumava 1 a cegues), i
   després va perdre de vista «mapa» el dia que en va sortir una variable local.
   Les dues vegades la guarda deia una xifra que no era la de l'app —i la segona
   comptava de menys, que és la pitjor de les dues: deixa de protegir sense
   dir-ho. Una llista declarada no es pot llegir malament. */
const decl = src.match(/const HOME_VIEWS=\[([^\]]*)\]/);
if (!decl) {
  /* Sense la llista no es diu «0 portades»: es diu que no s'ha pogut comptar.
     Una guarda que no troba el que mesura ha de cridar, no aprovar. */
  bad('no es troba HOME_VIEWS: aquesta guarda no pot comptar les portades');
} else {
  const totes = [...new Set(decl[1].split(',').map(x => x.replace(/['"\s]/g, '')).filter(Boolean))];
  const nHome = totes.length;
  if (nHome <= MAX_HOME_VIEWS) ok(`${nHome} portades (sostre ${MAX_HOME_VIEWS}): ${totes.join(', ')}`);
  else bad(`${nHome} portades competint entre elles, sostre ${MAX_HOME_VIEWS}. Cinc portades és cap portada.`);
}

const routes = ((src.match(/^const MODAL_ROUTES=\{[\s\S]*?\n\};/m) || [''])[0].match(/:\{open:/g) || []).length;
if (routes <= MAX_MODAL_ROUTES) ok(`${routes} rutes modals (sostre ${MAX_MODAL_ROUTES})`);
else bad(`${routes} rutes modals, sostre ${MAX_MODAL_ROUTES}`);

const menu = (src.match(/class="tb-mi"/g) || []).length;
if (menu <= MAX_MENU_ITEMS) ok(`${menu} entrades al menú (sostre ${MAX_MENU_ITEMS})`);
else bad(`${menu} entrades al menú, sostre ${MAX_MENU_ITEMS}`);

/* El llançador havia arribat a 32 accions en una llista plana i ningú ho havia
   comptat mai. És la superfície on més fàcil és afegir sense pensar-hi.

   La llista va sortir de dins de `openLauncher()` el dia que la portada la va
   haver de llegir també: tenir-ne dues seria tenir-ne dues que divergeixen. El
   sostre segueix comptant el mateix, només que ara sobre `ACCIONS`. */
const launcher = (src.match(/^const ACCIONS=\[[\s\S]*?\n\];/m) || [''])[0];
const nLaunch = (launcher.match(/\{g:'[a-z]+',ic:/g) || []).length;
const nUngrouped = (launcher.match(/\{ic:'/g) || []).length;
if (nLaunch && nLaunch <= MAX_LAUNCHER) ok(`${nLaunch} accions al llançador (sostre ${MAX_LAUNCHER})`);
else if (nLaunch) bad(`${nLaunch} accions al llançador, sostre ${MAX_LAUNCHER}`);
else bad('no s\'han pogut comptar les accions del llançador');
if (!nUngrouped) ok('totes tenen grup');
else bad(`${nUngrouped} accions del llançador sense grup: en una llista llarga, sense grups no es troba res`);
const groups = new Set([...launcher.matchAll(/\{g:'([a-z]+)'/g)].map(m => m[1]));
if (groups.size >= MIN_LAUNCHER_GROUPS) ok(`${groups.size} grups al llançador`);
else bad(`només ${groups.size} grups per a ${nLaunch} accions (mínim ${MIN_LAUNCHER_GROUPS})`);

// ── 6 · Informatiu: el que creix i encara no té sostre ───────────────────
const modals = (src.match(/^(async )?function open[A-Z]/gm) || []).length;
const lines = src.split('\n').length;
console.log(`  · ${lines.toLocaleString('ca')} línies · ${modals} modals · sense sostre declarat, de moment`);

console.log(fails
  ? `\n❌ ${fails} sostre${fails > 1 ? 's' : ''} passat${fails > 1 ? 's' : ''}. Aprima, o puja el número al fitxer i digues per què.`
  : '\n✅ Dins de tots els sostres.');
process.exit(fails ? 1 : 0);
