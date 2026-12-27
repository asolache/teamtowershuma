#!/usr/bin/env node
/* L'arquitectura de menús · declarada un cop, escrita a totes les pàgines
 * ─────────────────────────────────────────────────────────────────────────
 * Sis pàgines del SOS tenien sis menús diferents. `comando.html` en portava
 * nou enllaços, `compra.html` sis, `vna.html` cinc, `crm.html` tres — i cap
 * dels sis coincidia amb cap altre. No hi havia arquitectura: hi havia sis
 * decisions preses en sis moments, cadascuna raonable per si sola.
 *
 * Això no peta mai, i és exactament el problema. Ningú pot **aprendre** on són
 * les coses si es mouen a cada pantalla: cada pàgina torna a ser la primera, i
 * el que a una app comercial és memòria muscular, aquí és tornar a llegir.
 *
 * La sortida és la de sempre en aquest repositori: **es declara un cop i es
 * genera.** L'arquitectura viu aquí a sota, el generador l'escriu a totes les
 * pàgines entre marques, i `--check` peta al CI si alguna se n'ha desviat.
 *
 * Dues decisions d'implementació que no són òbvies:
 *
 * · **Sense JavaScript.** Els desplegables són `<details>`/`<summary>`, que ja
 *   és un component de disclosure accessible i amb teclat. Injectar un script
 *   a catorze fitxers autocontinguts seria catorze còpies d'una cosa que el
 *   navegador ja fa —i el dia que calgués tocar-la, catorze llocs.
 * · **Les excepcions es declaren.** `index.html` té la seva pròpia barra
 *   d'aplicació i `joc.html` és una pantalla de joc a pantalla completa: posar
 *   -los-hi el menú seria pitjor. Però una excepció no dita és un descuit, i
 *   per això surten a `EXCEPCIONS` amb el motiu escrit.
 *
 * Ús:  node SOS/tools/build-nav.js [--check]
 */
const { readFileSync, writeFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');

const ARREL = join(__dirname, '..', '..');
const SOS = join(ARREL, 'SOS');
const CHECK = process.argv.includes('--check');

/* ══ L'ARQUITECTURA ══════════════════════════════════════════════════════
   Quatre grups i una acció. Quatre i no set: un menú amb set grups es torna a
   llegir cada vegada, que és el que això ve a arreglar. L'ordre no és
   alfabètic — és el camí que fa la gent: primer saber on ets, després les
   eines, després aprendre'n, i al final la xarxa. */
/* ══ L'ARQUITECTURA ══════════════════════════════════════════════════════
   Quatre grups i una acció. Quatre i no set: un menú amb set grups es torna a
   llegir cada vegada, que és el que això ve a arreglar. L'ordre no és
   alfabètic — és el camí que fa la gent: primer saber on ets, després les
   eines, després aprendre'n, i al final la xarxa.

   ── I EN DUES LLENGÜES (02/10/2026) ──────────────────────────────────────
   El menú es declarava **només en català** i s'escrivia a vint-i-quatre
   pàgines i al desplegable de la portada. La portada té dos diccionaris amb
   paritat vigilada, i aquest bloc hi anava **a dins**: qui triava castellà
   llegia el hero en castellà i el menú sencer en català, i no petava res.

   Cada etiqueta porta ara les dues, i és el mateix patró que `build-oferta.js`:
   el marcatge duu `data-i18n` i el generador escriu les claus **als dos
   diccionaris** de la portada. A les pàgines del SOS, que són monolingües, s'hi
   escriu el català i prou.

   El format de cada enllaç és `[fitxer, títol, descripció]`, on el títol i la
   descripció són `{ca, es}` o una cadena quan no hi ha res a traduir (un nom
   propi com «Molekulandia» o «Blog»). */
const T = (ca, es) => ({ ca, es });
/* ══ LES CINC PORTES (04/10/2026) ═══════════════════════════════════════════
   Els cinc grups d'abans —Comença · Eines · Aprèn · La casa · Xarxa— estaven
   ordenats **pel que era cada cosa per a nosaltres**, i el resultat era que
   `eines` portava Molekulandia i el joc, `apren` portava la Fàbrica de
   Superherois i `xarxa` portava el Comando. Des de `/vna`, la MATRIU i
   Molekulandia eren al mateix calaix: **dos negocis barrejats en un
   desplegable**, i qui buscava l'un s'havia de llegir l'altre.

   Ara s'ordenen per **la pregunta que es fa qui arriba**: què compro · amb
   quina eina · com s'aprèn · i l'altre món · qui ho signa.

   ── LES RUTES, PER ENLLAÇ I NO PER GRUP ──────────────────────────────────
   Hi havia un `arrel: true` **al grup**, perquè tots els seus destins vivien
   a la raíz. Amb les portes noves un mateix grup porta `/SOS/vna.html` i
   `/cataleg.html`, i la bandera al grup ja no pot dir la veritat: la decideix
   `ARREL_PAGS`, enllaç per enllaç. I un destí que comença per `https://` és de
   l'altra casa.

   ── I LA FRONTERA AMB molekulon.org ──────────────────────────────────────
   Els sis primers destins de la porta de Molekulon **són d'allà**, i la resta
   són d'aquí. No és una tria d'estil: l'altra casa té el seu `_redirects`
   enviant `/molekulandia`, `/estat-liquid`, `/escola` i `/joc` **cap aquí**, i
   les seves sis pàgines ens enllacen 45 vegades. Un 301 d'anada per a
   qualsevol d'aquelles quatre faria **un bucle**, amb dos fitxers correctes
   cada un al seu repositori i el navegador donant voltes. La frontera, amb la
   revisió llegida, és a `knowledge/negoci/frontera-molekulon.md`. */
const MOLEKULON = 'https://molekulon.org';
/* ══ DUES BARRES I NO UNA (10/10/2026) ══════════════════════════════════════
   La barra única portava cinc portes i quaranta destins a totes les pàgines:
   la portada que ven el mapa de valor oferia el Banc de Temps, l'Habitatge i
   els catorze herois de Molekulon al mateix nivell que el servei. Àlvaro ho va
   dir així: «que todo lo de SOS quede dentro de SOS y sus menús, para
   simplificar la experiencia y facilitar el plan estratègic».

   Ara n'hi ha **dues, declarades aquí i generades del mateix codi**:

   · `LLOC` · la cara pública. Parla de **tres coses que es compren** —el
     mapa de valor (diagnòstic, mapa i millora), la web i el SOS com a
     formació acció— més qui som. L'acció és el diagnòstic.
   · `SOS_GRUPS` · a dins de `/SOS/`. Les eines, com s'aprèn i l'altre món.
     L'acció és obrir el SOS, i la marca porta a la portada del SOS.

   Quina barra porta cada pàgina ho decideix `PAGINES_LLOC`: les pàgines que
   **venen** una de les tres ofertes porten la del lloc encara que el fitxer
   visqui a `SOS/`. La formació i els fluxos amb IA surten a les dues barres a
   posta: són el pont entre la tercera oferta i el SOS. */
const L = {
  diagnostic: ['diagnostic.html', T('Diagnòstic', 'Diagnóstico'),
    T('On ets i què et falta, en 3 minuts', 'Dónde estás y qué te falta, en 3 minutos')],
  vna: ['vna.html', T('Què és', 'Qué es'),
    T('Què és un mapa de valor, sobre un cas', 'Qué es un mapa de valor, sobre un caso')],
  editor: ['/cliente/#alrededor', T('Fer-ne un', 'Hacer uno'),
    T('Dibuixa qui t\'envolta i què us doneu, gratis', 'Dibuja quién te rodea y qué os dais, gratis')],
  cataleg: ['cataleg.html', T('Què contractes', 'Qué contratas'),
    T('Paquets per fluxos: hores i IA', 'Paquetes por flujos: horas e IA')],
  preus: ['pressupost.html', T('Preus i contractació', 'Precios y contratación'),
    T('De l\'esborrany al negoci operatiu, i la resta a mida', 'Del borrador al negocio operativo, y el resto a medida')],
  mapaWeb: ['/mapa-web/', T('Mapa i web en una hora', 'Mapa y web en una hora'),
    T('El mapa del teu negoci i la web, en una sessió', 'El mapa de tu negocio y la web, en una sesión')],
  conecta: ['/conecta/', T('Serveis connectables', 'Servicios conectables'),
    T('La teva web amb la teva IA, el CRM i els cobraments', 'Tu web con tu IA, el CRM y los cobros')],
  formacio: ['formacio.html', T('Formació acció', 'Formación acción'),
    T('Els mòduls, de N0 a N3, i el certificat és teu', 'Los módulos, de N0 a N3, y el certificado es tuyo')],
  ia: ['ia.html', T('Fluxos amb IA', 'Flujos con IA'),
    T('Automatitzar el tangible, valorar l\'intangible', 'Automatizar lo tangible, valorar lo intangible')],
  blog: ['blog.html', 'Blog',
    T('Cada capacitat, explicada', 'Cada capacidad, explicada')],
  app: ['/SOS/', T('Entra al SOS', 'Entra al SOS'),
    T('El sistema que manté viu el mapa, sense compte', 'El sistema que mantiene vivo el mapa, sin cuenta')]
};
const LLOC = [
  /* 29/11/2026 · Álvaro: els titulars dels desplegables diuen el servei:
     Consultoria, Desenvolupament web i Formació. Els enllaços no canvien. */
  /* ══ 1 · DIAGNÒSTIC, MAPA I MILLORA ══════════════════════════════════
     El producte. L'ordre és el camí de client: saber on ets, entendre el
     mètode, fer-ne un, i després què es compra i a quin preu. */
  { id: 'valor', lbl: T('Consultoria', 'Consultoría'), ic: '🗺',
    links: [L.vna, L.editor, L.cataleg, L.preus] },
  /* ══ 2 · LA WEB ═══════════════════════════════════════════════════════
     El servei de desenvolupament web: la web surt del mapa. Les dues pàgines
     són esborranys `noindex`, però des del menú s'hi ha de poder arribar. */
  { id: 'web', lbl: T('Desenvolupament web', 'Desarrollo web'), ic: '🌐',
    links: [L.mapaWeb, L.conecta] },
  /* ══ 3 · EL SOS COM A FORMACIÓ ACCIÓ ══════════════════════════════════
     No les eines una per una: la porta del SOS, la formació i els fluxos. Qui
     hi entra troba a dins la barra del SOS amb la resta. */
  { id: 'formacio', lbl: T('Formació', 'Formación'), ic: '🎓',
    links: [L.app, L.formacio, L.ia] },
  /* ══ 4 · QUI HO SIGNA ═════════════════════════════════════════════════ */
  { id: 'casa', lbl: T('Qui som', 'Quiénes somos'), ic: '🏛', links: [
    ['qui-som.html', T('Qui som', 'Quiénes somos'),
      T('Vint anys, els clients i d\'on ve el mètode', 'Veinte años, los clientes y de dónde viene el método')],
    ['premsa.html', T('Premsa', 'Prensa'),
      T('El que se n\'ha dit a fora', 'Lo que se ha dicho fuera')],
    L.blog
  ] }
];
const SOS_GRUPS = [
  /* ══ 1 · AMB QUINA EINA ═══════════════════════════════════════════════
     L'aplicació i les seves dinàmiques. `online.html` —el directori— és aquí
     perquè **és la dinàmica `cens_entitats` de la taula `EINES`**. */
  { id: 'sos', lbl: T('Les eines', 'Las herramientas'), ic: '🖥', links: [
    /* 21/11/2026 · Álvaro: primer la visió, després les eines. */
    ['visio.html', T('La visió', 'La visión'),
      T('Què hi guanya la ciutadania, l\'empresa i l\'administració', 'Qué gana la ciudadanía, la empresa y la administración')],
    ['intro.html', T('De què va', 'De qué va'),
      T('El SOS en setze plans', 'El SOS en dieciséis planos')],
    /* L'editor del mapa per a qui ja coneix el mètode. A la barra del lloc,
       «Fer-ne un» porta a l'editor de `/cliente/#alrededor` (02/11/2026,
       l'Àlvaro: «fer un mapa ha de portar a fer un mapa»); a dins del SOS,
       aquest. */
    ['vna-suport.html', T('L\'editor del mapa', 'El editor del mapa'),
      T('Rols, lliuraments, real i ideal: la vista avançada', 'Roles, entregables, real e ideal: la vista avanzada')],
    ['matriu.html', T('La MATRIU', 'La MATRIU'),
      T('La incubadora: etapes, portes i propietat', 'La incubadora: etapas, puertas y propiedad')],
    ['banc-temps.html', T('El Banc de Temps', 'El Banco de Tiempo'),
      T('Una hora val una hora, i el saldo que ho diu', 'Una hora vale una hora, y el saldo que lo dice')],
    ['biblioteca.html', T('La Biblioteca de les Coses', 'La Biblioteca de las Cosas'),
      T('Donar o deixar, i què val cada préstec', 'Dar o dejar, y qué vale cada préstamo')],
    ['compra.html', T('La Compra', 'La Compra'),
      T('Grup de consum i compra col·lectiva', 'Grupo de consumo y compra colectiva')],
    ['energia.html', T('L\'Energia', 'La Energía'),
      T('Comunitat energètica i autoconsum compartit', 'Comunidad energética y autoconsumo compartido')],
    ['aigua.html', T('L\'Aigua', 'El Agua'),
      T('El consum de cada llar, l\'estalvi mesurat i la planta solar', 'El consumo de cada hogar, el ahorro medido y la planta solar')],
    ['habitatge.html', T('L\'Habitatge', 'La Vivienda'),
      T('Cessió d\'ús: quota, entrada i sortida', 'Cesión de uso: cuota, entrada y salida')],
    ['online.html', T('El directori', 'El directorio'),
      T('Qui hi ha al territori, què ofereix i què busca', 'Quién hay en el territorio, qué ofrece y qué busca')]
  ] },
  /* ══ 2 · COM S'APRÈN ═════════════════════════════════════════════════ */
  { id: 'apren', lbl: T('Aprèn', 'Aprende'), ic: '📚', links: [
    L.formacio,
    /* 21/11/2026 · Álvaro: com es certifica posant el model en marxa a la
       comunitat, amb la IA del SOS de tutora i la xarxa descentralitzada. */
    ['certificacio.html', T('La certificació', 'La certificación'),
      T('22 pràctiques a la comunitat, amb la IA de tutora', '22 prácticas en la comunidad, con la IA de tutora')],
    L.ia,
    ['vedes.html', T('Aprenentatges', 'Aprendizajes'),
      T('Regles apreses, amb el motiu', 'Reglas aprendidas, con su motivo')],
    ['cervell.html', T('Crea el teu cervell', 'Crea tu cerebro'),
      T('Cinc vistes, per a les IA i el LMS', 'Cinco vistas, para las IA y el LMS')],
    ['la-font.html', T('La font i la colla', 'La fuente y la colla'),
      T('Totes les vistes en una pel·lícula', 'Todas las vistas en una película')],
    ['colla.html', T('La colla en la pinya', 'La colla en la pinya'),
      T('Un tauler per factor del test, amb els forats', 'Un tablero por factor del test, con los huecos')],
    L.blog
  ] },
  /* ══ 3 · I L'ALTRE MÓN ════════════════════════════════════════════════
     Una sola porta per a tot el Comando, i cada destí **a la casa on és
     canònic**. Els sis primers són de molekulon.org —hi tenen els mitjans i
     la història— i els cinc darrers d'aquí, perquè és on l'altra casa els
     envia. `comando.html` **no hi és**: la seva adreça fa 301 cap allà, i és
     l'únic 301 d'anada que no fa bucle —comprovat contra el seu `_redirects`. */
  { id: 'mon', lbl: 'Participació', ic: '🤝', links: [
    [MOLEKULON + '/', T('La campanya', 'La campaña'),
      T('La pel·lícula que farem 150.000', 'La película que haremos 150.000')],
    [MOLEKULON + '/historia', T('La història', 'La historia'),
      T('Els dos còmics i l\'acte III', 'Los dos cómics y el acto III')],
    [MOLEKULON + '/personatges', T('Els 14 personatges', 'Los 14 personajes'),
      T('Poder, superarma i què vol dir en un equip', 'Poder, superarma y qué significa en un equipo')],
    [MOLEKULON + '/peli', T('La pel·lícula', 'La película'),
      T('El guió de 15 plans, i què falta filmar', 'El guion de 15 planos, y qué falta filmar')],
    [MOLEKULON + '/musica', T('La banda', 'La banda'),
      T('Onze videoclips i els directes', 'Once videoclips y los directos')],
    [MOLEKULON + '/comic', T('El còmic', 'El cómic'),
      T('Els números publicats i on es compren', 'Los números publicados y dónde se compran')],
    ['molekulandia.html', 'Molekulandia',
      T('El poble sencer i les nou professions', 'El pueblo entero y las nueve profesiones')],
    ['molekulon.html', T('Un estat líquid', 'Un estado líquido'),
      T('Set federacions, i 19 nodes contra 47', 'Siete federaciones, y 19 nodos contra 47')],
    ['escola.html', T('Escola de participació', 'Escuela de participación'),
      T('Alumnat de 6 a 13 anys, sense dades personals', 'Alumnado de 6 a 13 años, sin datos personales')],
    ['joc.html', T('El joc', 'El juego'),
      T('La plaça, a ritme', 'La plaza, a ritmo')],
    ['uneix-te.html', T('Uneix-t\'hi', 'Únete'),
      T('El que ja fas al barri, comptat', 'Lo que ya haces en el barrio, contado')]
  ] }
];
/* Totes dues, per a qui necessita el mapa sencer de pàgines (la porta del SOS,
   les guardes d'orfes i de destins morts). */
const GRUPS = SOS_GRUPS.concat(LLOC);
/* Llegir una etiqueta en una llengua. Una cadena simple val per a totes dues:
   és el cas dels noms propis, que no es tradueixen. */
const txt = (v, l) => (typeof v === 'string' ? v : v[l]);

/* ══ LA MARCA I L'ACCIÓ ══════════════════════════════════════════════════
   Absolutes a posta. Fins avui la barra del SOS deia `../index.html` i el
   desplegable de la portada `/SOS/x.html`: **dos modes de ruta** per a la
   mateixa llista, i per això eren dos blocs de codi. Amb rutes absolutes el
   mateix marcatge val a l'arrel i a `/SOS/`, i la barra pot ser una.

   ── L'acció és el diagnòstic (09/10/2026) ──────────────────────────────────
   Deia «Obre el SOS». La guia de marca (§9) posa el diagnòstic com a crida
   principal perquè és l'única que torna alguna cosa sense demanar res, i és
   el primer pas del camí de client a `/sos/`, a la portada i a l'embut
   (`build-embut.js`). L'aplicació no es perd: és al grup «El SOS» del menú. */
/* ── L'acció és crear el mapa (22/10/2026) ──────────────────────────────────
   Àlvaro: «la primera acció, fer el teu mapa de valor». És el pas 1 del camí
   de client (`camiClient`), torna valor abans de demanar res i és la mateixa
   crida principal de la portada. El diagnòstic segueix al grup «Mapa de valor».
   19/11/2026 · Àlvaro («Ok»): el botó porta al diagnòstic d'un minut
   (SOS/lib/flux-minut.js), que dibuixa el mapa amb un toc i el passa a
   /cliente/ ja fet. «Fer-ne un» del menú segueix anant a l'editor. */
const CTA = ['/SOS/diagnostic.html', T('Crea el teu mapa', 'Crea tu mapa')];
const MARCA = ['/', 'Team', 'Towers', 'Humà'];
/* ── A dins del SOS ──────────────────────────────────────────────────────────
   L'acció és obrir-lo i la marca porta a la seva portada, que és l'embut de
   client amb les tres entrades. La tornada a la casa és un enllaç discret al
   costat de la marca: qui és a dins no ha de perdre el camí de sortida. */
const SOS_CTA = ['/SOS/', T('Obre el SOS', 'Abre el SOS')];
/* ── Una sola entrada (Àlvaro, 24/10/2026, veda 181) ─────────────────────────
   Totes les webs porten el mateix accés, i aquí no es fa cap inici de sessió:
   és un enllaç. Fins al 24/11/2026 era /acceso (el portal del pas 2, que
   `_redirects` porta a acceso.teamtowershuma.com). */
/* L'Àlvaro, 24/11/2026: «Entra» porta a l'espai de client, a «Tu cuenta», que és
   on entra qui fa el seu mapa. El portal del pas 2 (/acceso) conserva la seva
   adreça directa. */
const ENTRA = ['/cliente/#cuenta', T('Entra', 'Entra')];
const SOS_MARCA = ['/SOS/', 'El ', 'SOS', ''];

/* Les pàgines de `SOS/` que **venen** una de les tres ofertes, i que per tant
   porten la barra del lloc. La resta de `PAGINES` porta la del SOS. */
const PAGINES_LLOC = ['blog.html', 'diagnostic.html', 'diagnostic-org.html', 'diagnostic-territori.html',
  'pressupost.html', 'vna.html', 'vna-suport.html'];

/* Les pàgines que porten el menú. La llista és explícita a posta: afegir una
   pàgina al SOS ha de ser una decisió que inclogui dir on va al menú. */
const PAGINES = ['aigua.html', 'banc-temps.html', 'biblioteca.html', 'blog.html', 'certificacio.html', 'compra.html', 'crm.html', 'diagnostic.html',
  'diagnostic-org.html', 'diagnostic-territori.html',
  'energia.html', 'escola.html', 'formacio.html', 'habitatge.html', 'ia.html', 'intro.html',
  'matriu.html', 'molekulandia.html', 'molekulon.html', 'online.html', 'pressupost.html',
  'uneix-te.html', 'vedes.html', 'visio.html', 'cervell.html', 'la-font.html', 'colla.html', 'vna.html', 'vna-suport.html'];

/* I les que no, amb el motiu. Una excepció sense motiu escrit és un descuit
   que d'aquí a sis mesos ningú sabrà si era volgut. */
const EXCEPCIONS = {
  /* ⚠ `comando.html` **ja no se serveix**: les tres seves adreces fan 301 cap a
     molekulon.org (04/10/2026). Però el fitxer no és brossa i no es pot
     esborrar: `build-comando.js` el llegeix per comprovar que cada pla del
     guió cita de debò la història publicada —és l'única font d'aquell relat— i
     del mateix generador surt `molekulon-data.json`, que l'altre repositori
     baixa cada dilluns.

     O sigui que ha deixat de ser **una pàgina** i ha passat a ser **una font**.
     Posar-li la barra seria mantenir un menú a una pantalla que ningú pot
     obrir, i el dia que algú el mirés es creuria que és una pàgina viva. */
  'comando.html': 'Ja no se serveix: les seves adreces fan 301 cap a molekulon.org. El fitxer es queda perquè `build-comando.js` l\'hi llegeix l\'ancoratge al canon i n\'exporta `molekulon-data.json`. És una font, no una pàgina.',
  'joc.html': 'És una pantalla de joc completa; un menú a sobre en trencaria el ritme.'
};

/* I les que porten el menú però **no surten a cap grup**, que és una altra
   cosa. Una pàgina publicada i no enllaçada des d'enlloc és un dels errors que
   la guia de marca documenta, així que si n'hi ha una ha de ser a posta i amb
   el motiu escrit. */
const FORA_DEL_MENU = {
  /* ⚠ `comando.html` surt del menú el 04/10/2026 i la seva adreça fa **301 cap
     a `molekulon.org/`**. La tesi dels 150.000, els sis eixos, els catorze
     herois i els onze vídeos són, a l'altra casa, la portada més
     `/personatges` més `/musica`: *dues pàgines sobre el mateix no en diuen
     cap*, i la que té els mitjans és la seva.

     **El fitxer es queda per ara**, i això és una veritat a mitges escrita a
     posta: `build-comando.js` l'escriu, `check-comando.js` el vigila i
     `SOS/molekulon-data.json` —que l'altre repositori llegeix— surt del mateix
     generador. Treure la pàgina sense treure-la d'allà deixaria l'altra casa
     sense dades. Va al backlog com el que és: una feina amb nom, no un oblit. */
  'comando.html': 'L\'adreça fa 301 cap a molekulon.org/, que és on la pàgina és canònica. El fitxer es queda fins que `build-comando.js` deixi d\'escriure\'l sense deixar d\'exportar `molekulon-data.json`.',
  'crm.html': 'És el CRM privat: hi ha contactes i converses de gent real, i no és una pàgina per passejar-hi. Qui l\'ha de fer servir hi va per l\'adreça.',
  /* Les dues branques del diagnòstic no són pàgines soltes: hi arriba tothom
     per `diagnostic.html`, que és la que pregunta quina et toca. Posar-les al
     menú obligaria a triar abans de llegir què les distingeix —i qui triés
     malament acabaria dient el nombre d'habitants del seu municipi per
     demanar un taller d'equip. */
  /* Surt del menú el 02/11/2026 (l'Àlvaro: «simplificar»): la barra del lloc
     té una sola acció, fer el mapa a `/cliente/`. El diagnòstic és una de les
     tres portes de la portada del SOS, i `/cliente/` hi enllaça per a qui no
     sap per on començar. */
  'diagnostic.html': 'És una de les tres portes de la portada del SOS, i `/cliente/` hi enllaça per a qui no sap per on començar. La barra del lloc té una sola acció: fer el mapa.',
  'diagnostic-org.html': 'Branca del diagnòstic. S\'hi entra per la tria de `diagnostic.html`, que és qui explica quina et toca.',
  'diagnostic-territori.html': 'Branca del diagnòstic. S\'hi entra per la tria de `diagnostic.html`, que és qui explica quina et toca.'
};

/* ══ L'ARREL, I EL QUE NO SURT AL MENÚ ═══════════════════════════════════
   A l'arrel del lloc hi ha vint-i-cinc fitxers HTML publicats i, fins avui,
   **vint-i-quatre no s'enllaçaven des de cap lloc**: ni des de la portada, ni
   des del README, ni des del menú. S'hi arribava sabent-ne l'adreça.

   Això no petava perquè no hi havia cap registre que ho comptés: el SOS tenia
   `FORA_DEL_MENU` des del dia que es va fer el menú, i l'arrel no en tenia cap.
   Ara en té, i la regla és la mateixa: **una pàgina publicada i no enllaçada ha
   de ser una decisió amb el motiu escrit, no un oblit.**

   ⚠ La majoria d'aquestes pàgines són **una generació anterior del lloc**
   —consultoria de RRHH, «Sistema Integral», tokenomics— i estan publicades,
   indexables i signades «TeamTowers Humà» parlant de món corporatiu, que és
   justament el que la guia de marca separa. Decidir què se'n fa (actualitzar-les,
   posar-los `noindex` o retirar-les) **no és una decisió de codi** i per això
   aquí només queda anotat, amb el motiu de cada una. */
const FORA_DEL_MENU_ARREL = {
  'index.html': 'És la portada: té la seva pròpia barra i el desplegable sencer.',
  'avis-legal.html': 'L\'avís legal i la privacitat: s\'enllaça des del peu de totes les pàgines, que és on es busca, i no des de la barra.',
  'home-nova.html': 'Esborrany de redisseny de portada, amb `noindex`. El genera `build-vitrina.js`.',
  'seguiment.html': 'El seguiment privat d\'una proposta, amb `noindex`: s\'hi arriba només per l\'enllaç amb clau que rep el client per correu (/seguiment/<id>/<clau>).',
  /* ── Eines internes ─────────────────────────────────────────────────── */
  'finances.html': 'Eina interna de comptes. No és una pàgina per passejar-hi.',
  'ia.html': 'Prova d\'assistent. La pàgina pública dels fluxos amb IA és `/SOS/ia.html`.'
};

/* ⚠ **La generació anterior se n'ha anat (01/10/2026).** Aquí hi havia catorze
   motius escrits per a catorze pàgines publicades i indexables —consultoria de
   RRHH, «Sistema Integral», tokenomics, dues apps de VNA— que no s'enllaçaven
   des de cap lloc i deien una altra cosa sobre el mateix que diu la portada.

   Un registre d'orfes no és una solució: és una llista d'un problema, i
   escriure-hi el motiu només el feia visible. Les pàgines s'han retirat i cada
   adreça té la seva redirecció 301 a `_redirects`, cap a **on viu ara allò** i
   no a la portada per defecte. L'historial de git les guarda senceres.

   El registre es queda, i és el que impedeix que això torni a passar. */


/* ══ QUINA EINA SERVEIX QUINA DINÀMICA ═══════════════════════════════════
   Set de les dotze dinàmiques del catàleg tenen una pàgina que fa la seva
   feina, i dues es fan dins de l'aplicació mateixa. Fins ara això només ho
   sabia Molekulandia, per pintar la porta de cada edifici; ara ho necessita
   també l'app —des d'un projecte de comunitat energètica s'ha de poder obrir
   L'Energia— i per això es declara aquí, on ja viu el mapa de pàgines.

   Dues còpies d'aquesta taula divergirien el dia que una dinàmica estrenés
   eina, i no petaria res: senzillament, un dels dos llocs no l'oferiria. */
const EINES = {
  banc_temps: ['banc-temps.html', 'El Banc de Temps'],
  biblioteca_coses: ['biblioteca.html', 'La Biblioteca de les Coses'],
  suport_mutu: ['index.html', 'A dins de l\'app'],
  matriu: ['matriu.html', 'La MATRIU'],
  mapeig_vna: ['vna.html', 'Mapa de valor'],
  comunitat_energetica: ['energia.html', 'L\'Energia'],
  habitatge_cessio: ['habitatge.html', 'L\'Habitatge'],
  consum_agroecologic: ['compra.html', 'La Compra'],
  compra_collectiva: ['compra.html', 'La Compra'],
  cens_entitats: ['online.html', 'El directori']
};

/* ══ UNA SOLA BARRA, VINT-I-SET PÀGINES (04/10/2026) ════════════════════════
   Hi havia **tres** barres dient la mateixa cosa de tres maneres:

   · `index.html`, `cataleg.html`, `qui-som.html` · un `<nav>` **escrit a mà als
     tres fitxers** amb cinc enllaços plans, i **cap guarda**. Era la tercera
     còpia de la llista de destins, i la única que no vigilava res.
   · Les mateixes tres · `<!--TT-PAGINES-->`, el desplegable de tots els destins.
   · Les 24 de `SOS/` · `<!--SOS-NAV-->`, cinc grups i una altra acció.

   Això no peta mai i és exactament el problema, el mateix que el 30/09/2026 va
   fer unificar els sis menús del SOS: **ningú pot aprendre on són les coses si
   es mouen a cada pantalla.** Qui llegia el mapa de valor a `/SOS/vna.html` i
   tornava a la portada trobava una barra diferent, amb destins diferents, amb
   una mecànica diferent.

   Ara n'hi ha una, i guanya la de l'arrel perquè és la cara pública: porta la
   marca i el selector de llengua. Tres coses que el canvi arrossega, i cap és
   decorativa:

   · **Només tokens de la pell.** La barra d'arrel feia servir `var(--white)`,
     `var(--accent-indigo)` i `var(--bg-panel)`, que són **àlies declarats
     només a les tres pàgines d'arrel**. Escrits a una pàgina del SOS no peten:
     deixen el text sense color. Hi ha guarda.
   · **Sense JavaScript.** La barra d'arrel obria el menú de mòbil amb un
     `#navBurger` i cinquanta línies de script. Amb `<details>` natiu —que ja és
     un disclosure accessible i amb teclat— no cal, i una barra autocontinguda a
     27 fitxers no pot portar un script repetit 27 vegades.
   · **`sticky`, no `fixed`.** Una barra fixa obliga cada pàgina a compensar-la
     amb un buit a dalt (`.hero{padding:7rem …}`), i aquell número s'ha de
     recordar a cada pàgina nova. Sticky ocupa el seu lloc i no s'ha de
     compensar enlloc. */
const OBRE = '<!--TT-NAV-->', TANCA = '<!--/TT-NAV-->';
/* Les marques velles, per reconèixer-les el primer cop. Les tres barres es
   substitueixen per una, i el nom `SOS-NAV` ja no diu la veritat: no és la
   barra del SOS, és la del lloc. */
const VELLES = [['<!--SOS-NAV-->', '<!--/SOS-NAV-->'], ['<!--TT-PAGINES-->', '<!--/TT-PAGINES-->']];
/* L'aplicació (des del 15/11/2026 porta la barra del SOS a la portada i al
   botó «Menú»: vegeu «I l'aplicació», més avall),
   però sí que ha de portar **la mateixa llista de destins**. L'excepció era
   sobre la barra, no sobre el contingut: fins ara, de dins de l'app no hi havia
   manera d'arribar a cap de les eines de fora. Ni una. */
const APP = 'index.html';
const A_OBRE = '<!--SOS-EINES-->', A_TANCA = '<!--/SOS-EINES-->';
/* Les tres pàgines d'arrel. Eren una —la portada— fins que l'endreça en va fer
   tres: amb una sola declarada aquí, `cataleg.html` i `qui-som.html` haurien
   nascut sense cap manera d'anar enlloc, i la guarda hauria passat en verd
   perquè mirava la portada.

   Des del 04/10/2026 porten **la barra sencera** i no un desplegable a part:
   tenir-ne una de pròpia era dir dues vegades el mateix amb dos dissenys, i la
   seva no la vigilava ningú. */
const PORTADES = ['index.html', 'cataleg.html', 'qui-som.html', 'premsa.html', 'avis-legal.html'];

/* ══ LES CLAUS DEL DICCIONARI ════════════════════════════════════════════
   La clau surt del nom del fitxer, que és l'únic identificador que un destí ja
   té: `banc-temps.html` → `nv.t.banc-temps`. Inventar-ne un altre voldria dir
   mantenir-ne dos i que un dia no coincidissin.

   El SOS i l'arrel poden tenir un fitxer amb el mateix nom —`ia.html` existeix
   als dos llocs— i per això els de l'arrel porten prefix. Sense ell, les dues
   entrades compartirien clau i la segona guanyaria en silenci.

   I els destins de l'altra casa surten del seu camí: `https://molekulon.org/peli`
   → `fora-peli`, i l'arrel d'allà → `fora-inici`. Sense prefix, `/historia`
   xocaria amb un `historia.html` el dia que n'hi hagués un. */
const clauDe = h => {
  if (esFora(h)) {
    const c = h.replace(/^https?:\/\/[^/]+/, '').replace(/^\//, '');
    return 'fora-' + (c || 'inici');
  }
  if (h === '/SOS/') return 'app';
  /* Una carpeta del lloc (`/mapa-web/`) es nomena per la carpeta: les barres
     dins d'una clau no les llegeix la guarda del diccionari. */
  /* L'àncora no forma part del nom: `/cliente/#alrededor` és `carpeta-cliente`. */
  if (h.startsWith('/')) return 'carpeta-' + h.replace(/#.*$/, '').replace(/^\/|\/$/g, '').replace(/\//g, '-');
  return (esArrel(h) ? 'arrel-' : '') + h.replace(/\.html$/, '');
};

/* El bloc del diccionari d'una llengua, per enganxar entre les marques de la
   portada. Mateix patró que `build-oferta.js`: es declara un cop aquí i
   s'escriu a les dues llengües, i `--check` peta si s'han desviat. */
function diccionari(l) {
  const f = [];
  /* Només la barra del lloc: les pàgines del SOS són monolingües i la seva
     barra no porta claus. */
  LLOC.forEach(g => {
    /* Sense la icona: ara va al seu propi element al marcatge. */
    f.push(`  'nv.g.${g.id}':'${esc2(txt(g.lbl, l))}',`);
    g.links.forEach(([h, t, d]) => {
      const id = clauDe(h);
      f.push(`  'nv.t.${id}':'${esc2(txt(t, l))}',`);
      f.push(`  'nv.d.${id}':'${esc2(txt(d, l))}',`);
    });
  });
  /* Les tres que no surten de `GRUPS`: el resum del desplegable i l'entrada de
     l'aplicació, que es declara al marcatge perquè no és una pàgina del menú. */
  /* L'única que no surt de `GRUPS`: l'acció. Les quatre d'abans
     —`nv.totes`, `nv.g.eina`, `nv.t.sos`, `nv.d.sos`— eren del desplegable
     «Totes les pàgines», que la barra única substitueix. Deixar-les seria
     exactament el que `check-landing.js` compta: claus que no tradueixen res i
     fan creure que aquell text està cobert. */
  const fix = {
    'nv.cta': { ca: txt(CTA[1], 'ca'), es: txt(CTA[1], 'es') },
    'nv.entra': { ca: txt(ENTRA[1], 'ca'), es: txt(ENTRA[1], 'es') },
    /* El resum del desplegable de mòbil. A sobretaula no es veu. */
    'nv.menu': { ca: 'Menú', es: 'Menú' },
    /* L'enllaç de correu del peu, que és l'únic text del peu que la barra no
       porta. */
    'nv.peu.mail': { ca: 'Escriu-nos', es: 'Escríbenos' },
    /* El lema de la marca (19/11/2026): la pinya dita en cinc paraules. */
    'nv.peu.lema': { ca: 'Ningú no arriba a dalt sol.', es: 'Nadie llega arriba solo.' },
    /* I l'avís legal, que el peu porta a totes les pàgines i cap grup no té. */
    'nv.peu.legal': { ca: 'Avís legal i privacitat', es: 'Aviso legal y privacidad' }
  };
  Object.entries(fix).forEach(([k, v]) => f.push(`  '${k}':'${esc2(v[l])}',`));
  return f.join('\n');
}
const esc2 = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/* ══ El marcatge ═════════════════════════════════════════════════════════ */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* L'adreça absoluta d'una pàgina. `index.html` existeix als dos llocs i per
   tant el nom del fitxer sol no identifica res: comparar-los donava la portada
   i l'aplicació per la mateixa pàgina. */
const ARREL_PAGS = ['index.html', 'cataleg.html', 'qui-som.html', 'premsa.html', 'avis-legal.html'];
/* On va un destí, decidit **per l'enllaç**. Tres formes i cap més: una adreça
   de l'altra casa es deixa tal com és, una pàgina de l'arrel va a la raíz, i
   la resta a `/SOS/`. `SOS/index.html` és l'aplicació i no la portada, i per
   això el grup del SOS la nomena i la portada és `ARREL_PAGS`. */
const esFora = h => /^https?:/.test(h);
const esArrel = h => ARREL_PAGS.indexOf(h) >= 0;
/* Una adreça ja escrita amb `/` al davant es deixa estar: és el cas de
   `/SOS/`, l'aplicació. `index.html` existeix als dos llocs i no es pot
   nomenar pel fitxer sense dir quin dels dos —era el forat que feia comparar
   la portada amb l'app i donar-les per la mateixa pàgina. */
const hrefDe = h => (esFora(h) || h.startsWith('/')) ? h : (esArrel(h) ? '/' + h : '/SOS/' + h);

/* El selector de llengua surt **només on hi ha diccionari**. A les vint
   pàgines monolingües seria un botó que no fa res, que és pitjor que no
   tenir-lo: ensenya que el lloc té dues llengües i que aquella pàgina no.

   Les classes són les dels quatre formularis del SOS (`.lang-b` / `.on`) i no
   les de la portada (`.lang-btn` / `.active`): hi havia dues implementacions
   del mateix commutador i la dels formularis ja la llegeix el seu JS. Una
   sola, i la portada s'hi adapta. */
const AMB_LLENGUA = ['index.html', 'cataleg.html', 'qui-som.html', 'premsa.html', 'avis-legal.html',
  'diagnostic.html', 'diagnostic-org.html', 'diagnostic-territori.html', 'pressupost.html',
  /* `/vna` és bilingüe des del 03/10/2026 —264 claus— i la barra no ho era: qui
     la posava en castellà llegia el menú sencer en català, i la pàgina seguia
     sent correcta a la vista. Era l'última costura que es veia mirant. */
  'vna.html',
  /* El blog, en català i en castellà des del 22/10/2026. */
  'blog.html',
  /* La visió, en català i en castellà des del 21/11/2026 (diccionari propi). */
  'visio.html'];

/* ══ LES CARPETES DEL LLOC (10/10/2026) ═══════════════════════════════════
   Les dues pàgines de «La teva web» viuen a la seva carpeta (`index.html` a
   dins) i són esborranys **només en castellà**: no tenen diccionari ni
   selector de llengua. Fins avui portaven una capçalera i un peu escrits a mà,
   i la barra i el peu que els toquen hi han d'arribar **en castellà i sense
   claus**: la versió catalana amb claus que les altres canvien amb el seu
   diccionari aquí es quedaria en català sobre una pàgina en castellà. El dia
   que tinguin la versió catalana, passen a `AMB_LLENGUA` com la resta.

   La clau és l'adreça i no el fitxer: és com les nomena `LLOC`, i així la
   pàgina actual es reconeix sense cap cas a part. */
/* `/cliente/` (21/10/2026) és l'espai de client: hi té barra i peu, però no
   surt al menú; s'hi entra des de «Haz tu mapa gratis» de /mapa-web/. */
const CARPETES = { '/mapa-web/': 'mapa-web/index.html', '/conecta/': 'conecta/index.html', '/cliente/': 'cliente/index.html' };
const llenguaDe = p => (CARPETES[p] ? 'es' : 'ca');
/* I les carpetes que, escrites en castellà, també es llegeixen en català: la
   barra i el peu hi van en castellà **amb les claus**, i el diccionari del menú
   a les marques /*TT-NAV-I18N-CA*\/ de la pàgina. `/cliente/` des del
   22/10/2026, demanat per l'Àlvar («también en catalán al menos»). */
const CARPETES_BILINGUES = ['/cliente/'];
const ambClaus = (p, ll) => ll === 'ca' || CARPETES_BILINGUES.indexOf(p) >= 0;

const esLloc = p => PORTADES.indexOf(p) >= 0 || PAGINES_LLOC.indexOf(p) >= 0 || !!CARPETES[p];
function nav(pagina) {
  const lloc = esLloc(pagina), ll = llenguaDe(pagina);
  const grups = lloc ? LLOC : SOS_GRUPS, cta = lloc ? CTA : SOS_CTA, marca = lloc ? MARCA : SOS_MARCA;
  /* La barra del SOS no porta claus de traducció: les seves pàgines no tenen
     diccionari, i una clau sense entrada només fa soroll a les guardes. Les
     carpetes tampoc: ja surten escrites en la seva llengua. */
  const i18n = k => lloc && ambClaus(pagina, ll) ? ` data-i18n="${k}"` : '';
  const jo = hrefDe(pagina);
  const aqui = h => hrefDe(h) === jo;
  const grup = g => {
    const dins = g.links.some(l => aqui(l[0]));
    /* El marcatge duu la clau **a totes** les pàgines del SOS i el text escrit
       en català. A les que no tenen diccionari no passa res: una clau sense
       entrada deixa el text tal com és, que és el correcte. A les que sí que
       en tenen —els quatre formularis— la barra canvia amb la pàgina.

       Abans la barra es quedava en català sobre un formulari traduït de dalt a
       baix, i era l'última costura que es veia mirant. */
    /* La icona va al seu propi element i l'etiqueta al seu: `data-i18n`
       substitueix el `textContent` sencer, i amb la icona a dins no es podia
       amagar a mòbil —que és el que calia per encabir les cinc portes— sense
       perdre la traducció pel camí. */
    return `<details class="tn-g${dins ? ' tn-here' : ''}"><summary>`
      + `<i class="tn-i" aria-hidden="true">${g.ic}</i>`
      + `<span${i18n('nv.g.' + g.id)}>${esc(txt(g.lbl, ll))}</span></summary>` +
      `<div class="tn-p">` + g.links.map(([h, t, d]) => {
        const id = clauDe(h);
        /* Els destins de l'altra casa porten `rel` i una fletxa: qui el prem
           canvia de domini i ho ha de poder veure abans de prémer, no després.
           Mateixa pestanya a posta —les dues cases s'enllacen en tots dos
           sentits i obrir-ne una de nova faria pensar que és un lloc de fora. */
        const f = esFora(h);
        return `<a href="${hrefDe(h)}"${f ? ' rel="noopener"' : ''}${aqui(h) ? ' aria-current="page"' : ''}>`
          + `<b${i18n('nv.t.' + id)}>${esc(txt(t, ll))}</b>`
          + `<span${i18n('nv.d.' + id)}>${esc(txt(d, ll))}</span>`
          + (f ? '<i class="tn-f" aria-hidden="true">molekulon.org ↗</i>' : '') + `</a>`;
      }).join('') + `</div></details>`;
  };
  const llengua = AMB_LLENGUA.indexOf(pagina) < 0 && CARPETES_BILINGUES.indexOf(pagina) < 0 ? '' :
    `  <div class="tn-lang">` +
    `<button type="button" class="lang-b${ll === 'ca' ? ' on' : ''}" data-lang="ca">CA</button>` +
    `<button type="button" class="lang-b${ll === 'es' ? ' on' : ''}" data-lang="es">ES</button></div>\n`;
  /* El CSS va DINS de les marques. A fora, el bloc de substitució el tornava a
     afegir a cada passada i el fitxer creixia amb una còpia més: el generador
     petava contra la seva pròpia sortida. */
  /* El CSS del logo només va a les pàgines del lloc: les del SOS porten la marca
     en text i no han de pagar-ne els bytes (la de l'app és al sostre de pes). */
  return OBRE + '\n' + CSS + (lloc ? '\n<style>.tn-logo img{display:block;height:42px;width:auto}'
      + '@media(max-width:860px){.tn-logo img{height:30px;width:109px;object-fit:cover;object-position:0}}</style>' : '') + '\n' +
    `<nav class="tt-nav" aria-label="${ll === 'es' ? 'Navegación del sitio' : 'Navegació del lloc'}">\n` +
    /* ── EL LOGO (24/11/2026) ─────────────────────────────────────────────
       Àlvaro: el logo de TeamTowers (teamtowers.eu) amb «Humà» a sota, com a
       signatura. Al lloc va el logo; al SOS, la marca en text. Al mòbil, sense
       l'emblema: amb ell la marca i l'acció no caben en una fila de 390 px. Es
       retalla per CSS (object-fit), no amb un segon fitxer: 38 pàgines estan al
       sostre de pes i cada byte de la barra s'hi suma.
       Els fitxers i el perquè de la lletra són a /marca/. */
    (lloc
      ? `  <a class="tn-brand tn-logo" href="${marca[0]}"><img src="/marca/teamtowers-huma-barra.svg" width="362" height="72" alt="TeamTowers Humà"></a>\n`
      : `  <a class="tn-brand" href="${marca[0]}">${esc(marca[1])}<span>${esc(marca[2])}</span>${marca[3] ? ' ' + esc(marca[3]) : ''}</a>\n`) +
    (lloc ? '' : `  <a class="tn-casa" href="/">TeamTowers</a>\n`) +
    /* ── EL «MENÚ» DE MÒBIL, I PER QUÈ PORTA SCRIPT (05/10/2026) ──────────
       Cinc portes no caben en una barra curta a 360–414 px, i els tres camins
       es van mesurar abans de triar:

       · en columna sempre obertes → barra de 173 px i el dibuix del hero a 937
         de 844: fora de la primera pantalla;
       · en una fila que llisca → barra de 92 px, però **dues portes de cinc**
         visibles a 360 px, amagades darrere un gest que res anuncia;
       · darrere un `<details>` que les embolcalla → a sobretaula el contingut
         ha de sortir en línia, i Chromium amaga el contingut d'un `<details>`
         tancat amb un mecanisme que ni `display` ni `content-visibility` amb
         `!important` desfan: el panell es pintava i **no es podia clicar**.

       Per això aquí hi ha quatre línies de JavaScript i no un quart intent de
       fer-ho sense. La regla de la casa era «no injectar un script a catorze
       fitxers autocontinguts», i el motiu escrit era que serien catorze còpies
       **d'una cosa que el navegador ja fa**. Aquesta no la fa, i això no és una
       còpia: és el mateix bloc generat que ja porta el CSS a vint-i-sis
       pàgines des d'una sola declaració.

       A sobretaula l'script no hi intervé: el botó és `display:none` i la fila
       surt en línia amb CSS. */
    `  <button type="button" class="tn-ms" aria-expanded="false" aria-controls="tt-gs"`
    + ` data-i18n="nv.menu">Menú</button>\n` +
    `  <div class="tn-gs" id="tt-gs">${grups.map(grup).join('')}</div>\n` +
    llengua +
    `  <a class="tn-in" href="${ENTRA[0]}"><span${i18n('nv.entra')}>${esc(txt(ENTRA[1], ll))}</span></a>\n` +
    `  <a class="tn-cta" href="${cta[0]}"${jo === cta[0] ? ' aria-current="page"' : ''}>`
    + `<span${i18n('nv.cta')}>${esc(txt(cta[1], ll))}</span> →</a>\n` +
    `</nav>\n` + JS + '\n' + TANCA;
}

/* ══ LES QUATRE LÍNIES ════════════════════════════════════════════════════
   Obrir i tancar el «Menú» de mòbil, i res més. Va **dins de les marques**,
   com el CSS: una sola declaració per a vint-i-sis pàgines, i `--check` peta
   si alguna se n'ha desviat.

   `querySelector('.tt-nav')` i no `currentScript.closest('nav')`: el primer
   intent feia això segon i l'script va quedar **fora** del `</nav>`, així que
   `closest` tornava `null`, petava, i el botó no feia res a cap amplada de
   mòbil. Hi ha exactament una barra per pàgina —i hi ha guarda que ho
   comprova—, així que buscar-la per la seva classe no és ambigu i no depèn
   d'on caigui l'script dins del bloc.

   S'executa mentre es parseja, just després del `</nav>`, i per tant no espera
   `DOMContentLoaded`: esperar-lo és el que faria que els primers tocs no
   responguessin. */
const JS = `<script>
(function () {
  var n = document.querySelector('.tt-nav'), b = n && n.querySelector('.tn-ms');
  if (!b) return;
  var posa = function (o) { n.dataset.menu = o ? 'obert' : ''; b.setAttribute('aria-expanded', o ? 'true' : 'false'); };
  b.addEventListener('click', function () { posa(n.dataset.menu !== 'obert'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && n.dataset.menu === 'obert') { posa(false); b.focus(); } });
})();
</script>`;

/* El CSS va amb el menú i dins de les marques: si visqués al `<style>` de cada
   pàgina, tornaríem a tenir catorze còpies que divergeixen. */
/* ── LA BARRA, BLANCA (03/10/2026) ────────────────────────────────────────
   Era fosca —`rgba(11,11,18,.96)` amb el text a #c7c7d1— perquè totes les
   pàgines ho eren. Ara el lloc públic és de paper i una barra negra a sobre
   seria l'única cosa fosca de la pantalla.

   **Res de color escrit a mà**: tot ve de la pell (`build-pell.js`), que és
   qui declara la paleta un sol cop per a les vint-i-quatre pàgines. Els
   colors literals que hi havia aquí —#f5f5f7, #c7c7d1, #141420, #6366f1—
   són exactament els que feien impossible canviar la pell sense tocar
   fitxer per fitxer.

   I les mides pugen al terra del lloc: anaven a .85rem, .73rem i .8rem, que
   renderitzades són 13,6, 11,7 i 12,8 px. `--t0` són 15. */
const CSS = `<style>
/* GENERAT per SOS/tools/build-nav.js · no s'edita a mà, i cap pàgina en declara
   una còpia: hi ha guarda. Només tokens de la pell (build-pell.js), perquè els
   àlies de les pàgines d'arrel —--white, --accent-indigo, --bg-panel— no
   existeixen a les 24 del SOS i allà no peten: deixen el text sense color. */
.tt-nav{position:sticky;top:0;z-index:100;display:flex;align-items:center;gap:.55rem;flex-wrap:wrap;
  padding:.7rem 1.1rem;background:color-mix(in srgb,var(--bg) 94%,transparent);backdrop-filter:blur(12px);
  border-bottom:1px solid var(--border);font-size:var(--t0);
  font-family:'Space Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif}
.tt-nav .tn-brand{font-weight:700;font-size:var(--t1);letter-spacing:-.02em;color:var(--text);
  text-decoration:none;margin-right:.5rem;white-space:nowrap}
.tt-nav .tn-brand span{color:var(--indigo)}
.tt-nav .tn-casa{color:var(--muted);text-decoration:none;white-space:nowrap;margin-right:.35rem}
.tt-nav .tn-casa::before{content:'← '}
.tt-nav .tn-casa:hover{color:var(--text)}
.tt-nav .tn-ms{display:none;font:inherit;font-size:var(--t0)}
.tt-nav .tn-gs{display:flex;gap:.15rem;flex-wrap:wrap;align-items:center}
.tt-nav .tn-g{position:relative}
.tt-nav .tn-g>summary{list-style:none;cursor:pointer;padding:.36rem .62rem;border-radius:8px;
  color:var(--light);white-space:nowrap;border:1px solid transparent}
.tt-nav .tn-g>summary::-webkit-details-marker{display:none}
.tt-nav .tn-g>summary::after{content:' ▾';font-size:.78em;opacity:.65}
.tt-nav .tn-i{font-style:normal;margin-right:.3rem}
.tt-nav .tn-i{font-style:normal;margin-right:.3rem}
.tt-nav .tn-g>summary:hover{color:var(--text);background:var(--panel)}
.tt-nav .tn-g>summary:focus-visible{outline:2px solid var(--indigo);outline-offset:2px}
.tt-nav .tn-g[open]>summary{background:var(--panel);color:var(--text);border-color:var(--border)}
.tt-nav .tn-here>summary{color:var(--text);font-weight:600;box-shadow:inset 0 -2px 0 var(--indigo)}
.tt-nav .tn-p{position:absolute;top:calc(100% + .35rem);left:0;min-width:272px;z-index:110;
  background:var(--card);border:1px solid var(--border);border-radius:12px;padding:.35rem;
  box-shadow:0 14px 40px rgba(21,19,15,.14);display:flex;flex-direction:column;gap:.1rem}
.tt-nav .tn-p a{display:block;padding:.44rem .58rem;border-radius:8px;text-decoration:none;color:var(--light)}
.tt-nav .tn-p a:hover{background:var(--panel);color:var(--text)}
.tt-nav .tn-p a[aria-current]{background:var(--panel);color:var(--text);box-shadow:inset 2px 0 0 var(--indigo)}
.tt-nav .tn-p b{display:block;font-size:var(--t0);font-weight:600;color:var(--text)}
.tt-nav .tn-p span{display:block;font-size:var(--t0);color:var(--muted);line-height:1.4}
.tt-nav .tn-lang{display:flex;align-items:center;gap:2px;margin-left:auto;
  background:var(--panel);border:1px solid var(--border);border-radius:7px;padding:2px}
.tt-nav .tn-lang .lang-b{background:transparent;border:none;color:var(--muted);cursor:pointer;
  font:inherit;font-size:var(--t0);padding:.16rem .5rem;border-radius:5px}
.tt-nav .tn-lang .lang-b.on{background:var(--indigo);color:var(--on-accent);font-weight:700}
.tt-nav .tn-lang .lang-b:not(.on):hover{color:var(--text)}
/* Sense commutador de llengua, l'acció és qui empeny cap a la dreta. */
.tt-nav .tn-lang~.tn-cta{margin-left:.55rem}
.tt-nav .tn-in{margin-left:auto;color:var(--text);text-decoration:none;padding:.42rem .6rem;border-radius:9px;white-space:nowrap}
.tt-nav .tn-in:hover{background:var(--panel)}
.tt-nav .tn-in+.tn-cta{margin-left:.25rem}
.tt-nav .tn-lang~.tn-in{margin-left:.55rem}
.tt-nav .tn-cta{margin-left:auto;background:var(--indigo);color:var(--on-accent);font-weight:600;
  text-decoration:none;padding:.42rem .9rem;border-radius:9px;white-space:nowrap}
.tt-nav .tn-cta:hover{filter:brightness(1.12)}
@media(max-width:860px){
  .tt-nav{padding:.42rem .6rem;gap:.25rem}
  /* La marca baixa al terra —no per sota— perquè la marca, el commutador i
     l'acció càpiguen en **una** fila de 390 px. Amb la marca a --t1 la fila es
     partia i la barra passava de dues files a tres. */
  .tt-nav .tn-brand{font-size:var(--t0);margin-right:.2rem}
  .tt-nav .tn-casa{order:1;margin-right:0}
  /* ── PER QUÈ UNA FILA QUE EMBOLCALLA, I NO UNA COLUMNA ──────────────────
     El primer intent posava els cinc grups **en columna** a mòbil, oberts
     sempre. La barra passava a fer dos-cents píxels d'alçada i a 390 px treia
     el dibuix i el botó del hero de la primera pantalla: test-portada.mjs va
     dir «acaba a 1033 de 844». Una barra no pot costar un quart de pantalla.

     En fila que embolcalla fa dues línies i prou, i el panell va **absolut i
     d'amplada sencera** sota la barra: obrir-ne un no mou res del que hi ha
     a sota, que és el que una columna sí que feia. */
  /* El botó, i la fila que amaga. Tancada **no ocupa res**: la barra fa una
     fila i el hero cap sencer a la primera pantalla. Oberta va absoluta i a
     sobre, no empenyent: obrir el menú no ha de moure la pàgina de sota. */
  /* Dues files, i cap més: a dalt la marca i l'acció; a sota «Menú» i les
     llengües. A 360 px tot en una sola fila s'embolcallava i la barra pujava a
     134 px, que tornava a treure el hero de la primera pantalla. */
  .tt-nav .tn-ms{display:block;order:3;flex:1 1 auto;width:auto;margin-top:.1rem;
    padding:.3rem .6rem;border-radius:8px;color:var(--text);
    font-weight:600;text-align:left;cursor:pointer;
    border:1px solid var(--border);background:var(--panel)}
  .tt-nav .tn-ms::after{content:' ▾';opacity:.65}
  .tt-nav[data-menu="obert"] .tn-ms::after{content:' ▴'}
  .tt-nav .tn-ms:focus-visible{outline:2px solid var(--indigo);outline-offset:2px}
  /* Tancat no ocupa res; obert va **en flux** i empeny la pàgina cap avall.
     Absolut amb overflow-y:auto semblava més net i no ho era: l'alçada se li
     quedava clavada a la del contingut tancat —205 px mentre el contingut
     n'arribava a 522— i els panells dels grups queien fora del seu
     scrollport, pintats i impossibles de clicar. En flux no hi ha alçada a
     resoldre, ni capa, ni retall: creix el que ha de créixer. */
  .tt-nav .tn-gs{display:none}
  .tt-nav[data-menu="obert"] .tn-gs{display:flex;flex-direction:column;align-items:stretch;
    gap:.1rem;order:5;width:100%;margin-top:.25rem;padding-top:.25rem;
    border-top:1px solid var(--border);order:5}
  .tt-nav .tn-g>summary{width:100%}
  /* El panell d'un grup, **en flux** dins de la columna i no absolut: la
     columna ja és el desplegable i ja llisca, i un panell absolut a dins d'un
     contenidor que llisca queda retallat —es pintava i no es podia clicar. */
  .tt-nav .tn-g{position:static}
  .tt-nav .tn-p{position:static;min-width:0;box-shadow:none;border:0;
    border-left:2px solid var(--indigo);border-radius:0 10px 10px 0;
    margin:.2rem 0 .3rem .5rem;padding:.1rem .2rem}
  .tt-nav .tn-here>summary{box-shadow:inset 2px 0 0 var(--indigo)}
  .tt-nav .tn-g{position:static}
  .tt-nav .tn-g>summary{padding:.3rem .5rem}
  .tt-nav .tn-here>summary{box-shadow:inset 0 -2px 0 var(--indigo)}
  .tt-nav .tn-p{position:absolute;left:.5rem;right:.5rem;min-width:0;
    top:calc(100% + .2rem);max-height:70vh;overflow-y:auto}
  .tt-nav .tn-lang{order:4;margin-left:.3rem;margin-top:.1rem}
  .tt-nav .tn-cta{order:2;margin-left:auto;padding:.34rem .65rem}
}
</style>`;

/* ══ EL PEU (10/10/2026) ══════════════════════════════════════════════════
   Fins avui cada pàgina en tenia un d'escrit a mà, i n'hi havia de tres menes:
   la portada, el catàleg i qui som amb una fila de cinc o sis enllaços —cada
   un amb **una llista diferent**: el catàleg i qui som portaven «El SOS» a la
   intro i la portada a l'aplicació—; el SOS amb una línia de text i tres
   enllaços triats per a cada pàgina; i quatre pàgines sense peu. És la fase 4
   del pla de disseny (`knowledge/dev/pla-disseny.md`).

   El peu **no declara cap destí nou**: surt dels mateixos grups que la barra
   (`LLOC` i `SOS_GRUPS`), i per això no pot dir una cosa diferent del menú.
   La barra és per anar-hi; el peu és el mapa sencer, a la vista, per a qui ha
   arribat al final i encara no sap on anar.

   Les pàgines del SOS hi porten els seus grups, i els destins de l'altra casa
   en un sol enllaç: onze enllaços de Molekulon al peu d'una eina del banc de
   temps serien el menú d'un altre lloc.

   Els peus que diuen alguna cosa —la font del mètode a l'editor, què veu qui
   allotja el directori, d'on surt la pàgina de les vedes— **no són aquest
   peu**: són contingut de la pàgina i es queden on són, a sobre. */
const P_OBRE = '<!--TT-PEU-->', P_TANCA = '<!--/TT-PEU-->';

/* Mateixa regla que la barra: només tokens de la pell i cap mida per sota del
   terra. I amb **totes** les propietats de caixa escrites: el peu substitueix
   `<footer>`s que tenien el seu `footer{…}` al full de la pàgina (centrat, a
   .8rem, amb un altre padding), i el que el bloc no digui ho diria aquell. */
const PEU_CSS = `<style>
/* GENERAT per SOS/tools/build-nav.js · no s'edita a mà: hi ha guarda. */
.tt-peu{display:block;position:static;box-sizing:border-box;width:auto;max-width:none;margin:4rem 0 0;
  padding:3rem 1.25rem 2.5rem;border:0;border-top:1px solid var(--border);background:var(--panel);
  color:var(--light);text-align:left;font-size:var(--t0);line-height:1.6;letter-spacing:normal}
.tt-peu .tp-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3fr);gap:2rem 3rem}
.tt-peu .tp-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(10rem,1fr));gap:1.5rem 2rem}
.tt-peu p,.tt-peu ul{margin:0;padding:0}
.tt-peu ul{list-style:none}
.tt-peu a{color:var(--light);text-decoration:none}
/* 44 px de zona tàctil (guia §7) on es toca amb el dit; amb ratolí, una llista
   de vint enllaços a 44 px és un peu de mitja pantalla. */
.tt-peu li a,.tt-peu .tp-mail,.tt-peu .tp-casa,.tt-peu .tp-legal{display:inline-flex;align-items:center;min-height:2rem}
@media (pointer:coarse){.tt-peu li a,.tt-peu .tp-mail,.tt-peu .tp-casa,.tt-peu .tp-legal{min-height:44px}}
.tt-peu a:hover,.tt-peu a:focus-visible{color:var(--indigo);text-decoration:underline;text-underline-offset:3px}
.tt-peu a[aria-current]{color:var(--text);font-weight:600}
.tt-peu .tp-logo{font-size:var(--t2);font-weight:700;color:var(--text)}
.tt-peu .tp-logo b{color:var(--indigo);font-weight:700}
.tt-peu .tp-lema{margin-top:.5rem;color:var(--muted)}
.tt-peu .tp-frase{margin-top:.5rem;font-weight:700;color:var(--text)}
.tt-peu .tp-c{margin-top:.6rem;color:var(--muted);font-family:var(--mono)}
.tt-peu .tp-legal{color:var(--muted)}
.tt-peu .tp-g{margin-bottom:.25rem;font-family:var(--mono);letter-spacing:.06em;text-transform:uppercase;
  color:var(--text);font-weight:600}
@media (max-width:760px){
  .tt-peu{padding:2.5rem 1rem 2rem}
  .tt-peu .tp-in{grid-template-columns:1fr}
  .tt-peu .tp-cols{grid-template-columns:1fr 1fr;gap:1.25rem 1rem}
}
</style>`;

/* ══ Les pantalles, en un sol lloc (guardia.md A8, 27/12/2026) ═══════════
   Quinze pàgines porten `<body data-pantalla>` i cadascuna escrivia el seu
   `<script src="…/pantalla.js">` a mà, unes amb el camí absolut i altres amb
   el relatiu. Ara el posa el peu: la pàgina només diu `data-pantalla` i el
   peu hi afegeix la peça, al final del bloc i amb `defer`, que és on ja anava
   (els scripts en línia corren abans igual; els `defer` que van darrere, com
   `modul-pantalla.js`, segueixen anant després).
   `/cliente/` es queda amb el seu: el porta el seu fil i el guardià no el toca. */
/* Al SOS, el camí relatiu, com hi era: els tests obren les pàgines amb
   `file://` i allà `/SOS/` no és enlloc. */
const PANTALLA = lloc => `<script src="${lloc ? '/SOS/' : ''}lib/pantalla.js" defer></script>`;
const PANTALLA_PROPIA = ['/cliente/'];
const ambPantalla = (html, pagina) => /<body\b[^>]*\sdata-pantalla\b/.test(html) && PANTALLA_PROPIA.indexOf(pagina) < 0;

function peu(pagina, o = {}) {
  const lloc = esLloc(pagina), ll = llenguaDe(pagina);
  /* Les claus són **les de la barra** (`nv.g.*`, `nv.t.*`): el peu no porta cap
     text que la barra no tingui ja traduït, i per tant no hi ha cap clau nova
     que pugui quedar-se sense entrada. L'única és el correu. */
  const i18n = k => lloc && ambClaus(pagina, ll) ? ` data-i18n="${k}"` : '';
  const jo = hrefDe(pagina);
  const col = g => {
    const primerFora = g.links.findIndex(l => esFora(l[0]));
    const ls = g.links.filter((l, i) => !esFora(l[0]) || i === primerFora);
    return `<div class="tp-col"><p class="tp-g"><span${i18n('nv.g.' + g.id)}>${esc(txt(g.lbl, ll))}</span></p><ul>`
      + ls.map(([h, t]) => {
        const f = esFora(h);
        return `<li><a href="${hrefDe(h)}"${f ? ' rel="noopener"' : ''}${hrefDe(h) === jo ? ' aria-current="page"' : ''}>`
          + `<span${i18n('nv.t.' + clauDe(h))}>${esc(txt(t, ll))}</span>${f ? '&nbsp;↗' : ''}</a></li>`;
      }).join('') + `</ul></div>`;
  };
  const marca = lloc
    ? `<a class="tp-logo" href="/"><img src="/marca/teamtowers-huma-segell.svg" width="260" height="183" alt="TeamTowers Humà"></a>`
      /* El lema de la marca, a la llengua de la pàgina (19/11/2026). */
      + `<p class="tp-frase"><span${i18n('nv.peu.lema')}>${ll === 'es' ? 'Nadie llega arriba solo.' : 'Ningú no arriba a dalt sol.'}</span></p>`
      /* Els valors són de la marca i es diuen en català a totes dues llengües. */
      + `<p class="tp-lema"${ll === 'ca' ? '' : ' lang="ca"'}>Força · Equilibri · Valor · Seny</p>`
      /* El correu va ofuscat: les pàgines que tenen el script (`.js-mail`)
         el munten en temps d'execució, i a la resta l'enllaç porta a qui som,
         que és on es diu a qui s'escriu. */
      + `<a class="tp-mail js-mail" href="/qui-som"><span${i18n('nv.peu.mail')}>${ll === 'es' ? 'Escríbenos' : 'Escriu-nos'}</span></a>`
    : `<a class="tp-logo" href="/SOS/">El <b>SOS</b></a>`
      + `<p class="tp-lema">Sistema Operatiu Social, de TeamTowers Humà</p>`
      + `<a class="tp-casa" href="/">← TeamTowers Humà</a>`;
  return P_OBRE + '\n' + PEU_CSS + (lloc ? '\n<style>.tp-logo img{display:block;width:170px;height:auto}</style>' : '') + '\n'
    + `<footer class="tt-peu">\n  <div class="tp-in">\n`
    /* L'avís legal va a **tots** els peus, els del lloc i els del SOS: és on
       es busca, i el titular i la privacitat són els mateixos a tot arreu. */
    + `    <div class="tp-marca">${marca}<p class="tp-c">© 2026 TeamTowers Humà</p>`
    /* Des d'una pàgina en castellà, l'avís s'obre en castellà: la pàgina tria
       la llengua per `tt_lang`, i les carpetes en castellà no l'escriuen. */
    + `<a class="tp-legal" href="${hrefDe('avis-legal.html')}${ll === 'es' ? '?lang=es' : ''}"${hrefDe('avis-legal.html') === jo ? ' aria-current="page"' : ''}>`
    + `<span${i18n('nv.peu.legal')}>${ll === 'es' ? 'Aviso legal y privacidad' : 'Avís legal i privacitat'}</span></a></div>\n`
    + `    <div class="tp-cols">${(lloc ? LLOC : SOS_GRUPS).map(col).join('')}</div>\n`
    + `  </div>\n</footer>\n`
    /* «Habla con una persona» (14/11/2026): el correo de todas las páginas del
       lugar pasa por SOS/lib/recorrido.js, que lo lleva a Zoho con marca y
       perfil. El formulario oculto es el que Netlify detecta al desplegar. */
    /* Al SOS, només el guió: el camí («paso N de M») i el contacte comú. */
    + (lloc ? RECORRIDO + '\n' : '<script src="/SOS/lib/recorrido.js" defer></script>\n')
    + (o.pantalla ? PANTALLA(lloc) + '\n' : '')
    + P_TANCA;
}
const RECORRIDO = '<form name="contacto" data-netlify="true" netlify-honeypot="bot-field" hidden>'
  + ['bot-field', 'nom', 'mail', 'missatge', 'tema', 'perfil', 'de', 'marca', 'pagina', 'llengua'].map(n => `<input name="${n}">`).join('')
  + '</form>\n<script src="/SOS/lib/recorrido.js" defer></script>';

/* ══ Aplicar ═════════════════════════════════════════════════════════════ */
/* `build-vedes.js` genera `vedes.html` sencer des del codex, o sigui que
   escriuria per sobre del menú i les dues guardes es contradirien: la del menú
   diria que hi és i la dels vedes que la pàgina no correspon al codex. Per això
   el menú s'exporta i el generador dels vedes l'aplica ell mateix — una sola
   declaració, dos que la fan servir. */
module.exports = { posa, nav, peu, PEU_CSS, PAGINES, PAGINES_LLOC, CARPETES, EXCEPCIONS, FORA_DEL_MENU, GRUPS, LLOC, SOS_GRUPS, CTA, SOS_CTA, EINES };
if (require.main !== module) return;

let fails = 0;
const ok = m => console.log('  ✓ ' + m);
const bad = m => { fails++; console.log('  ✗ ' + m); };

/* La barra i el peu, en una passada: les dues coses surten de la mateixa
   declaració i una pàgina que en porta una ha de portar l'altra. Torna `null`
   si no es poden posar —sense `<body>` o sense les marques del peu—, i qui la
   crida diu quin dels dos. */
function posa(html, pagina) {
  const n = posaNav(html, pagina);
  return n === null ? null : posaPeu(n, pagina);
}
/* El peu va **on la pàgina posa les marques**, i no s'insereix sol: on acaba
   el contingut d'una pàgina ho sap la pàgina —abans o després d'un peu propi
   que diu alguna cosa, abans dels scripts— i endevinar-ho aquí és com es
   perden les coses. */
function posaPeu(html, pagina) {
  const i = html.indexOf(P_OBRE), j = html.indexOf(P_TANCA);
  if (i < 0 || j <= i) return null;
  return html.slice(0, i) + peu(pagina, { pantalla: ambPantalla(html, pagina) }) + html.slice(j + P_TANCA.length);
}

/* Un menú nou substitueix el que hi havia. Els `<nav class="top">` i els menús
   de capçalera antics es treuen: deixar-los seria tenir-ne dos. */
function posaNav(html, pagina) {
  const bloc = nav(pagina);
  /* Les marques d'avui, i les velles el primer cop. `TT-PAGINES` era el
     desplegable que vivia **dins** del `<nav>` escrit a mà de les pàgines
     d'arrel: substituir-lo sol deixaria la barra vella al voltant i en
     tindríem dues. Per això, quan es troba, s'enduu el `<nav>` que l'envolta. */
  for (const [a, b] of [[OBRE, TANCA], ...VELLES]) {
    const i = html.indexOf(a), j = html.indexOf(b);
    if (i < 0 || j <= i) continue;
    let de = i, a_ = j + b.length;
    if (a === '<!--TT-PAGINES-->') {
      const n0 = html.lastIndexOf('<nav', de);
      const n1 = html.indexOf('</nav>', a_);
      if (n0 < 0 || n1 < 0) return null;
      de = n0; a_ = n1 + '</nav>'.length;
      /* I el comentari `<!-- NAV -->` que la precedia, si hi és: deixar-lo
         seria un retol apuntant a una cosa que ja no hi és. */
      const c = html.lastIndexOf('<!-- NAV -->', de);
      if (c >= 0 && de - c < 20) de = c;
    }
    return html.slice(0, de) + bloc + html.slice(a_);
  }
  /* Primer cop sense cap marca: s'insereix just després de `<body>`. */
  const bo = html.search(/<body[^>]*>/);
  if (bo < 0) return null;
  const fi = html.indexOf('>', bo) + 1;
  return html.slice(0, fi) + '\n' + bloc + '\n' + html.slice(fi);
}

/* ══ El bloc de dades de l'aplicació ═════════════════════════════════════
   L'app no pinta aquest menú: el llegeix. Per això no és marcatge sinó dades
   —els mateixos grups i els mateixos destins—, i l'app decideix com
   ensenyar-los amb la seva barra. Així el dia que s'afegeixi una pàgina, surt
   als setze llocs i a dins de l'app, i no cal recordar-se'n. */
function blocApp() {
  const dades = {
    /* Només els grups del SOS. Aquesta llista és **les eines de l'aplicació**,
       i les pàgines de l'arrel —els clients, els esdeveniments, el laboratori—
       no ho són: oferir-les aquí seria vendre marketing com a eina i deixaria
       qui hi clica fora de l'app sense avisar. A la barra de les pàgines del
       SOS i al desplegable de la portada sí que hi van, perquè allà la feina
       de la llista és dir **on és tot**. */
    /* Només el que l'aplicació pot obrir: les seves pàgines. Les de l'arrel
       —el catàleg, qui som, la premsa— i les de l'altra casa no ho són:
       oferir-les aquí seria vendre màrqueting com a eina i deixaria qui hi
       clica fora de l'app sense avisar. A la barra sí que hi van, perquè allà
       la feina de la llista és dir **on és tot**. */
    /* Les dues barres, primer la del SOS, i cada pàgina un sol cop: la
       formació i els fluxos surten a totes dues barres i a l'app no s'han de
       veure dues vegades. */
    grups: (() => {
      const vist = new Set();
      return GRUPS.map(g => ({ lbl: g.lbl, ic: g.ic,
        links: g.links.filter(l => !esFora(l[0]) && !esArrel(l[0]) && l[0] !== APP && !l[0].startsWith('/'))
          .filter(l => !vist.has(l[0]) && vist.add(l[0]))
          .map(([h, t, d]) => ({ h, t, d })) }))
        .filter(g => g.links.length);
    })(),
    eines: EINES
  };
  return A_OBRE + '\n<script id="sos-eines" type="application/json">\n' +
    JSON.stringify(dades) + '\n</script>\n' + A_TANCA;
}
/* Les claus del menú als dos diccionaris d'una pàgina d'arrel. El marcatge sol
   no tradueix res: una clau a l'HTML sense entrada al diccionari deixa el text
   escrit a mà, que és justament el que passava amb el menú sencer. */
function posaDicArrel(html) {
  let out = html;
  for (const [M, l] of [['CA', 'ca'], ['ES', 'es']]) {
    const a = `/*TT-NAV-I18N-${M}*/`, b = `/*/TT-NAV-I18N-${M}*/`;
    const x = out.indexOf(a), y = out.indexOf(b);
    if (x < 0 || y <= x) return null;
    out = out.slice(0, x + a.length) + '\n' + diccionari(l) + '\n' + out.slice(y);
  }
  return out;
}
function posaApp(html) {
  const i = html.indexOf(A_OBRE), j = html.indexOf(A_TANCA);
  if (i < 0 || j <= i) return null;
  return html.slice(0, i) + blocApp() + html.slice(j + A_TANCA.length);
}

/* ══ LA GUARDA DE L'ARREL ════════════════════════════════════════════════
   Tota pàgina de l'arrel o surt al menú o té el motiu escrit. I al revés: un
   motiu escrit per a una pàgina que ja no existeix és un registre que menteix,
   i el dia que calgui decidir alguna cosa es decidirà amb una llista vella. */
{
  const { readdirSync } = require('node:fs');
  const arrel = readdirSync(ARREL).filter(f => /\.html$/.test(f)).sort();
  const alMenu = GRUPS.flatMap(g => g.links.map(l => l[0])).filter(esArrel);
  const orfes = arrel.filter(f => !alMenu.includes(f) && !FORA_DEL_MENU_ARREL[f]);
  const fantasmes = Object.keys(FORA_DEL_MENU_ARREL).filter(f => !arrel.includes(f));
  if (orfes.length) bad(`${orfes.length} pàgines de l'arrel sense menú ni motiu: ${orfes.join(', ')}`
    + ' — publicades i no enllaçades des de cap lloc, que és un dels errors que la guia de marca documenta');
  else ok(`les ${arrel.length} pàgines de l'arrel: ${alMenu.length} al menú i `
    + `${Object.keys(FORA_DEL_MENU_ARREL).length} fora amb el motiu escrit`);
  if (fantasmes.length) bad(`motius escrits per a pàgines que no existeixen: ${fantasmes.join(', ')}`);
  /* I que els destins del menú existeixin de debò. Un enllaç a una pàgina que
     no hi és no peta: dona un 404 a qui el clica. */
  const morts = alMenu.filter(f => !existsSync(join(ARREL, f)));
  if (morts.length) bad(`destins del menú a l'arrel que no existeixen: ${morts.join(', ')}`);
}

if (CHECK) console.log('\nGuarda del menú · una sola arquitectura a totes les pàgines');
let tocades = 0;

/* Les pàgines del SOS que **sí que tenen diccionari**: els quatre formularis.
   Allà, a més del menú, s'hi escriuen les claus del menú als dos diccionaris;
   a la resta el marcatge porta la clau i el text en català, i no passa res.
   La llista és explícita perquè una pàgina amb marques i sense diccionari seria
   un error de muntatge, i val més que ho digui aquí que no pas que es trobi
   mirant. */
const AMB_DICCIONARI = ['diagnostic.html', 'diagnostic-org.html',
  'diagnostic-territori.html', 'pressupost.html', 'vna.html', 'blog.html'];

/* Les claus del menú als dos diccionaris d'una pàgina del SOS. Mateixa feina
   que `posaPortada`, amb unes marques que són d'aquestes pàgines. */
function posaDicSos(html, p) {
  if (AMB_DICCIONARI.indexOf(p) < 0) return html;
  let out = html;
  for (const [M, l] of [['CA', 'ca'], ['ES', 'es']]) {
    const a = `/*NAV-I18N-${M}*/`, b = `/*/NAV-I18N-${M}*/`;
    const x = out.indexOf(a), y = out.indexOf(b);
    if (x < 0 || y <= x) { bad(`${p} hauria de portar les marques ${a} … ${b}`); return out; }
    out = out.slice(0, x + a.length) + '\n' + diccionari(l) + '\n' + out.slice(y);
  }
  return out;
}

PAGINES.forEach(p => {
  const f = join(SOS, p);
  if (!existsSync(f)) { bad(`${p} és a la llista del menú i no existeix`); return; }
  const html = readFileSync(f, 'utf8');
  let nou = posa(html, p);
  if (nou !== null) nou = posaDicSos(nou, p);
  if (nou === null) { bad(`${p} no té <body> o les marques del peu ${P_OBRE} … ${P_TANCA}: no s'hi pot posar el menú`); return; }
  if (CHECK) {
    if (nou === html) return;
    bad(`${p} no porta el menú declarat, o l'ha canviat pel seu compte`);
  } else if (nou !== html) { writeFileSync(f, nou); tocades++; }
});

/* I les tres pàgines d'arrel, que ara porten **la mateixa barra** i no una
   pròpia. Fins al 04/10/2026 el seu `<nav>` era escrit a mà als tres fitxers i
   no el vigilava res: era la tercera còpia de la llista de destins. */
{
  let totesBe = true;
  PORTADES.forEach(nom => {
    const f = join(ARREL, nom);
    if (!existsSync(f)) { bad(`no existeix ${nom}`); totesBe = false; return; }
    const html = readFileSync(f, 'utf8');
    let nou = posa(html, nom);
    if (nou !== null) nou = posaDicArrel(nou);
    if (nou === null) {
      bad(`${nom} no es pot muntar: li falta el <body>, les marques del peu ${P_OBRE} o les /*TT-NAV-I18N-CA*/ … `
        + 'i sense diccionari la barra es quedaria en català sobre una pàgina traduïda');
      totesBe = false;
    } else if (CHECK) {
      if (nou !== html) { bad(`${nom} no porta la barra declarada, o l'ha canviada pel seu compte`); totesBe = false; }
    } else if (nou !== html) { writeFileSync(f, nou); tocades++; }
  });
  if (CHECK && totesBe) ok(`i les ${PORTADES.length} pàgines d'arrel porten la mateixa barra`);
}

/* I les dues carpetes, sense diccionari: la barra i el peu ja hi van escrits
   en castellà (`llenguaDe`). */
Object.entries(CARPETES).forEach(([adr, rel]) => {
  const f = join(ARREL, rel);
  if (!existsSync(f)) { bad(`${adr} és a CARPETES i no existeix ${rel}`); return; }
  const html = readFileSync(f, 'utf8');
  let nou = posa(html, adr);
  if (nou !== null && CARPETES_BILINGUES.indexOf(adr) >= 0) nou = posaDicArrel(nou);
  if (nou === null) { bad(`${rel} no té <body>, les marques del peu ${P_OBRE} … ${P_TANCA} o, si és bilingüe, les del diccionari`); return; }
  if (CHECK) { if (nou !== html) bad(`${rel} no porta la barra declarada, o l'ha canviada pel seu compte`); }
  else if (nou !== html) { writeFileSync(f, nou); tocades++; }
});

/* ── Cap pàgina publicada i no enllaçada des d'enlloc ──────────────────────
   És un dels errors que la guia de marca documenta, i el més fàcil de cometre:
   la pàgina existeix, es va fer amb ganes, i no hi arriba ningú. Aquí es compta
   què hi ha a `SOS/*.html` i es compara amb el que surt a algun grup; el que no
   hi surt ha de tenir el motiu escrit a `FORA_DEL_MENU`. */
if (CHECK) {
  const { readdirSync } = require('node:fs');
  const totesLesPagines = readdirSync(SOS).filter(f => f.endsWith('.html'));
  const alMenu = new Set(GRUPS.flatMap(g => g.links.map(l => l[0])).concat([APP]));
  const orfes = totesLesPagines.filter(f => !alMenu.has(f) && !FORA_DEL_MENU[f]);
  if (!orfes.length)
    ok(`les ${totesLesPagines.length} pàgines de SOS/ surten al menú, o diuen per què no`);
  else bad(`${orfes.length} pàgina${orfes.length === 1 ? '' : 's'} que existeix${orfes.length === 1 ? '' : 'en'} ` +
    `i no surt${orfes.length === 1 ? '' : 'en'} de cap menú (${orfes.join(', ')}) — ` +
    'existeixen i no hi arriba ningú. Posa-les a un grup o escriu el motiu a FORA_DEL_MENU');
  Object.keys(FORA_DEL_MENU).forEach(f => {
    if (!existsSync(join(SOS, f)))
      bad(`${f} té motiu escrit a FORA_DEL_MENU i ja no existeix: sobra`);
  });
}

/* I l'aplicació, que porta la llista i, a la seva portada, la barra del SOS.
   15/11/2026, l'Àlvaro: «cuando entras en SOS pierdes todo el menú de
   contexto y es un desastre». Qui arriba sense perfil no veu l'app sinó la
   portada (#onboarding), i la portada no tenia cap barra: era l'única pàgina
   del SOS sense menú, sense «← TeamTowers» i sense «Entra». Ara porta la
   mateixa barra que les altres, amb l'adreça `/SOS/` —`index.html` seria la
   portada de l'arrel— i, a dins de l'app, el botó «Menú» de la seva barra
   obre aquesta mateixa (SOS/index.html, `.sos-app`). */
{
  const f = join(SOS, APP);
  const html = readFileSync(f, 'utf8');
  let nou = posaApp(html);
  if (nou !== null) {
    const amb = posa(nou, '/SOS/');
    if (amb === null) bad(`${APP} no té les marques del peu ${P_OBRE} … ${P_TANCA}: la portada del SOS es quedaria sense barra`);
    else nou = amb;
  }
  if (nou === null) bad(`${APP} no té les marques ${A_OBRE} … ${A_TANCA}: de dins de l'app no ` +
    'hi hauria manera d\'arribar a cap eina de fora');
  else if (CHECK) {
    if (nou !== html) bad(`${APP} no porta la llista d'eines declarada, o l'ha canviada pel seu compte`);
    else ok(`i l'aplicació porta la mateixa llista de destins que les pàgines`);
  } else if (nou !== html) { writeFileSync(f, nou); tocades++; }
}

/* I les pantalles, en un sol lloc (A8): una pàgina amb `data-pantalla` no
   escriu el seu `<script>` de `pantalla.js`, que ja el posa el peu. Dos vol dir
   la peça carregada dues vegades, i cap, una pàgina que diu pantalles i
   llisca sencera. */
if (CHECK) {
  const TOTES = PORTADES.map(p => [join(ARREL, p), p]).concat(PAGINES.map(p => [join(SOS, p), p]),
    Object.entries(CARPETES).map(([a, p]) => [join(ARREL, p), a]));
  const mal = [];
  let n = 0;
  TOTES.forEach(([f, nom]) => {
    if (!existsSync(f)) return;
    const src = readFileSync(f, 'utf8');
    if (!ambPantalla(src, nom)) return;
    n++;
    const pi = src.indexOf(P_OBRE), pj = src.indexOf(P_TANCA);
    const fora = pi >= 0 && pj > pi ? src.slice(0, pi) + src.slice(pj + P_TANCA.length) : src;
    if (/<script[^>]*\bsrc="[^"]*lib\/pantalla\.js"/.test(fora)) mal.push(nom);
  });
  if (!mal.length) ok(`les ${n} pàgines amb data-pantalla carreguen pantalla.js des del peu, i només des d'allà`);
  else bad(`${mal.join(', ')}: porta${mal.length === 1 ? '' : 'en'} el seu <script> de pantalla.js fora del peu — `
    + 'ja el posa el peu; treu-lo de la pàgina');
}

/* ══ LES QUATRE GUARDES DE LA BARRA ÚNICA (04/10/2026) ═══════════════════
   Cada una és un defecte que avui es podia cometre en silenci, i tres d'elles
   són el que va passar de debò mentre es feia aquesta unificació. */
if (CHECK) {
  const TOTES = PORTADES.map(p => [join(ARREL, p), p]).concat(PAGINES.map(p => [join(SOS, p), p]),
    Object.values(CARPETES).map(p => [join(ARREL, p), p]));

  /* 1 · Cap pàgina declara la seva barra. És la regla que fa que «un únic
     menú» segueixi sent veritat d'aquí a sis mesos: sense ella, qualsevol
     pàgina pot tornar-se a fer la seva i el CI passaria en verd —que és
     exactament com les tres pàgines d'arrel van arribar a tenir un `<nav>`
     escrit a mà que no vigilava res. */
  {
    const propies = [];
    TOTES.forEach(([f, nom]) => {
      if (!existsSync(f)) return;
      const src = readFileSync(f, 'utf8');
      const i = src.indexOf(OBRE), j = src.indexOf(TANCA);
      let fora = i < 0 ? src : src.slice(0, i) + src.slice(j + TANCA.length);
      /* I sense el peu, que porta la seva classe i és generat igual. */
      const pi = fora.indexOf(P_OBRE), pj = fora.indexOf(P_TANCA);
      if (pi >= 0 && pj > pi) fora = fora.slice(0, pi) + fora.slice(pj + P_TANCA.length);
      /* No es prohibeix qualsevol `<nav>`: un índex de pàgina, una molla de
         pa i una fila d'enllaços del peu són `<nav>` i han de ser-ho. El que
         es prohibeix és **una segona barra del lloc**, i una barra del lloc es
         reconeix per dues coses: les classes de les tres que s'han substituït,
         o un `<nav>` amb més d'un desplegable a dins —que és la forma d'això i
         de res més. */
      const q = [];
      ['nav-links', 'tt-pagines', 'sos-nav', 'nav-burger', 'tt-nav', 'tn-gs'].forEach(c => {
        if (fora.includes(c)) q.push('.' + c);
      });
      /* El peu es busca al **marcatge**: una pàgina pot nomenar-lo al seu CSS
         per col·locar-lo (l'editor l'amaga a pantalla completa), i això no és
         un segon peu. */
      if (/class="[^"]*\btt-peu\b/.test(fora)) q.push('un segon .tt-peu');
      [...fora.matchAll(/<nav[\s\S]*?<\/nav>/g)].forEach(m => {
        const n = (m[0].match(/<summary/g) || []).length;
        if (n > 1) q.push(`un <nav> amb ${n} desplegables`);
      });
      if (q.length) propies.push(`${nom} (${q.join(', ')})`);
    });
    if (!propies.length) ok(`cap de les ${TOTES.length} pàgines declara una barra pròpia`);
    else bad(`${propies.length} pàgina(es) amb barra pròpia fora del bloc generat: ${propies.join(', ')}`
      + ' — dues barres a la mateixa pàgina són dues llistes de destins, i només una la vigila res');
  }

  /* 2 · Cap destí a dues portes. Un fitxer a dos grups és la barreja tornant:
     qui el busca no sap a quin calaix és i qui el mou en deixa una còpia. */
  {
    /* Per barra: la formació surt a les dues a posta, però dins de cada una
       un destí té una sola porta. */
    const dobles = [];
    let n = 0;
    [LLOC, SOS_GRUPS].forEach(gs => {
      const vist = new Map();
      gs.forEach(g => g.links.forEach(l => {
        const k = hrefDe(l[0]);
        vist.set(k, (vist.get(k) || []).concat(g.id));
      }));
      n += vist.size;
      dobles.push(...[...vist].filter(([, x]) => x.length > 1));
    });
    if (!dobles.length) ok(`els ${n} destins de les dues barres tenen una sola porta a cada barra`);
    else bad(`destins a més d'una porta: ${dobles.map(([k, gs]) => `${k} (${gs.join(' i ')})`).join(', ')}`);
  }

  /* 3 · La barra només fa servir tokens de la pell. La barra d'arrel feia
     servir `var(--white)`, `var(--accent-indigo)` i `var(--bg-panel)`, que són
     **àlies declarats només a les tres pàgines d'arrel**. Escrits a una pàgina
     del SOS no peten: deixen el text sense color, i això només ho veu qui obri
     aquella pàgina. */
  {
    const { PELL } = require('./build-pell.js');
    const declarats = new Set((PELL || []).map(t => t[0]));
    const usats = [...new Set([...(CSS + PEU_CSS).matchAll(/var\((--[a-z0-9-]+)/g)].map(m => m[1]))];
    const forasters = usats.filter(t => !declarats.has(t));
    if (!declarats.size) bad('no es poden llegir els tokens de la pell: la guarda 3 no mira res');
    else if (!forasters.length) ok(`els ${usats.length} tokens de la barra i el peu són tots de la pell`);
    else bad(`la barra fa servir tokens que la pell no declara: ${forasters.join(', ')}`
      + ' — a les pàgines que no els declaren no peta: deixa el text sense color');
  }

  /* 4 · Res de la barra per sota del terra. Les mides de la barra d'arrel eren
     .78rem, .65rem, .62rem i .7rem —12,5, 10,4, 9,9 i 11,2 px— i el terra del
     lloc són 15. Una mida escrita en `rem` a la barra se salta l'escala. */
  {
    const literals = [...(CSS + PEU_CSS).matchAll(/font-size:\s*(\.[0-9]+rem|[0-9.]+rem)/g)].map(m => m[1]);
    if (!literals.length) ok('cap mida de la barra ni del peu escrita a mà: totes surten de l\'escala');
    else bad(`la barra porta ${literals.length} mida(es) fora de l'escala: ${literals.join(', ')}`
      + ' — el terra del lloc és var(--t0), 15 px, i un rem literal se\'l salta');
  }

  /* ══ LA FRONTERA AMB L'ALTRA CASA ════════════════════════════════════════
     Les dues regles que impedeixen que la separació dels dos negocis es
     desfaci pàgina a pàgina, i que el 04/10/2026 va estar a punt de petar en
     silenci: s'anava a posar un 301 cap a molekulon.org per a `/molekulandia`,
     i **l'altra casa ja en té un cap aquí**. Dos fitxers correctes, cada un al
     seu repositori, i el navegador donant voltes. No ho veuria cap guarda
     d'aquesta casa, perquè la meitat de la regla viu a l'altra.

     La font és `knowledge/negoci/frontera-molekulon.md`, amb la revisió
     llegida escrita a dins. Un fitxer de prosa és una font pobra, i és la que
     hi ha: aquest entorn no arriba a l'altre domini i el seu repositori és un
     altre. El que el fa servir és això: **està llegit per una guarda**, i per
     tant no pot quedar vell sense que es noti. */
  {
    const F = join(SOS, 'knowledge', 'negoci', 'frontera-molekulon.md');
    if (!existsSync(F)) bad('no existeix knowledge/negoci/frontera-molekulon.md: '
      + 'la frontera amb l\'altra casa no es pot comprovar, i és on es fa el bucle');
    else {
      const doc = readFileSync(F, 'utf8');

      /* 5 · La porta de Molekulon porta a les pàgines que allà existeixen, i a
         cap altra. Un destí inventat no peta: dona un 404 amb el nostre
         logotip a la pàgina de l'altra casa. */
      /* El bloc `MOLEKULON-PAGINES` és una llista a posta, i no la taula de
         prosa que hi ha a sobre: una guarda que llegeix prosa es creu el que
         vol, i la primera versió d'això es va deixar cinc de les sis fora
         perquè una filera de taula no porta els separadors on jo els buscava. */
      const bloc = (doc.match(/MOLEKULON-PAGINES\n([\s\S]*?)```/) || [])[1] || '';
      const sevesDoc = bloc.split('\n').map(x => x.trim()).filter(x => x.startsWith('/'));
      const sevesMenu = GRUPS.flatMap(g => g.links.map(l => l[0])).filter(esFora)
        .map(h => h.replace(/^https?:\/\/[^/]+/, '') || '/');
      const inventades = sevesMenu.filter(c => !sevesDoc.includes(c));
      if (!sevesDoc.length) bad('frontera-molekulon.md no declara cap pàgina de l\'altra casa: la guarda 5 no mira res');
      else if (!inventades.length) ok(`els ${sevesMenu.length} destins de l'altra casa són dels ${sevesDoc.length} que declara la frontera`);
      else bad(`la porta de Molekulon porta a pàgines que la frontera no declara: ${inventades.join(', ')}`
        + ' — un destí inventat no peta: dona un 404 amb el nostre logotip a la casa del veí');

      /* 6 · I cap adreça que ells ens envien pot tornar-se a enviar cap allà.
         És el bucle, i és l'única d'aquestes guardes que mira `_redirects`. */
      const seusCapAqui = [...doc.matchAll(/^\/([a-z-]+)\s+https:\/\/teamtowershuma\.com/gm)].map(m => m[1]);
      const red = readFileSync(join(ARREL, '_redirects'), 'utf8');
      const bucles = seusCapAqui.filter(c =>
        new RegExp('^/(?:SOS/|sos/)?' + c + '(?:\\.html)?\\s+https?://(?:www\\.)?molekulon\\.org', 'm').test(red));
      if (!seusCapAqui.length) bad('frontera-molekulon.md no diu quines adreces ens envia l\'altra casa: la guarda 6 no mira res');
      else if (!bucles.length) ok(`cap de les ${seusCapAqui.length} adreces que ens envien torna cap allà: cap bucle`);
      else bad(`bucle de redireccions: ${bucles.map(c => '/' + c).join(', ')} — ells ens hi envien i nosaltres els hi tornem`);
    }
  }

  const totes = PAGINES.length;
  if (!fails) ok(`les ${totes} pàgines porten la barra declarada per a elles`);
  const soltes = PAGINES_LLOC.filter(p => PAGINES.indexOf(p) < 0);
  if (!soltes.length) ok(`${PAGINES_LLOC.length} pàgines del SOS porten la barra del lloc i ${PAGINES.length - PAGINES_LLOC.length} la del SOS`);
  else bad(`${soltes.join(', ')} és a PAGINES_LLOC i no a PAGINES: no porta cap barra`);
  const exc = Object.keys(EXCEPCIONS);
  const solapa = exc.filter(e => PAGINES.indexOf(e) >= 0);
  if (!solapa.length) ok(`i les ${exc.length} excepcions estan declarades amb el motiu: ${exc.join(', ')}`);
  else bad(`${solapa.join(', ')} és alhora excepció i pàgina amb menú`);
  /* Cap enllaç del menú pot apuntar a una pàgina que no existeix: un menú amb
     un forat és pitjor que un menú curt. */
  /* Cada grup diu on viuen els seus destins: els de `arrel: true` a la raíz
     del lloc i la resta a `SOS/`. Comprovar-los tots contra `SOS/` donava per
     morts els quatre de l'arrel, que existeixen. */
  /* Els destins són **absoluts** des del 04/10/2026 (`/SOS/x.html`), perquè el
     mateix marcatge val a l'arrel i a `/SOS/`. Es resolen contra la raíz del
     lloc, i una adreça que acaba en `/` és l'`index.html` d'aquella carpeta:
     `/SOS/` és un destí viu i comprovar-lo com a fitxer el donava per mort. */
  const fitxerDe = u => join(ARREL, u.replace(/#.*$/, '').replace(/^\//, '').replace(/\/$/, '/index.html'));
  /* Els destins de l'altra casa no es poden comprovar contra el disc —no són
     nostres— i la política de xarxa d'aquest entorn no hi arriba. El que **sí**
     es comprova és que siguin exactament les pàgines que `frontera-molekulon.md`
     diu que allà existeixen: la guarda de la frontera, més avall. */
  const morts = GRUPS.flatMap(g => g.links.map(l => hrefDe(l[0])))
    .concat([CTA[0], SOS_CTA[0]]).filter(u => !esFora(u))
    .filter(u => !existsSync(fitxerDe(u)));
  if (!morts.length) ok(`i els ${GRUPS.reduce((a, g) => a + g.links.length, 0) + 2} destins existeixen tots`);
  else bad(`el menú porta a pàgines que no hi són: ${morts.join(', ')}`);

  /* ── La taula d'eines per dinàmica ────────────────────────────────────
     Tres maneres de trencar-la, i cap peta sola. */
  const app = readFileSync(join(SOS, APP), 'utf8');
  const einesMortes = [...new Set(Object.values(EINES).map(e => e[0]))]
    .filter(h => !existsSync(join(SOS, h)));
  if (!einesMortes.length) ok(`i les ${Object.keys(EINES).length} eines per dinàmica van a un fitxer que existeix`);
  else bad(`eines que apunten a una pàgina que no hi és: ${einesMortes.join(', ')}`);
  /* Una clau que no és cap dinàmica no peta: senzillament, no s'ofereix mai. */
  const fantasma = Object.keys(EINES).filter(k => !new RegExp(`\\{id:'${k}',name:`).test(app));
  if (!fantasma.length) ok('i cada clau de la taula és una dinàmica del catàleg');
  else bad(`${fantasma.join(', ')} no és cap dinàmica de DYNAMICS: aquella eina no s'oferiria mai ` +
    'i ningú se n\'adonaria');
  /* I la que de debò importa: que l'aplicació la faci servir. El bloc pot estar
     al dia i la vista de projecte no llegir-lo — llavors l'app torna a ser el
     cul-de-sac que això ve a arreglar, amb les dades correctes a dins. */
  const llegeix = /getElementById\('sos-eines'\)/.test(app);
  const usa = (app.match(/einaDe\(/g) || []).length >= 2;
  const menu = /id="btnEines"/.test(app) && /openEines\(\)/.test(app);
  if (llegeix && usa && menu)
    ok('i l\'app la fa servir de debò: la llegeix, l\'ofereix a la vista de projecte i té entrada al menú');
  else bad('l\'app no fa servir la llista d\'eines' +
    (!llegeix ? ' (no llegeix el bloc sos-eines)' : '') +
    (!usa ? ' (la vista de projecte no crida einaDe)' : '') +
    (!menu ? ' (no hi ha entrada de menú que obri les eines)' : '') +
    ': el bloc pot ser correcte i l\'app seguir sent un cul-de-sac');

  console.log(fails ? `\n❌ ${fails} problema${fails === 1 ? '' : 's'} al menú. Arregla-ho amb:  node SOS/tools/build-nav.js`
    : '\n✅ Una sola arquitectura de menús, i tots els camins existeixen.');
  process.exit(fails ? 1 : 0);
}
console.log(`✅ Menú escrit a ${tocades} pàgina${tocades === 1 ? '' : 's'} de ${PAGINES.length}` +
  ` · barra del lloc amb ${LLOC.length} portes i barra del SOS amb ${SOS_GRUPS.length}`);
