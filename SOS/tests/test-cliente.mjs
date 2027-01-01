/* L'espai de client · /cliente/
   ─────────────────────────────────────────────────────────────────────────
   · **El compte** demana nom i correu i es queda al navegador.
   · **La resposta de la seva IA** omple les preguntes i qui hi ha al voltant,
     i el diagnòstic diu en paraules seves si el dibuix ja es pot fer.
   · **El dibuix s'obre dins de la pàgina** amb l'editor del mapa, i el que
     s'hi canvia torna a la fitxa (`desDe`).
   · **L'estructura de la web** surt del mateix motor (MotorWeb.disseny), en
     castellà, com un document cuidat: mai l'HTML del motor sense maquetar.
   · **L'enviament** és un sol POST al formulari `cliente-web`, i després el
     pas 2 queda marcat.
   · **Al mòbil** la pàgina no es desplaça de costat. */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';

const DIR = dirname(fileURLToPath(import.meta.url));
const ARREL = join(DIR, '..', '..');
const req = createRequire(import.meta.url);
const D = req('../lib/diagnosi-client.js'), MV = req('../lib/mapa-valor.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓ ' + m); } else { fail++; console.log('  ✗ ' + m); } };

console.log('\n══ diagnosi-client.js ══');
const pr = D.prompt({ org: 'La escuela', web: 'https://x.test', inicial: 'Quiero llenar los cursos' });
ok(D.PREGUNTES.every(p => pr.includes(p.q)), 'el texto para la IA lleva las ' + D.PREGUNTES.length + ' preguntas');
ok(!/zoho|crm|repositor|rol\b|flujo/i.test(pr + D.PREGUNTES.map(p => p.q + p.ej).join(' ')), 'sin palabras de dentro (Zoho, CRM, repositorio, rol, flujo)');
let err = ''; try { D.llegeix('hola'); } catch (e) { err = e.message; }
ok(/llaves/.test(err), 'una respuesta sin JSON da un error que se entiende');
const dib = D.dibuix(D.mapa({ casa: 'La <casa>', alrededor: [{ quien: 'Alumnos', meDa: 'la matrícula', meDaEs: 'tangible', leDoy: 'confianza', leDoyEs: 'intangible' }] }), { flux: f => f.mena === 'intangible' ? 'x-i' : '' });
ok(/^<svg/.test(dib) && !/<casa>/.test(dib) && /La &lt;casa&gt;/.test(dib) && (dib.match(/<line /g) || []).length === 2 && / x-i"/.test(dib),
  'el dibujo del mapa: un SVG escapado, una flecha por sentido y la mirada como clase');

const CV = D.cervell({ casa: 'La escuela', org: 'Escuela "Sol"', inicial: 'Llenar los cursos', respuestas: { objetivo: 'Llenar los cursos' }, nivel: 'Una página',
  alrededor: [{ quien: 'Alumnos', meDa: 'la matrícula', meDaEs: 'tangible', leDoy: 'confianza', leDoyEs: 'intangible' }], marca: { lema: 'Profes que enseñan' },
  decisiones: [{ data: '2026-11-02T10:00:00Z', que: 'Aceptado (nuevo): Antiguos alumnos' }], pendents: ['¿Quién te avala?'] },
  { llengua: 'es', capes: ['extranet'], eines: 'Su web hoy: Wix\n· Un CRM (tus clientes y contactos): Holded · API: Sí', salut: { falten: [{ diu: 'Falta lo que no se paga' }] }, data: '2026-11-02' });
const cvN = CV.map(f => f.nom), cvF = n => (CV.find(f => f.nom === 'cerebro/' + n) || {}).text || '';
ok(CV.every(f => f.nom.startsWith('cerebro/')) && !cvN.some(n => /cervell\.json$/.test(n)) && ['mapa-real.json', 'configuracio.json', 'marca.json', 'encargo.md', 'herramientas.md', 'decisiones.md', 'preguntas-abiertas.md', 'LEEME.md'].every(n => cvN.includes('cerebro/' + n)),
  'el cerebro del proyecto: solo la carpeta cerebro/, sin cervell.json (lo pone el kit)');
ok(JSON.stringify(JSON.parse(cvF('mapa-real.json'))) === JSON.stringify(D.mapa({ casa: 'La escuela', org: 'Escuela "Sol"', inicial: 'Llenar los cursos', respuestas: { objetivo: 'Llenar los cursos' }, alrededor: [{ quien: 'Alumnos', meDa: 'la matrícula', meDaEs: 'tangible', leDoy: 'confianza', leDoyEs: 'intangible' }] })),
  'mapa-real.json es el mismo mapa que abre el editor y lee la plantilla de la web');
/* El nom i l'abast del mapa (02/11/2026): global o zoom en una àrea. */
const mz = D.mapa({ casa: 'Cursos de verano', org: 'Escuela Sol', alcance: 'zoom', area: 'Los cursos de verano', alrededor: [] });
ok(mz.nom === 'Escuela Sol' && mz.zoom === 'Los cursos de verano' && !('zoom' in D.mapa({ org: 'Escuela Sol' })) && !('nom' in D.mapa({})),
  'el mapa lleva el nombre de la organización y, si es un zoom, de qué área');
ok(/Mapa: zoom en Los cursos de verano/.test(D.resum({ org: 'Escuela Sol', alcance: 'zoom', area: 'Los cursos de verano' })) && /Mapa: global/.test(D.resum({}))
  && /zoom en un área|solo de un área.*Los cursos/.test(D.prompt({ alcance: 'zoom', area: 'Los cursos de verano' }, 'es')),
  'a la casa y a la IA les llega si el mapa es global o un zoom');
ok(/Holded · API: Sí/.test(cvF('herramientas.md')) && /2026-11-02 · Aceptado/.test(cvF('decisiones.md')) && /¿Quién te avala\?/.test(cvF('preguntas-abiertas.md')) && /Falta lo que no se paga/.test(cvF('preguntas-abiertas.md')),
  'con sus herramientas, sus decisiones fechadas y lo que queda por hablar');
ok(/--nom "Escuela Sol"/.test(cvF('LEEME.md')) && JSON.parse(cvF('configuracio.json')).capes[0] === 'extranet', 'y cómo abrirlo con el kit del cerebro');

const RESPOSTA = 'Aquí lo tienes:\n```json\n' + JSON.stringify({
  respuestas: { objetivo: 'Llenar los cursos intensivos del año que viene', quien: 'Gente que quiere enseñar español', llegan: 'Google y antiguos alumnos', aliados: 'Formadores y una asociación', despues: 'Encuentran trabajo y nos recomiendan', preguntan: 'Fechas y si el título sirve fuera', tiempo: 'Contestar correos', webHoy: '?' },
  alrededor: [
    { quien: 'Quien quiere ser profesor', me_da: 'la matrícula', me_da_es: 'se paga', le_doy: 'el curso y el título', le_doy_es: 'se paga' },
    { quien: 'Quien aprende español', me_da: 'práctica real para los futuros profesores', me_da_es: 'gratis', le_doy: 'clases a buen precio', le_doy_es: 'se paga' },
    { quien: 'Quien contrata profesores', me_da: 'ofertas de trabajo', me_da_es: 'gratis', le_doy: 'profesores bien formados', le_doy_es: 'gratis' },
    { quien: 'Quien avala el título', me_da: 'el reconocimiento', me_da_es: 'gratis', le_doy: 'la cuota de socio', le_doy_es: 'se paga' },
    { quien: 'Quien me recomienda', me_da: 'alumnos nuevos', me_da_es: 'gratis', le_doy: 'una comunidad de antiguos alumnos', le_doy_es: 'gratis' },
    { quien: 'Formadores', me_da: 'las clases', me_da_es: 'se paga', le_doy: 'el sueldo', le_doy_es: 'se paga' }
  ] }) + '\n```';
const j = D.llegeix(RESPOSTA);
ok(Object.keys(j.respuestas).length === 7 && j.alrededor.length === 6, 'la respuesta de la IA da 7 respuestas (el «?» no cuenta) y 6 personas');
const m = D.mapa(Object.assign({ casa: 'Equipo de formación' }, j));
ok(m.roles.length === 7 && m.pairs.length === 6 && m.roles[0] === 'Equipo de formación', 'el mapa: el centro y seis más, con anada i tornada');
ok(D.revisa(m, MV).llest, 'ese mapa pasa las reglas duras: ' + D.revisa(m, MV).punts.filter(x => !x.ok).map(x => x.diu).join(' · '));

const srv = await serve(ARREL, 0), URL_ = 'http://127.0.0.1:' + srv.address().port + '/cliente/index.html';
const b = await chromium.launch(Object.assign({ args: ['--no-sandbox'] },
  process.env.SOS_CHROMIUM ? { executablePath: process.env.SOS_CHROMIUM } : {}));
/* Les proves de la pàgina sencera la miren sense el pas a pas (16/11/2026);
   el pas a pas té les seves al final. */
const nouCtx = b.newContext.bind(b);
b.newContext = async (o = {}) => {
  const { guia, pantalles, ...op } = o; const c = await nouCtx(op);
  if (!guia) await c.addInitScript(() => { try { localStorage.setItem('tt.guia', 'off'); } catch (e) { /* res */ } });
  /* Des del 24/11/2026 la pàgina sencera va en pantalles (SOS/lib/pantalla.js).
     Les proves del que fa cada camp la miren sense el motor (la pàgina «de
     sempre», que és com queda si el motor no carrega); les pantalles i la
     barra de qui ets tenen les seves al final. */
  if (!pantalles) await c.addInitScript(() => { document.addEventListener('readystatechange', () => { if (document.readyState === 'interactive' && document.body) document.body.removeAttribute('data-pantalla'); }); });
  return c;
};

for (const [nom, vp] of [['mòbil', { width: 375, height: 800 }], ['escriptori', { width: 1280, height: 900 }]]) {
  console.log('\n══ /cliente/ · ' + nom + ' ══');
  const ctx = await b.newContext({ viewport: vp });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  let enviat = null;
  await p.route('**/', r => { if (r.request().method() === 'POST') { enviat = r.request().postData(); r.fulfill({ status: 200, body: 'ok' }); } else r.continue(); });
  await p.goto(URL_);
  ok(await p.locator('#cl-preguntes textarea').count() === D.PREGUNTES.length, 'las ' + D.PREGUNTES.length + ' preguntas');
  ok(await p.locator('#cl-nivells input[type=radio]').count() === 4, 'los cuatro niveles de web, para elegir');
  ok(await p.locator('#enviar .pr-p').count() === 7, 'los siete pasos de lo que viene después');

  await p.click('#cl-envia');
  ok(enviat === null && /cuenta/.test(await p.textContent('#cl-envia-r')), 'sin cuenta no se envía nada');
  await p.fill('#cl-nom', 'María Prueba'); await p.fill('#cl-mail', 'maria@example.test'); await p.fill('#cl-org', 'Escuela de prueba');
  await p.click('#cl-crea');
  ok(/Hola, María/.test(await p.textContent('#cl-compte')), 'la cuenta saluda por el nombre');
  await p.fill('#cl-inicial', 'Formo profesores de español y quiero llenar los cursos');
  ok((await p.textContent('#cl-prompt')).includes('Formo profesores'), 'el texto para la IA lleva lo que ha escrito');
  await p.fill('#cl-retorn', RESPOSTA); await p.click('#cl-omple');
  ok(await p.inputValue('#cl-p-objetivo') === j.respuestas.objetivo, 'la respuesta de su IA rellena las preguntas');
  ok(await p.locator('#cl-files .fila').count() === 6, 'y las seis personas de alrededor');
  await p.fill('#cl-casa', 'Equipo de formación');
  ok(await p.locator('#cl-salut li:not(.ok)').count() === 0, 'el diagnóstico dice que ya se puede dibujar');

  ok(await p.isVisible('#cl-man-form') && await p.isVisible('#cl-man-dib'), 'el paso 1 deja elegir: con preguntas o dibujándolo');
  await p.click('#cl-man-dib');
  await p.waitForFunction(() => { const w = document.getElementById('cl-ed-marc').contentWindow; return w && w.__VS_ED && w.__VS_ED.exporta().roles.length > 1; }, null, { timeout: 20000 });
  const fr = p.frames().find(f => /vna-suport/.test(f.url()));
  ok(p.url().split('#')[0] === URL_ && await p.isVisible('#cl-ed'), 'el dibujo se abre dentro de la página, sin salir de ella');
  const ple = await p.evaluate(() => { const r = document.getElementById('cl-ed').getBoundingClientRect(); return r.top === 0 && r.left === 0 && Math.round(r.width) === innerWidth && Math.round(r.height) === innerHeight && document.body.classList.contains('ed-obert'); });
  ok(ple, 'y a pantalla completa');
  await fr.waitForFunction(() => document.documentElement.lang === 'es', null, { timeout: 10000 });
  await fr.waitForTimeout(300);
  const vist = await fr.evaluate(() => {
    const ed = document.getElementById('editor'), fora = ['header.cap', '#pre', '#escrit', '.tt-peu'].filter(q => (document.querySelector(q) || {}).offsetParent);
    return { fora: fora.length, nav: !!(document.querySelector('body > nav') || {}).offsetParent, txt: ed.innerText };
  });
  ok(!vist.fora && !vist.nav, 'solo el mapa: sin la web ni el texto que explica el método');
  const ca = vist.txt.match(/\b(rols|lliurament|lliuraments|Afegeix|Seleccionat|Clica|Desfés|Pantalla completa|tornades|Res triat|Llista)\b/);
  ok(!ca, 'el editor sale en castellano' + (ca ? ': queda «' + ca[0] + '»' : ''));
  ok((await fr.evaluate(() => window.__VS_ED.exporta().roles.length)) === 7, 'el editor tiene el dibujo de la ficha (el centro y seis más)');
  await fr.evaluate(() => window.__VS_ED.flux('Quien me recomienda', 'Quien quiere ser profesor', 'intangible', 'confianza'));
  /* Sin botón de guardar: el cambio del editor llega solo a la ficha. */
  await p.waitForFunction(() => { const f = JSON.parse(localStorage.getItem('tt.cliente.v1') || '{}'); return f.extra && f.extra.pairs.some(x => x[0] === 'Quien me recomienda' && x[3] === 'confianza'); }, null, { timeout: 8000 }).catch(() => {});
  const fitxa = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')));
  ok(fitxa.alrededor.length === 6 && fitxa.extra && fitxa.extra.pairs.some(x => x[0] === 'Quien me recomienda' && x[3] === 'confianza'), 'lo que cambia en el editor vuelve solo a la ficha, sin guardar, también lo que pasa entre los demás');
  await fr.evaluate(() => window.__VS_ED.rol('Quien publica reseñas'));
  await fr.evaluate(() => window.__VS_ED.flux('Quien publica reseñas', 'Equipo de formación', 'intangible', 'opiniones'));
  await p.waitForFunction(() => [...document.querySelectorAll('#cl-files .fila input')].some(i => i.value === 'Quien publica reseñas'), null, { timeout: 8000 }).catch(() => {});
  ok(await p.evaluate(() => [...document.querySelectorAll('#cl-files .fila input')].some(i => i.value === 'Quien publica reseñas')), 'quien añades en el dibujo aparece como fila del formulario mientras dibujas');
  await fr.evaluate(() => window.__VS_ED.esborra('Quien publica reseñas'));
  await p.waitForFunction(() => ![...document.querySelectorAll('#cl-files .fila input')].some(i => i.value === 'Quien publica reseñas'), null, { timeout: 8000 }).catch(() => {});
  ok(await p.locator('#cl-files .fila').count() === 6, 'y las filas siguen ahí');
  await p.click('#cl-ed-avz');
  await p.waitForFunction(() => { const f = document.getElementById('cl-ed-marc'); return /[?&]ple\b/.test(f.contentWindow.location.search) && f.contentWindow.document.readyState === 'complete' && f.contentWindow.__VS_ED && f.contentWindow.__VS_ED.exporta().roles.length > 1; }, null, { timeout: 20000 });
  const fr2 = p.frames().find(f => /vna-suport/.test(f.url()));
  ok(await fr2.evaluate(() => window.__VS_ED.exporta().pairs.some(x => x[3] === 'confianza' || x[5] === 'confianza')) && await fr2.evaluate(() => !!(document.querySelector('.ed-modes') || {}).offsetParent),
    'la vista avanzada abre el editor entero con el mismo dibujo');
  ok(await fr2.evaluate(() => !(document.querySelector('header.cap') || {}).offsetParent && !(document.querySelector('body > nav') || {}).offsetParent && !(document.querySelector('.tt-peu') || {}).offsetParent),
    'y sin la web alrededor: ni la barra, ni la cabecera, ni el pie dentro del marco');
  await p.click('#cl-ed-tanca');
  ok(!(await p.isVisible('#cl-ed')) && !(await p.evaluate(() => document.body.classList.contains('ed-obert'))), 'el editor se cierra y vuelves al formulario');

  await p.fill('#cl-casa', '');
  /* Con el dibujo empezado, un modelo no lo pisa: enseña quién suele estar, para añadirlos uno a uno. */
  const filesAbans = await p.locator('#cl-files .fila').count();
  /* Elegido un modelo, la lista se pliega (24/11/2026): se vuelve a abrir tocando su título. */
  const obreModels = async () => { if (!(await p.evaluate(() => document.querySelector('#cl-models-d').open))) await p.click('#cl-models-d > summary'); };
  await p.click('#cl-models button:has-text("Educación")');
  ok(await p.isVisible('#cl-rols') && /Quién suele estar en «.*Educación/.test(await p.textContent('#cl-rols h3')) && await p.locator('#cl-files .fila').count() === filesAbans,
    'con el dibujo empezado, un modelo enseña quién suele estar y no toca nada');
  const rolsMod = await p.$$eval('#cl-rols .model-xips button', bs => bs.map(b => [b.textContent, b.getAttribute('aria-pressed')]));
  const primerNou = rolsMod.find(r => r[1] === 'false');
  await p.click('#cl-rols .model-xips button[aria-pressed="false"] >> nth=0');
  ok(await p.locator('#cl-files .fila').count() === filesAbans + 1 && await p.getAttribute('#cl-rols .model-xips button:has-text("' + primerNou[0].slice(2) + '")', 'aria-pressed') === 'true',
    'cada persona del modelo se añade sola, con lo que suele dar y recibir, y queda marcada (' + primerNou[0] + ')');
  ok(await p.locator('#cl-rols button:has-text("que faltan")').count() === 1, 'y las que faltan, de golpe');
  ok(await p.locator('#cl-oficis button').count() === 14, 'también los catorce oficios de pymes y autónomos');
  p.once('dialog', d => d.accept());
  await p.click('#cl-rols button:has-text("Cambiar todo por este modelo")');
  ok(await p.inputValue('#cl-casa') === 'Formadores/as' && await p.locator('#cl-files .fila').count() === 5,
    'un modelo del SOS (Educación) rellena el centro y quién está alrededor, en castellano, con sus antiguos alumnos');
  ok(await p.getAttribute('#cl-models button:has-text("Educación")', 'aria-pressed') === 'true', 'y queda marcado el modelo elegido');
  /* Los catorce sectores de la Matriu (SECTORS de models-mapa.js), con el mismo botón. */
  ok(await p.locator('#cl-sectors button').count() === 14, 'y también los catorce sectores de la Matriu');
  ok(!(await p.evaluate(() => document.querySelector('#cl-models-d').open)) && await p.isVisible('#cl-rols'), 'elegido el modelo, la lista se pliega y debajo queda quién suele estar');
  await obreModels();
  await p.click('#cl-sectors button:has-text("Vivienda asequible")');
  p.once('dialog', d => d.accept());
  await p.click('#cl-rols button:has-text("Cambiar todo por este modelo")');
  const vals = await p.$$eval('#cl-files input', xs => xs.map(x => x.value).join(' · '));
  ok(await p.inputValue('#cl-casa') === 'Formadores/as' && await p.locator('#cl-files .fila').count() >= 3
    && /Financiación ética|Unidades de convivencia/.test(vals) && !/Educación|Alumnado/.test(vals),
    'un sector (vivienda) cambia quién está alrededor, en castellano, y respeta tu centro');
  p.once('dialog', d => d.accept());
  await obreModels();
  await p.click('#cl-models button:has-text("Educación")');
  await p.fill('#cl-casa', 'Equipo de formación');
  await p.fill('#cl-retorn', RESPOSTA); await p.click('#cl-omple');

  /* De qui és el mapa i què abasta: el nom de l'organització i global o zoom. */
  await p.fill('#cl-org', 'Escuela de prueba');
  const avA = parseInt(await p.textContent('#cl-avanc-n'), 10);
  await p.click('#cl-alcance [data-alc="zoom"]');
  const zoomSenseArea = !(await p.locator('#cl-area-c').isHidden()) && parseInt(await p.textContent('#cl-avanc-n'), 10) === avA - 5;
  await p.fill('#cl-area', 'Los cursos de verano');
  ok(zoomSenseArea && parseInt(await p.textContent('#cl-avanc-n'), 10) === avA && /Escuela de prueba/.test(await p.textContent('#cl-mapa-tit')) && /zoom en Los cursos de verano/.test(await p.textContent('#cl-mapa-tit'))
    && await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('tt.cliente.v1')); return s.alcance === 'zoom' && s.area === 'Los cursos de verano' && s.org === 'Escuela de prueba'; }),
    'el mapa lleva el nombre de la organización y si es global o un zoom en un área (con su título y su paso del avance)');
  await p.click('#cl-alcance [data-alc="global"]');
  ok(await p.locator('#cl-area-c').isHidden() && /mapa global/.test(await p.textContent('#cl-mapa-tit')), 'y vuelve a global sin perder el nombre');

  /* L'avanç (02/11/2026): puja amb el dibuix i amb la web triada, i cada fita és un enllaç. */
  const av0 = parseInt(await p.textContent('#cl-avanc-n'), 10);
  await p.check('#cl-n-conectada', { force: true });
  const av1 = parseInt(await p.textContent('#cl-avanc-n'), 10);
  ok(av0 > 0 && av1 === av0 + 10 && await p.locator('#cl-avanc li a[href^="#"]').count() === 10 && /%/.test(await p.textContent('#cl-avanc-p')),
    'el avance sube con el dibujo y con la web elegida (' + av0 + ' → ' + av1 + ' %), y cada paso lleva adonde se hace');
  await p.check('#cl-automatiza');
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')).automatiza)) === true, 'la opción «que lo que se repite vaya solo» queda en la ficha');
  await p.click('#cl-boceto');
  await p.waitForSelector('#cl-estructura .e-pag', { timeout: 15000 });
  /* La estructura de su web (l'Àlvar, 04/11/2026): nunca una web sin maquetar; el plan, como documento cuidado. */
  const est = await p.textContent('#cl-estructura');
  ok(await p.locator('#cl-marc').count() === 0 && await p.locator('#cl-estructura .e-pag').count() >= 4 && /Para Quien quiere ser profesor/.test(est) && /Inicio/.test(est),
    'la vista de su web es su estructura, como un documento: cada página, para quién es y qué consigue (nunca HTML sin maquetar)');
  ok(/En el pie/.test(est) && /Aviso legal y privacidad/.test(est) && !/maria@example\.test/.test(est), 'con el pie y su aviso legal, y sin su correo a la vista');
  const nMenu = await p.locator('#cl-estructura .e-menu a').count();
  ok(nMenu >= 4 && await p.locator('#cl-pags button').count() === nMenu, 'el menú de su web, y un botón para ir a cada página (' + nMenu + ')');
  await p.click('#cl-pags button:nth-child(2)');
  ok(await p.getAttribute('#cl-pags button:nth-child(2)', 'aria-pressed') === 'true', 'el botón lleva a esa página de la estructura');
  await p.check('#cl-capes [data-capa="extranet"]', { force: true });
  await p.check('#cl-capes [data-capa="intranet"]', { force: true });
  await p.waitForFunction(() => /intranet/.test((document.querySelector('#cl-estructura .e-pie') || {}).textContent || ''), null, { timeout: 15000 });
  ok(true, 'con la intranet, la entrada de su equipo sale en el pie');
  ok(/páginas/.test(await p.textContent('#cl-estructura .e-xifres')) && /estructura de tu web/.test(await p.textContent('#cl-boceto-r')), 'la estructura sale en castellano, con sus cifras');

  const ample = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(ample[0] <= ample[1], 'sin desplazamiento horizontal (' + ample[0] + ' ≤ ' + ample[1] + ')');

  /* Tu mapa y tu web, en vivo: el panel de al lado (a pantalla entera en el móvil). */
  await p.click('#cl-viu-b');
  ok(await p.isVisible('#cl-viu') && await p.locator('#cl-viu-svg svg .mv-n').count() >= 6 && await p.locator('#cl-viu-svg .mv-casa text').textContent() === 'Equipo de formación',
    'el panel en vivo abre por tu mapa: tú en el centro y quién está alrededor');
  ok(await p.locator('#cl-viu-mapa [data-l]').count() === 3 && !(await p.textContent('#cl-viu')).match(/sector|Vivienda|Matriu/i), 'tres miradas de tu propio mapa, sin sectores ni otros mapas');
  await p.click('#cl-viu-mapa [data-l="vuelta"]');
  ok(/relaciones tienen ida y vuelta/.test(await p.textContent('#cl-viu-diu')), 'la mirada «Ida y vuelta» dice cuántas relaciones aguantan');
  await p.click('#cl-viu-mapa [data-l="solo"]');
  ok(/las puede preparar una máquina/.test(await p.textContent('#cl-viu-diu')), 'y «Lo que puede ir solo», lo que prepara una máquina');
  await p.fill('#cl-casa', 'Escuela de profes');
  await p.waitForFunction(() => /Escuela de profes/.test(document.getElementById('cl-viu-svg').textContent), null, { timeout: 3000 });
  ok(true, 'lo que escribes en la página se ve en el mapa al momento');
  await p.click('#cl-viu-t-web');
  await p.waitForFunction(() => document.getElementById('cl-viu-boceto').contains(document.getElementById('cl-estructura')) && !document.getElementById('cl-marc-caixa').hidden, null, { timeout: 15000 });
  await p.click('#cl-viu-estils button:has-text("Clásico")');
  await p.waitForFunction(() => /Palatino|Georgia/.test(document.getElementById('cl-estructura').style.fontFamily) && document.getElementById('cl-estructura').classList.contains('recta'), null, { timeout: 5000 });
  ok(await p.getAttribute('#cl-viu-estils button:has-text("Clásico")', 'aria-pressed') === 'true', 'en «Mi web», un estilo de serie cambia la letra, el color y las esquinas de la estructura al momento');
  const mc = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')).marca);
  ok(mc.color === '#1e3a8a' && mc.forma === 'recta', 'y queda en tu marca');
  await p.click('#cl-viu-tanca');
  ok(await p.isHidden('#cl-viu') && await p.evaluate(() => document.getElementById('web').contains(document.getElementById('cl-estructura'))), 'al cerrar, la estructura vuelve a su sitio (paso 5)');
  await p.fill('#cl-casa', 'Equipo de formación');

  await p.click('#cl-envia');
  ok(enviat === null && /privacidad/.test(await p.textContent('#cl-envia-r')), 'sin la casilla de privacidad no se envía nada');
  await p.check('#cl-priv');
  await p.click('#cl-envia');
  await p.waitForFunction(() => /Enviado/.test(document.getElementById('cl-envia-r').textContent), null, { timeout: 5000 });
  const q = new URLSearchParams(enviat || '');
  ok(q.get('form-name') === 'cliente-web' && q.get('mail') === 'maria@example.test' && /Mapa \(JSON\)/.test(q.get('resum')) && q.get('nivel') === 'La web conectada' && q.get('capas') === 'web pública, extranet, intranet' && /^Aceptada el \d{4}-/.test(q.get('privacidad')), 'un solo POST al formulario cliente-web, con el mapa, el nivel y la fecha de la casilla de privacidad');
  ok(await p.getAttribute('#pas-leemos', 'aria-current') === 'step', 'después de enviar, el paso 2 queda marcado');
  await p.reload();
  ok(await p.inputValue('#cl-p-objetivo') === j.respuestas.objetivo && await p.getAttribute('#pas-leemos', 'aria-current') === 'step', 'al volver, todo sigue ahí');
  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await ctx.close();
}

/* La IA que ponemos nosotros: las funciones (pule-mapa, identitat) se prueban
   en test-pule-mapa.mjs; aquí, la experiencia, con respuestas simuladas. */
console.log('\n══ /cliente/ · la IA ══');
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const pets = []; let enviat = null;
  const SES = Buffer.from(JSON.stringify({ via: 'correu', id: 'mail:x', nom: 'María Prueba', exp: Date.now() + 1e9 })).toString('base64url') + '.firma';
  await p.route('**/.netlify/functions/identitat', r => {
    if (r.request().method() === 'POST') { pets.push(['id', JSON.parse(r.request().postData())]); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ estat: 'fet', sessio: SES, nom: 'María Prueba', via: 'correu' }) }); }
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ vies: ['correu', 'github'] }) });
  });
  let volta = 0;
  await p.route('**/.netlify/functions/pule-mapa', async r => {
    if (r.request().method() === 'GET') return r.fulfill({ status: 200, contentType: 'application/json', body: '{"actiu":true}' });
    const c = JSON.parse(r.request().postData()); pets.push(['ia', c]); volta++;
    await new Promise(x => setTimeout(x, 400));
    const res = c.pas === 'programes' ? { programes: [{ nom: 'Curso FELE Intensivo', perQui: 'Quien empieza a dar clases', durada: '4 semanas', modalitat: 'Presencial', dates: ['2 febrero', '6 abril'], places: '8 por grupo', certificat: '', preu: '', resum: 'El curso más completo.', url: '/cursos', enllac: '' }] }
      : c.pas === 'pagines' ? { pagines: [{ url: '/', quien: 'Quien quiere ser profesor', porque: 'Es la portada que ven primero.' }, { url: '/cursos', quien: '', porque: 'Habla de todo a la vez.' }],
        falta: [{ quien: 'Antiguos alumnos', falta: 'Que pueden recomendar la escuela y volver a formarse.' }] }
      : c.pas === 'web'
      ? { lema: 'Formamos a los profesores que las escuelas buscan', presentacion: 'Cursos intensivos en Barcelona.', secciones: [{ quien: 'Quien quiere ser profesor', nombre: 'Futuros profes', intro: 'Aquí empieza tu camino como profesor de español.' }] }
      : { resumen: 'Tu red se apoya en la confianza de quien ya ha pasado por aquí.', preguntas: [{ pregunta: '¿Quién te recomienda más?', opciones: ['Antiguos alumnos', 'Escuelas', 'Colegas'], varias: true }, { pregunta: '¿Qué te dan tus antiguos alumnos?', opciones: [], varias: false }], pregunta: '¿Quién te recomienda más?',
          salut: { abans: { punts: 57, falten: [{ id: 'menes', diu: 'Falta lo que no se paga: confianza, recomendaciones, ideas. Al menos un tercio de lo que va y viene' }] }, despres: { punts: 86, falten: [] } },
          sugerencias: [{ tipo: 'nuevo', fila: -1, quien: 'Antiguos alumnos', meDa: 'recomendaciones', meDaEs: 'intangible', leDoy: 'comunidad', leDoyEs: 'intangible', porque: 'Suelen traer a otros.' },
            { tipo: 'cambia', fila: 0, quien: 'Quien quiere ser profesor', meDa: 'la matrícula del curso', meDaEs: 'tangible', leDoy: 'el curso FELE', leDoyEs: 'tangible', porque: 'Más concreto.' },
            { tipo: 'quita', fila: 5, quien: '', meDa: '', meDaEs: 'tangible', leDoy: '', leDoyEs: 'tangible', porque: 'Es parte de tu equipo.' }] };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ estat: 'fet', pas: c.pas, resultat: res, voltes: volta, queda: 100 - 8 * volta, usd: 0.04 * volta }) });
  });
  /* «Leemos tu web» (llegeix-web-background.mjs): 202 de seguida, y la lectura llega per la fitxa. */
  let lect = null; const llig = [];
  await p.route('**/.netlify/functions/llegeix-web-background', r => {
    const c = JSON.parse(r.request().postData()); llig.push(c); lect = { estat: 'llegint', si: { data: new Date().toISOString() } };
    setTimeout(() => { lect = { estat: 'fet', si: lect.si, foto: { tipus: 'sos-foto-web', v: 1, origen: 'https://escuela.example', data: '2026-10-27',
      pagines: [{ url: '/cursos', titol: 'Cursos', descripcio: '', h1: 'Cursos FELE 2027', text: '# Cursos FELE 2027', menu: 1 }, { url: '/', titol: 'Escuela ELE', descripcio: '', h1: 'Formamos profesores', text: '# Formamos profesores [correu]', menu: 0 },
        { url: '/blog/viejo', titol: 'Un post viejo', descripcio: '', h1: '', text: '', menu: null }] } }; }, 800);
    r.fulfill({ status: 202, body: '' });
  });
  /* Su ficha, con su cuenta (fitxa.mjs): un magatzem en memòria, com el de Blobs. */
  let desada = null;
  await p.route('**/.netlify/functions/fitxa', r => {
    const c = JSON.parse(r.request().postData()); pets.push(['fitxa', c]);
    if (c.foto) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(lect ? { estat: 'foto', lectura: lect } : { estat: 'cap' }) });
    if (c.esborra) desada = null; else if (c.fitxa) desada = Object.assign({}, c.fitxa, { actualitzada: new Date().toISOString() });
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(c.esborra ? { estat: 'esborrada' } : c.fitxa ? { estat: 'desada', actualitzada: desada.actualitzada } : desada ? { estat: 'fet', fitxa: desada } : { estat: 'cap' }) });
  });
  const ia = () => pets.filter(x => x[0] === 'ia'), fx = () => pets.filter(x => x[0] === 'fitxa');
  let prop = 'cap';
  await p.route('**/.netlify/functions/proposta', r => { pets.push(['prop', JSON.parse(r.request().postData())]);
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(prop === 'cap' ? { estat: 'cap' } : { estat: 'fet', proposta: { titol: 'Mapa de valor + web', linies: [{ que: 'Sesión de mapa', nivell: 3, hores: 1.5, import: 120 }], total: 950, iva: false, nota: '', valida: '', actualitzada: '2026-10-22' } }) }); });
  await p.route('**/', r => { if (r.request().method() === 'POST') { enviat = r.request().postData(); r.fulfill({ status: 200, body: 'ok' }); } else r.continue(); });
  await p.goto(URL_);
  await p.waitForSelector('#cl-ia:not([hidden])', { timeout: 5000 });
  ok(await p.locator('#cl-ia a:has-text("Con GitHub")').getAttribute('href') === '/.netlify/functions/identitat?via=github' && await p.locator('#cl-ia button:has-text("Con mi correo")').count() === 1,
    'antes de usar la IA, eliges cómo identificarte: GitHub o tu correo');
  ok(!(await p.isVisible('#cl-ia-pule')), 'sin identificarte, no hay botón de IA');
  await p.click('#cl-ia button:has-text("Con mi correo")');
  ok(!pets.length, 'sin la casilla de privacidad no se identifica');
  await p.check('#cl-ia [data-ia="priv"]');
  await p.click('#cl-ia button:has-text("Con mi correo")');
  ok(!pets.length && /cuenta/.test(await p.evaluate(() => location.hash)), 'con el correo, primero la cuenta del paso 1');
  await p.fill('#cl-nom', 'María Prueba'); await p.fill('#cl-mail', 'maria@example.test'); await p.click('#cl-crea');
  await p.fill('#cl-retorn', RESPOSTA); await p.click('#cl-omple'); await p.fill('#cl-casa', 'Equipo de formación');
  await p.check('#cl-ia [data-ia="priv"]');
  await p.click('#cl-ia button:has-text("Con mi correo")');
  await p.waitForSelector('#cl-ia-pule:not([hidden])', { timeout: 5000 });
  ok(pets[0][1].mail === 'maria@example.test' && pets[0][1].privacitat === true, 'se identifica con el correo de su cuenta y la casilla');
  ok(/Hola, María Prueba · con tu correo/.test(await p.textContent('#cl-ia [data-ia="sessio"]')) && /Hola, María Prueba/.test(await p.textContent('#cl-ia-web [data-ia="sessio"]')), 'saluda, y la sesión vale también para los textos de la web');

  await p.click('#cl-ia-pule');
  ok(await p.locator('#cl-ia .ia-esq').count() === 3 && /Leyendo|Buscando|Pensando|Poniéndolo/.test(await p.textContent('#cl-ia .ia-pensant p')), 'mientras piensa: tarjetas que brillan y lo que está haciendo');
  await p.waitForSelector('#cl-ia .ia-prop', { timeout: 5000 });
  const c1 = ia()[0][1];
  ok(c1.pas === 'mapa' && c1.sessio === SES && c1.dades.alrededor.length === 6 && c1.dades.casa === 'Equipo de formación', 'manda su dibujo con la sesión');
  ok(c1.dades.model && c1.dades.model.pairs.length > 5 && c1.dades.model.pairs.some(p => p[1] === 'Equipo de formación' || p[0] === 'Equipo de formación') && /Educación|formación/i.test(c1.dades.model.nom), 'y el modelo que encaja (' + (c1.dades.model && c1.dades.model.nom) + '), con su centro: la IA arranca de ahí');
  ok(await p.locator('#cl-ia .ia-prop').count() === 3 && /confianza/.test(await p.textContent('#cl-ia .ia-resum')), 'tres propuestas y lo que ve de su red');
  ok(await p.locator('#cl-ia .ia-prop[data-tipo="cambia"] del').count() > 0 && await p.locator('#cl-ia .ia-prop[data-tipo="cambia"] ins').count() > 0, 'cada cambio, con el antes tachado y el después');
  ok(/Te quedan unas 11 vueltas/.test(await p.textContent('#cl-ia [data-ia="sessio"]')), 'la energía que le queda, en vueltas');
  ok(c1.dades.respuestas.some(r => r.id === 'objetivo' && r.a) && 'extra' in c1.dades, 'manda cada respuesta con su pregunta y lo que pasa entre los demás, para la salud');
  const sx = await p.textContent('#cl-ia .ia-salut');
  ok(/57 %/.test(sx) && /si aplicas todo/.test(sx) && /86 %/.test(sx) && /Falta lo que no se paga/.test(sx), 'cómo está su dibujo antes, cómo quedaría si lo aplica todo y lo que le falta');
  ok(/Tu dibujo, al \d+ %/.test(await p.textContent('#cl-salut-n')), 'la misma salud, en una cifra, junto a la lista del paso 4');
  await p.click('#cl-ia .ia-prop[data-tipo="nuevo"] button:has-text("Aplicar")');
  ok(await p.locator('#cl-files .fila').count() === 7 && await p.locator('#cl-files .fila.nou').count() === 1, 'aplicar «alguien nuevo» añade la fila, que se ilumina');
  await p.click('#cl-ia .ia-prop[data-tipo="quita"] button:has-text("Descartar")');
  ok(await p.locator('#cl-files .fila').count() === 7 && /Descartado/.test(await p.textContent('#cl-ia .ia-prop[data-tipo="quita"]')), 'descartar no toca nada');
  await p.click('#cl-ia .ia-prop[data-tipo="cambia"] button:has-text("Aplicar")');
  const f1 = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')).alrededor);
  ok(f1[0].meDa === 'la matrícula del curso' && f1[0].leDoy === 'el curso FELE' && f1.some(x => x.quien === 'Antiguos alumnos'), 'los cambios aplicados quedan en la ficha');
  const araN = await p.textContent('#cl-ia .ia-salut .n'), araE = await p.evaluate(() => window.DiagnosiClient.salut(window.DiagnosiClient.mapa(JSON.parse(localStorage.getItem('tt.cliente.v1'))), null, 'es').punts);
  ok(araN === araE + ' %', 'al aplicar, la cifra de «Tu dibujo» se mueve con lo que ha aplicado');
  ok(await p.locator('#cl-ia .ia-preg fieldset .model-xips button').count() === 4 && await p.isHidden('#cl-ia-nota-0') && await p.isVisible('#cl-ia-nota-1'),
    'dos preguntas: la primera con botones para elegir y «Otra» (el texto, escondido), la segunda sin opciones, para escribir');
  await p.click('#cl-ia .ia-preg fieldset button:has-text("Antiguos alumnos")');
  await p.click('#cl-ia .ia-preg fieldset button:has-text("Otra")');
  ok(await p.isVisible('#cl-ia-nota-0') && /más de una/.test(await p.textContent('#cl-ia .ia-preg fieldset')), '«Otra» abre el texto; puede elegir más de una');
  await p.fill('#cl-ia-nota-0', 'mi hermana');
  await p.click('#cl-ia button:has-text("Otra vuelta")');
  await p.waitForFunction(() => document.querySelectorAll('#cl-ia .ia-prop').length === 3 && !document.querySelector('#cl-ia .ia-prop.fet'), null, { timeout: 5000 });
  ok(ia()[1][1].dades.nota === '¿Quién te recomienda más? Antiguos alumnos, mi hermana' && ia()[1][1].dades.alrededor.length === 7, 'otra vuelta lleva la pregunta que ha contestado, lo que ha elegido y el dibujo ya cambiado');
  const fD = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')));
  ok(fD.decisiones.some(d => /^Aceptado \(nuevo\): Antiguos alumnos/.test(d.que)) && fD.decisiones.some(d => /^Descartado \(quita\)/.test(d.que)) && fD.decisiones.some(d => d.que === 'Contestado: ¿Quién te recomienda más? Antiguos alumnos, mi hermana'),
    'lo que acepta, descarta y elige queda apuntado, con fecha, para el cerebro del proyecto');

  ok(await p.locator('#cl-ia-seguir').count() === 1, 'al acabar de pulir, el siguiente paso está ahí mismo: los textos de la web');
  await p.click('#cl-ia-seguir');
  await p.waitForSelector('#cl-ia-web .ia-textos', { timeout: 5000 });
  ok(ia()[2][1].pas === 'web', 'los textos de la web, con la misma sesión y sin buscar el botón');
  await p.fill('#cl-ia-web .ia-textos .fila:nth-child(2) textarea', 'Aquí empieza tu camino, a tu ritmo.');
  await p.click('#cl-ia-web button:has-text("Verlo en la estructura")');
  await p.waitForFunction(() => !document.getElementById('cl-marc-caixa').hidden && /Formamos a los profesores/.test((document.getElementById('cl-estructura') || {}).textContent || ''), null, { timeout: 15000 });
  const bo = await p.textContent('#cl-estructura');
  ok(/Formamos a los profesores que las escuelas buscan/.test(bo) && /Cursos intensivos en Barcelona/.test(bo) && /Aquí empieza tu camino, a tu ritmo\./.test(bo) && /Futuros profes/.test(bo), 'la estructura lleva la frase, la presentación y lo que ella ha retocado para cada uno');
  await p.check('#cl-priv'); await p.click('#cl-envia');
  await p.waitForFunction(() => /Enviado/.test(document.getElementById('cl-envia-r').textContent), null, { timeout: 5000 });
  const iaL = new URLSearchParams(enviat).get("ia"); ok(/^3 vueltas · 0\.120 USD · correu$/.test(iaL), 'el lead lleva cuánto ha usado la IA (para la cuenta de valor, no para ella)');

  /* Tu propuesta: los niveles sin cifras para todos; el precio, solo con su sesión (proposta.mjs). */
  ok(!/\d\s*€|€\s*\d|€\/h/.test(await p.textContent('#propuesta')), 'la sección de niveles no lleva precios');
  ok(!(await p.isVisible('#cl-prop [data-ia="qui"]')) && await p.isVisible('#cl-prop-veu'), 'con la sesión, «Ver mi propuesta» sin volver a identificarse');
  await p.click('#cl-prop-veu');
  await p.waitForSelector('#cl-prop-res .nota', { timeout: 5000 });
  const pp = pets.filter(x => x[0] === 'prop');
  ok(pp.length === 1 && pp[0][1].sessio === SES && /Todavía no tienes propuesta/.test(await p.textContent('#cl-prop-res')), 'sin propuesta, se lo dice; la pide con su sesión');
  prop = 'fet'; await p.click('#cl-prop-veu');
  await p.waitForSelector('#cl-prop-res .prop-t', { timeout: 5000 });
  const tx = await p.textContent('#cl-prop-res');
  ok(/Mapa de valor \+ web/.test(tx) && /Nivel 3/.test(tx) && /1,5 h/.test(tx) && /950,00 €/.test(tx) && /sin IVA/.test(tx) && /Solo la ves tú/.test(tx), 'con propuesta: lo que incluye, el nivel, las horas y su precio');
  /* 12 · «Leemos tu web», con su sí; 14 · a quién va cada página y lo que no dice. */
  ok(await p.isVisible('#cl-ia-llig .ia-llig'), 'con la sesión, la caja para leer su web');
  await p.fill('#cl-llig-web', 'escuela.example');
  await p.click('#cl-llig');
  ok(!llig.length, 'sin la casilla «es mi web y os doy permiso», no se lee nada');
  await p.check('#cl-llig-si'); await p.click('#cl-llig');
  ok(await p.locator('#cl-ia-llig .ia-esq').count() === 3, 'mientras lee: lo que está haciendo');
  await p.waitForSelector('#cl-llig-pags li', { timeout: 12000 });
  ok(llig.length === 1 && llig[0].si === true && llig[0].web === 'escuela.example' && llig[0].sessio === SES && llig[0].llengua === 'es', 'pide la lectura con su sí, su web y su sesión');
  const pg = await p.$$eval('#cl-llig-pags li', ls => ls.map(l => l.getAttribute('data-url')));
  ok(pg.join() === '/,/cursos,/blog/viejo' && /3 páginas leídas de escuela\.example, el 27\/10\/2026/.test(await p.textContent('#cl-llig-res')), 'las páginas, en el orden de su menú y las de fuera al final');
  ok(/Fuera del menú/.test(await p.textContent('#cl-llig-pags li:nth-child(3)')), 'y dice cuáles no están en el menú');
  await p.click('#cl-llig-portes');
  await p.waitForSelector('#cl-llig-pags .porta', { timeout: 5000 });
  const cp = ia()[ia().length - 1][1];
  ok(cp.pas === 'pagines' && cp.dades.pagines.length === 3 && cp.dades.pagines[0].url === '/cursos' && cp.dades.alrededor.length === 7, 'pregunta a la IA con sus páginas y su dibujo');
  ok(/Para Quien quiere ser profesor/.test(await p.textContent('#cl-llig-pags li:nth-child(1)')) && /No va a nadie de tu mapa/.test(await p.textContent('#cl-llig-pags li:nth-child(2)')), 'cada página, con su puerta (o ninguna)');
  ok(/Antiguos alumnos: Que pueden recomendar/.test(await p.textContent('#cl-llig-falta')), 'y lo que su web todavía no le dice a cada uno');
  const pw = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')).portesWeb);
  ok(pw && pw.origen === 'https://escuela.example' && pw.pagines.length === 2 && pw.falta.length === 1, 'queda en su ficha, para la sesión');
  /* Sus programas (04/11/2026, ELE): con su web leída, se sacan solos una vez; los edita aquí y salen en su web. */
  await p.waitForSelector('#cl-progs li', { timeout: 8000 });
  const pP = ia().filter(x => x[1].pas === 'programes');
  ok(pP.length === 1 && pP[0][1].dades.pagines.length === 3 && /Curso FELE Intensivo/.test(await p.textContent('#cl-progs')), 'con su web leída, sus programas se rellenan solos (una vez)');
  ok(/He encontrado 1 programas/.test(await p.textContent('#cl-prog-res')) && await p.isVisible('#programas'), 'se lo dice, y «Programas» sale en su espacio');
  await p.click('#cl-progs summary'); await p.fill('#cl-p0-dates', '2 febrero 2027\n6 abril 2027');
  const sP = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')));
  ok(sP.programes[0].dates.join('|') === '2 febrero 2027|6 abril 2027' && sP.formularis.length === 2 && sP.formularis[1].camps.some(c => c.tipus === 'programa'), 'cambia las fechas en su ficha, y tiene los dos formularios de siempre');
  await p.click('#cl-forms li:nth-child(1) summary'); await p.click('#cl-forms li:nth-child(1) button:has-text("Otra pregunta")');
  await p.locator('#cl-forms li:nth-child(1) .fcamp').last().locator('input').first().fill('Cómo nos conociste');
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')).formularis[0].camps.map(c => c.etiqueta))).includes('Cómo nos conociste'), 'añade una pregunta a su formulario');
  await p.fill('#cl-pie-nom', 'Mi escuela de idiomas'); await p.fill('#cl-pie-url', 'idiomas.example');
  await p.evaluate(() => { location.hash = '#vista'; });
  await p.waitForSelector('#cl-marc-caixa.pantalla #cl-pags button', { timeout: 15000 });
  ok(await p.locator('#cl-pags button:has-text("Programas")').count() === 1 && await p.locator('#cl-pags button:has-text("Contacto")').count() === 1, 'su web a pantalla completa (#vista): con sus programas y su contacto en el menú');
  await p.click('#cl-pags button:has-text("Programas")');
  ok(/Curso FELE Intensivo/.test(await p.textContent('#e-programas')) && /2 febrero 2027/.test(await p.textContent('#e-programas')) && /Mi escuela de idiomas/.test(await p.textContent('#cl-estructura .e-pie')),
    'sus programas, como tarjetas con sus fechas, y su otra web en el pie');
  ok(/Cómo nos conociste/.test(await p.textContent('#e-contacto')), 'y sus formularios, con la pregunta que ha añadido');
  await p.click('#cl-vista-torna');
  await p.waitForFunction(() => !document.querySelector('#cl-marc-caixa').classList.contains('pantalla'), null, { timeout: 5000 });
  ok(true, '«← Volver» sale de la pantalla completa');
  /* El documento de diseño (MotorWeb.disseny): el entregable de la web, no el boceto. */
  await p.click('#cl-disseny-fes');
  await p.waitForSelector('#cl-disseny-pags li', { timeout: 15000 });
  const dz = await p.$$eval('#cl-disseny-pags li', ls => ls.map(l => [l.getAttribute('data-ruta'), l.textContent]));
  ok(dz[0][0] === '/' && /Antes: \//.test(dz[0][1]) && dz.some(x => /Antes: \/cursos/.test(x[1])) && dz.some(x => /Antes: \/blog\/viejo/.test(x[1])), 'cada página nueva, con las direcciones de su web de ahora que lleva');
  ok(/es · Texto de tu web de ahora/.test(dz[0][1]) && /idiomas: es/.test(await p.textContent('#cl-disseny-res')), 'los textos por idioma: lo que ya dice su web, y lo que falta por escribir');
  ok(await p.locator('#cl-disseny-red li').count() > 0 && await p.locator('#cl-disseny-req li').count() > 0 && await p.locator('#cl-disseny-acc li').count() > 0, 'adónde lleva cada dirección vieja, lo que tiene que cumplir y cómo se comprueba');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#cl-disseny-md')]);
  ok(/^documento-de-diseno-.+\.md$/.test(dl.suggestedFilename()), 'lo descarga en Markdown, para Claude Code (' + dl.suggestedFilename() + ')');
  const [dj] = await Promise.all([p.waitForEvent('download'), p.click('#cl-disseny-json')]);
  const dJ = JSON.parse((await import('node:fs')).readFileSync(await dj.path(), 'utf8'));
  ok(dJ.tipus === 'sos-disseny-web' && dJ.v === 1 && dJ.redireccions.some(x => x.de === '/blog/viejo'), 'y en JSON, sos-disseny-web v1, sin perder ninguna dirección vieja');
  ok(dJ.programes.length === 1 && dJ.formularis.length === 2 && dJ.integrades[0].nom === 'Mi escuela de idiomas', 'el documento lleva sus programas, sus formularios y la web del pie, para construirla con Claude Code');
  await p.fill('#cl-disseny-nota', 'Más fotos de las clases'); await p.click('#cl-disseny-desa');
  const dzS = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')).disseny);
  ok(dzS && dzS.nota === 'Más fotos de las clases' && dzS.pagines === dz.length && /Guardado en tu ficha/.test(await p.textContent('#cl-disseny-res')), 'lo que cambiaría queda en su ficha, para la sesión');
  /* Dónde está su web y qué usa, y el cerebro del proyecto (un zip con cerebro/). */
  await p.click('#cl-eines button:has-text("Wix")');
  await p.click('#cl-eines button:has-text("Un CRM")');
  await p.fill('#cl-eina-crm', 'Holded');
  await p.click('#cl-eines .eina button:has-text("Sí")');
  const fE = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')).eines);
  ok(fE.aloja === 'Wix' && fE.eines.crm.nom === 'Holded' && fE.eines.crm.api === 'Sí', 'dónde está su web y qué usa: con botones, y el nombre si lo sabe');
  const [dc] = await Promise.all([p.waitForEvent('download'), p.click('#cl-cervell')]);
  const zb = (await import('node:fs')).readFileSync(await dc.path()), zt = zb.toString('utf8');
  ok(/^cerebro-.+\.zip$/.test(dc.suggestedFilename()) && zb.readUInt32LE(0) === 0x04034b50 && /cerebro\/mapa-real\.json/.test(zt) && /cerebro\/herramientas\.md/.test(zt) && /Holded · API: Sí/.test(zt) && !/cervell\.json/.test(zt),
    'descarga el cerebro del proyecto: un zip con cerebro/, su mapa y sus herramientas (' + dc.suggestedFilename() + ')');
  /* Su ficha, con su cuenta (fitxa.mjs): se guarda sola y vuelve en otro aparato. */
  const espera = async (f, ms = 6000) => { const t0 = Date.now(); while (!f() && Date.now() - t0 < ms) await new Promise(x => setTimeout(x, 100)); return f(); };
  ok(fx()[0] && fx()[0][1].sessio === SES && !('fitxa' in fx()[0][1]) && !fx()[0][1].foto, 'al entrar, pide su ficha guardada, con su sesión');
  ok(await espera(() => desada && desada.alrededor.some(x => x.quien === 'Antiguos alumnos') && desada.marca && desada.marca.lema), 'y lo que cambia se guarda con su cuenta, solo');
  ok(/se guarda con tu cuenta/.test(await p.textContent('#cl-ia [data-ia="sessio"]')), 'se lo dice, con el botón para borrarlo');
  /* Otro aparato: ni la ficha ni «Mis mapas» ni cuál era el mapa de la cuenta; solo la sesión (su enlace). */
  await p.evaluate(() => { localStorage.removeItem('tt.cliente.v1'); localStorage.removeItem('tt.cliente.mapas'); const i = JSON.parse(localStorage.getItem('tt.cliente.ia')); delete i.mapa; localStorage.setItem('tt.cliente.ia', JSON.stringify(i)); });
  await p.reload();
  await p.waitForFunction(() => document.querySelectorAll('#cl-files .fila').length >= 7, null, { timeout: 6000 });
  ok(await p.inputValue('#cl-casa') === 'Equipo de formación' && await p.inputValue('#cl-p-objetivo') !== '', 'en otro aparato (aquí, el navegador vacío), al entrar recupera su dibujo');
  await p.waitForSelector('#cl-ia .ia-desat button', { timeout: 5000 });
  p.once('dialog', d => d.accept());
  await p.click('#cl-ia .ia-desat button');
  ok(await espera(() => desada === null && fx().some(x => x[1].esborra === true)), 'borrarlo de su cuenta es un clic');
  await p.waitForFunction(() => !document.querySelector('#cl-ia .ia-desat'), null, { timeout: 5000 });
  const n0 = fx().length; await p.fill('#cl-casa', 'Equipo de formación ELE'); await new Promise(x => setTimeout(x, 2000));
  ok(fx().length === n0 && await p.inputValue('#cl-casa') === 'Equipo de formación ELE', 'después ya no se sube nada, y en este navegador sigue');
  const ample = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(ample[0] <= ample[1], 'sin desplazamiento horizontal');
  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await ctx.close();
}
/* En catalán (22/10/2026): la misma página, traducida al cargar, con las
   preguntas, los modelos, los niveles y los pasos de sus propias fuentes. Y la
   sugerencia de modelo a partir de lo que escribe. */
console.log('\n══ /cliente/ · en català i la suggeriment de model ══');
{
  const prCa = D.prompt({ inicial: 'Vull omplir els cursos' }, 'ca');
  ok(D.PREGUNTES.every(q => prCa.includes(q.ca.q)) && /Contesta en català/.test(prCa) && /"respuestas"/.test(prCa), 'el text per a la IA, en català, amb les mateixes claus del JSON');
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL_ + '?lang=ca');
  ok(await p.evaluate(() => document.documentElement.lang) === 'ca' && /Comença el teu projecte/.test(await p.textContent('h1')), 'amb ?lang=ca, la pàgina és en català');
  ok(/Què ha d'aconseguir/.test(await p.textContent('#cl-preguntes')) && /Nivell 1 · per fluxos/.test(await p.textContent('#cl-nivells')) && /Ens escrius/.test(await p.textContent('#enviar .pr')), 'preguntes, nivells i passos, en català');
  ok(/On és avui la teva web/.test(await p.textContent('#cl-eines')) && /No ho sé/.test(await p.textContent('#cl-eines')) && /On és la teva web i què fas servir/.test(await p.textContent('#web')) && /Descarregar el cervell/.test(await p.textContent('#cuenta')),
  'on és la seva web i què fa servir, i el cervell del projecte, en català');
  ok(/Diagnòstic/.test(await p.textContent('.tt-nav')) && await p.locator('.tt-nav .lang-b.on[data-lang="ca"]').count() === 1, 'la barra, en català i amb el botó CA marcat');
  ok(/Educació/.test(await p.textContent('#cl-models')) && await p.getAttribute('.tp-legal', 'href') === '/avis-legal.html?lang=ca', 'els models en català i l\'avís legal en català');
  const resta = await p.evaluate(() => (document.querySelector('main').innerText.match(/\b(Quién|Cuéntanos|Elige|Empieza|Tu cuenta|Enviar a TeamTowers y)\b/g) || []));
  ok(!resta.length, 'cap frase en castellà a la vista' + (resta.length ? ': ' + resta.join(', ') : ''));
  ok(await p.isHidden('#cl-sug'), 'sense res escrit, cap suggeriment');
  ok(await p.isHidden('#cl-auto'), 'sense ningú al voltant, no parla d\'automatitzar');
  await p.fill('#cl-inicial', 'Som una cooperativa d\'habitatge i volem que els socis trobin pis assequible');
  await p.waitForSelector('#cl-sug:not([hidden])', { timeout: 3000 });
  ok(/Habitatge/i.test(await p.textContent('#cl-sug')), 'pel que escriu, li suggereix el sector d\'habitatge: ' + (await p.textContent('#cl-sug')).slice(0, 90));
  await p.click('#cl-sug button');
  const fc = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')));
  ok(fc.modelo === 'habitatge' && fc.alrededor.length >= 4 && fc.casa === 'Grup motor' && await p.isHidden('#cl-sug'), 'amb un clic s\'omple qui hi ha al voltant, amb qui promou al centre, i el suggeriment marxa');
  ok(/Bona pràctica:.*veïnat/.test(await p.textContent('#cl-bona')), 'i explica la bona pràctica del model');
  await p.click('#cl-afegeix');
  const fil = p.locator('#cl-files .fila:last-child input');
  await fil.nth(0).fill('Qui finança'); await fil.nth(1).fill('el préstec'); await fil.nth(2).fill('l\'informe trimestral');
  await p.waitForFunction(() => /informe trimestral/.test(document.getElementById('cl-auto').textContent));
  const au = await p.textContent('#cl-auto');
  ok(/El que pot anar sol/.test(au) && /⚙ l'informe trimestral/.test(au) && /sempre una persona/.test(au), 'marca el que pot preparar la màquina (l\'informe), i diu que el que no es paga i els diners són de persona');
  ok(D.revisa(D.mapa(Object.assign({ respuestas: { objetivo: 'Habitatge assequible per als socis' } }, fc)), MV, 'ca').llest, 'el mapa que surt del model ja està llest per dibuixar');
  /* El cas anònim d'un mapa que ja treballa (cas-automatitzat.js) */
  const cas = await p.textContent('#cl-caso');
  ok(await p.isVisible('#cl-caso summary') && /Mira un mapa que ja treballa: una productora/.test(cas) && /La venda/.test(cas) && /automatitzats/.test(cas), 'ensenya el cas d\'un mapa que ja treballa, en català, amb una barra per procés');
  ok(/✦ /.test(cas) && /La IA ho prepara i una persona ho valida/.test(cas) && /On és el focus ara/.test(cas) && !/comissi|paisatge|paisaje|Pened/i.test(cas), 'diu el que fa la IA i valida una persona, on és el focus, i cap nom ni projecte intern');
  await p.click('.tt-nav .lang-b[data-lang="es"]');
  await p.waitForFunction(() => document.documentElement.lang === 'es' && /Empieza tu proyecto/.test(document.querySelector('h1').textContent));
  ok(/Vivienda/.test(await p.textContent('#cl-sectors button[aria-pressed="true"]')), 'en castellano con el botón ES, sin perder la ficha');
  ok(!errs.length, 'sense errors de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await ctx.close();
}
/* Busca tu oficio (veda 186): la base única da las piezas, y las cinco capas dicen qué falta */
{
  console.log('\n══ Busca tu oficio ══');
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('**/.netlify/functions/**', r => r.fulfill({ status: 404, body: '{}' }));
  await p.addInitScript(() => { if (!sessionStorage.getItem('fet')) { sessionStorage.setItem('fet', '1'); localStorage.setItem('tt_lang', 'es'); localStorage.removeItem('tt.cliente.v1'); } });
  await p.goto(URL_ + '#alrededor');
  await p.fill('#cl-busca', 'bodega familiar de cava');
  await p.waitForFunction(() => document.querySelectorAll('#cl-busca-r button').length > 0);
  const r1 = await p.textContent('#cl-busca-r');
  ok(/Bodega|celler/i.test(r1), 'busca «bodega familiar de cava» y propone la bodega: ' + r1.slice(0, 80));
  ok(await p.evaluate(() => !document.querySelector('#cl-busca').closest('details')), 'el buscador está a la vista, sin abrir ningún desplegable');
  ok(/11\.02/.test(r1) && /ver su mapa/.test(r1), 'cada resultado dice su código CNAE y que tiene mapa');
  await p.click('#cl-busca-r button');
  await p.waitForSelector('#cl-ov:not([hidden]) #cl-ov-svg svg');
  ok(await p.evaluate(() => document.querySelectorAll('#cl-ov-svg .mv-n').length >= 5 && /11\.02/.test(document.querySelector('#cl-ov-diu').textContent)), 'antes de empezar enseña el mapa que ya existe, dibujado, con su actividad oficial');
  ok(await p.evaluate(() => document.querySelectorAll('#cl-files .fila input').length && [...document.querySelectorAll('#cl-files .fila input')].every(i => !i.value)), 'mirar el mapa no toca el suyo');
  ok(await p.evaluate(() => { const o = document.querySelector('#cl-ov'); return o.scrollHeight <= innerHeight + 1 && document.querySelector('#cl-ov-tria').getBoundingClientRect().bottom <= innerHeight; }), 'el mapa cabe en una pantalla de móvil, con el botón a la vista');
  await p.keyboard.press('Escape');
  ok(await p.evaluate(() => document.querySelector('#cl-ov').hidden && document.activeElement.closest('#cl-busca-r')), 'Escape vuelve al resultado, sin perder el sitio');
  await p.click('#cl-busca-r button');
  await p.click('#cl-ov-tria');
  await p.waitForFunction(() => !document.querySelector('#cl-kosha').hidden && document.querySelectorAll('#cl-kosha .capes li').length === 5);
  ok(await p.evaluate(() => document.querySelectorAll('#cl-files .fila').length >= 3), 'con un toque, su mapa: quién está alrededor y qué se dan');
  const capes = await p.textContent('#cl-kosha');
  ok(/Cuerpo/.test(capes) && /Propósito/.test(capes), 'enseña las cinco capas del mapa, de Cuerpo a Propósito');
  ok(!(await p.evaluate(() => document.querySelector('#cl-models-d').open)), 'elegido el oficio, la lista de modelos se pliega');
  await p.fill('#cl-busca', '56.2');
  await p.waitForFunction(() => /56\.21/.test(document.querySelector('#cl-busca-r').textContent));
  ok(/56\.22/.test(await p.textContent('#cl-busca-r')), 'por código CNAE («56.2») salen las actividades que empiezan así');
  const pend = JSON.parse(readFileSync(new URL('../knowledge/vna/base.json', import.meta.url), 'utf8')).pendents[0];
  await p.fill('#cl-busca', pend);
  await p.waitForFunction(c => document.querySelector('#cl-busca-r').textContent.includes(c), pend);
  ok(/aún sin mapa propio/.test(await p.textContent('#cl-busca-r')), 'una actividad oficial sin mapa propio (' + pend + ') lo dice, sin inventarse uno');
  /* L'escena 9 de «La font i la colla» porta amb ?org=: si el nom diu l'ofici, la cerca ja s'obre feta */
  await p.evaluate(() => { localStorage.removeItem('tt.cliente.v1'); localStorage.removeItem('tt.cliente.mapas'); });
  await p.goto(URL_ + '?org=' + encodeURIComponent('Bodega del Penedès') + '#alrededor');
  await p.waitForFunction(() => document.querySelectorAll('#cl-busca-r button').length > 0);
  ok(await p.inputValue('#cl-org') === 'Bodega del Penedès' && /Bodega|celler/i.test(await p.textContent('#cl-busca-r')), 'desde «La font i la colla» (?org=Bodega del Penedès): su nombre puesto y ya le propone la bodega');
  await p.evaluate(() => { localStorage.removeItem('tt.cliente.v1'); localStorage.removeItem('tt.cliente.mapas'); });
  await p.goto(URL_ + '?org=Acme#alrededor');
  await p.waitForFunction(() => document.querySelector('#cl-org').value === 'Acme');
  await p.waitForTimeout(600);
  ok(await p.inputValue('#cl-busca') === '', 'con un nombre que no dice el oficio (?org=Acme) no busca nada');
  await p.goto(URL_ + '?ofici=' + encodeURIComponent('escuela de idiomas') + '#alrededor');
  await p.waitForFunction(() => document.querySelectorAll('#cl-busca-r button').length > 0);
  ok(await p.inputValue('#cl-busca') === 'escuela de idiomas', '?ofici= abre la búsqueda ya hecha');
  /* Quien llega por primera vez va paso a paso: el buscador también está, y mirar un mapa no le cambia de paso */
  await p.evaluate(() => { localStorage.clear(); sessionStorage.setItem('fet', '1'); localStorage.setItem('tt_lang', 'es'); });
  await p.goto(URL_ + '?guia=1#alrededor');
  if (await p.evaluate(() => document.body.classList.contains('gc-on'))) {
    await p.fill('#cl-busca', 'catering');
    await p.click('#cl-busca-r button');
    await p.waitForSelector('#cl-ov:not([hidden]) #cl-ov-svg svg');
    await p.waitForTimeout(900);
    ok(await p.isVisible('#cl-ov-tria'), 'paso a paso: el mapa que mira sigue en pantalla, sin saltar de paso');
    await p.click('#cl-ov-tria');
    await p.waitForFunction(() => document.querySelectorAll('#cl-files .fila').length >= 3 && document.querySelector('#cl-files').offsetParent, null, { timeout: 5000 });
    ok(true, 'paso a paso: al empezar con ese mapa pasa solo al paso siguiente, con su gente ya puesta');
  } else ok(false, 'paso a paso: una visita nueva tendría que entrar en el paso a paso');
  ok(!errs.length, 'sense errors de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await ctx.close();
}
/* Mis mapas: guardar y empezar otro, borrar con «Deshacer», el enlace de cada mapa */
{
  console.log('\n══ Mis mapas ══');
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('**/.netlify/functions/**', r => r.fulfill({ status: 404, body: '{}' }));
  await p.addInitScript(() => { if (!sessionStorage.getItem('fet')) { sessionStorage.setItem('fet', '1'); localStorage.setItem('tt_lang', 'es'); localStorage.setItem('tt.cliente.v1', JSON.stringify({ org: 'Escuela Vieja', nom: 'Ana', mail: 'ana@x.test', alrededor: [{ quien: 'quien aprende', meDa: 'la cuota', meDaEs: 'tangible', leDoy: 'las clases', leDoyEs: 'tangible' }] })); } });
  await p.goto(URL_ + '#alrededor');
  await p.waitForFunction(() => /\?mapa=m/.test(location.search));
  const id1 = await p.evaluate(() => new URLSearchParams(location.search).get('mapa'));
  ok(await p.evaluate(() => /Escuela Vieja/.test(document.querySelector('#cl-mapes-l').textContent)), 'el mapa de antes es el primero de «Mis mapas» y la barra lleva su enlace');
  await p.click('#cl-nou');
  await p.click('#cl-nou-desa');
  await p.waitForFunction(id => new URLSearchParams(location.search).get('mapa') !== id, id1);
  ok(await p.inputValue('#cl-org') === '' && await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')).mail === 'ana@x.test'), '«Guardarlo y empezar otro» abre un mapa vacío y conserva el nombre y el correo');
  await p.fill('#cl-org', 'Prueba nueva'); await p.dispatchEvent('#cl-org', 'input');
  ok(await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('tt.cliente.mapas')).mapes).length) === 2, 'los dos mapas están en la lista');
  await p.click('#cl-mapes-d summary');
  await p.click('#cl-mapes-l a');
  await p.waitForFunction(id => new URLSearchParams(location.search).get('mapa') === id, id1);
  ok(await p.inputValue('#cl-org') === 'Escuela Vieja', 'el enlace de la lista vuelve a abrir el mapa guardado');
  await p.click('#cl-nou'); await p.click('#cl-nou-borra');
  await p.waitForFunction(id => new URLSearchParams(location.search).get('mapa') !== id, id1);
  ok(await p.inputValue('#cl-org') === '' && await p.isVisible('.aviso button'), '«Borrarlo y empezar de cero» deja un mapa vacío y ofrece «Deshacer»');
  await p.click('.aviso button');
  await p.waitForFunction(id => new URLSearchParams(location.search).get('mapa') === id, id1);
  ok(await p.inputValue('#cl-org') === 'Escuela Vieja', '«Deshacer» lo recupera');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'en el móvil no se desplaza de lado');
  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await ctx.close();
}
/* El enlace de invitación (04/11/2026, María): llega con todo puesto, y la barra de su espacio. */
console.log('\n══ El enlace de invitación ══');
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('**/.netlify/functions/**', r => r.fulfill({ status: 404, body: '{}' }));
  await p.addInitScript(() => { if (!sessionStorage.getItem('fet')) { sessionStorage.setItem('fet', '1'); localStorage.setItem('tt_lang', 'es'); localStorage.setItem('tt.cliente.v1', JSON.stringify({ org: 'Otra escuela', alrededor: [{ quien: 'quien aprende', meDa: 'la cuota', meDaEs: 'tangible', leDoy: 'las clases', leDoyEs: 'tangible' }] })); } });
  await p.goto(URL_ + '?org=Escuela%20Sol&web=escuela.example&pie=idiomas.example&pieNom=Idiomas%20Sol&para=Mar%C3%ADa&procesos=programas#inicio');
  await p.waitForFunction(() => /\?mapa=m/.test(location.search));
  const S = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')));
  ok(S.org === 'Escuela Sol' && S.web === 'https://escuela.example' && S.integrades[0].url === 'https://idiomas.example' && S.integrades[0].nom === 'Idiomas Sol', 'llega con su organización, su web y la otra web del pie ya puestas');
  ok(!/org=|para=/.test(await p.evaluate(() => location.search)) && await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('tt.cliente.mapas')).mapes).some(m => m.s.org === 'Otra escuela')), 'la barra queda limpia (su mapa, con su enlace) y el mapa que había se guarda en «Mis mapas»');
  ok(await p.isVisible('#cl-benvinguda') && /Hola, María/.test(await p.textContent('#cl-benvinguda')) && await p.locator('#cl-benvinguda li').count() === 6, 'la bienvenida, con su nombre y los seis pasos enlazados');
  ok(await p.isVisible('#programas') && await p.isVisible('#programas') && await p.inputValue('#cl-pie-url') === 'https://idiomas.example', 'su espacio lleva «Programas» porque es su proceso, y el pie ya tiene su otra web');
  ok(/Ponerlos en mi web/.test(await p.textContent('#cl-forms')), 'los formularios, propuestos hasta que los pone');
  await p.reload(); await p.waitForTimeout(300);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')).org) === 'Escuela Sol' && await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('tt.cliente.mapas')).mapes).length) === 2, 'al volver con su enlace, sigue en su mapa sin duplicarlo');
  await p.click('#cl-benvinguda button:has-text("Entendido")');
  ok(await p.isHidden('#cl-benvinguda'), '«Entendido» cierra la bienvenida');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'en el móvil, la barra de su espacio no hace desplazar la página de lado');
  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await ctx.close();
}
/* El pas a pas (Àlvar, 16/11/2026: «esta página es terrorífica, tan larga»):
   cinc passos curts, amb la lògica de La font i la colla, i les dotze
   preguntes del Panteó per veure els forats. */
console.log('\n══ El paso a paso ══');
for (const [nom, vp] of [['mòbil', { width: 390, height: 844 }], ['escriptori', { width: 1280, height: 900 }]]) {
  const ctx = await b.newContext({ viewport: vp, guia: true, pantalles: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('**/.netlify/functions/**', r => r.fulfill({ status: 404, body: '{}' }));
  await p.addInitScript(() => { if (!sessionStorage.getItem('fet')) { sessionStorage.setItem('fet', '1'); localStorage.setItem('tt_lang', 'es'); } });
  await p.goto(URL_ + '?org=Celler#web');
  await p.waitForFunction(() => window.GuiaCliente);
  const vis = () => p.evaluate(() => [...document.querySelectorAll('main>section')].filter(e => e.offsetParent).map(e => e.id).join(','));
  const pas = () => p.evaluate(() => [...document.querySelectorAll('#gc [aria-current]')].findIndex(b => b.getAttribute('aria-current') === 'step'));
  ok(await pas() === 3 && await vis() === 'gc,web', nom + ': #web abre el paso «Tu web y tu cuota», solo con esa sección');
  ok(await p.evaluate(() => { const g = document.getElementById('gc').getBoundingClientRect(); return g.bottom > 0 && g.top < innerHeight; }), nom + ': el paso a paso queda a la vista, no bajo el menú');
  const alt = [];
  for (let i = 0; i < 5; i++) { await p.evaluate(i => GuiaCliente.va(i), i); alt.push(await p.evaluate(() => document.documentElement.scrollHeight)); }
  ok(Math.max(...alt) < 6 * vp.height, nom + ': ningún paso mide más de seis pantallas (' + Math.max(...alt) + ' px)');
  ok(await p.evaluate(() => !document.documentElement.classList.contains('tt-pant-on') && !document.querySelector('.tt-pant-tabs').offsetParent), nom + ': con el paso a paso, las pestañas de pantallas no salen (nunca dos recorridos a la vez)');
  ok(await p.isVisible('#cl-qui') && /Sin entrar.*solo en este navegador/.test(await p.textContent('#cl-qui-t')) && await p.getAttribute('#cl-qui-b a', 'href') === '#cuenta', nom + ': arriba dice que no ha entrado, que el mapa está solo en este navegador, y dónde se entra');
  await p.evaluate(() => { GuiaCliente.va(0); });
  await p.locator('#cl-models button').first().click();
  await p.waitForTimeout(1000);
  ok(await pas() === 1 && await p.isVisible('#gc-panteo') && await p.isVisible('#cl-files'), nom + ': al elegir un modelo, pasa solo a «Tus huecos», con las doce preguntas');
  ok(await p.locator('#gc-panteo [aria-pressed]').count() === 12, nom + ': las doce preguntas del Panteón, para tocar');
  await p.locator('#gc-panteo [aria-pressed]').first().click();
  const S = await p.evaluate(() => JSON.parse(localStorage.getItem('tt.cliente.v1')));
  ok(Array.isArray(S.panteo) && S.panteo[0] === 'zeus' && /1 de 12/.test(await p.textContent('#gc-panteo')), nom + ': lo que toca se guarda con su mapa y cuenta los huecos');
  ok(/Las 12 preguntas.*con alguien Zeus; huecos .*Hestia/.test(await p.evaluate(() => GuiaCliente.resum(TTCliente.estat()))), nom + ': y viaja con el envío');
  await p.click('#gc .gc-tot, #gc a:has-text("Ver toda la página"), button:has-text("Ver toda la página")');
  /* La página entera ya no es un rollo: una pantalla cada vez, con su pestaña y su enlace. */
  await p.waitForFunction(() => document.documentElement.classList.contains('tt-pant-on'));
  const tabs = () => p.evaluate(() => [...document.querySelectorAll('.tt-pant-tabs a')].filter(a => a.offsetParent).map(a => a.getAttribute('href')).join(','));
  ok((await vis()).split(',').length === 1 && await tabs() === '#inicio,#alrededor,#web,#formularios,#cuentanos,#preguntas,#cuenta,#enviar,#tareas,#tablero,#propuesta',
    nom + ': «Ver toda la página» la abre en pantallas, una cada vez; lo que está oculto (panel, tu espacio, programas) no tiene pestaña (' + await tabs() + ')');
  const mides = [];
  for (const h of (await tabs()).split(',')) { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(60); mides.push([h, await vis(), await p.evaluate(() => document.documentElement.scrollHeight)]); }
  ok(mides.every(m => m[1] === m[0].slice(1)), nom + ': cada pestaña es un enlace que abre su pantalla y solo esa');
  ok(Math.max(...mides.map(m => m[2])) < 6 * vp.height, nom + ': ninguna pantalla mide más de seis pantallas de alto (la más larga, ' + mides.slice().sort((x, y) => y[2] - x[2])[0][0] + ' ' + Math.max(...mides.map(m => m[2])) + ' px; antes la página medía más de 20.000)');
  await p.evaluate(() => { location.hash = '#tablero'; }); await p.waitForTimeout(60);
  ok(await p.isVisible('#cl-tauler') && !(await p.isVisible('#cl-files')), nom + ': el tablero tiene su pantalla, fuera de la del mapa');
  await p.evaluate(() => { location.hash = '#cl-envia'; }); await p.waitForTimeout(80);
  ok(await vis() === 'enviar', nom + ': un enlace a algo de dentro abre la pantalla donde vive');
  ok(await p.isVisible('#cl-qui') && !(await p.isVisible('#cl-avanc-p')) && !(await p.isVisible('.gc-torna')), nom + ': la barra de quién eres sigue arriba, y abajo solo queda «anterior · siguiente»');
  await p.evaluate(() => { location.hash = '#inicio'; }); await p.waitForTimeout(60);
  await p.click('#cl-guia');
  ok(await p.evaluate(() => document.body.classList.contains('gc-on') && !document.documentElement.classList.contains('tt-pant-on')) && await pas() === 0, nom + ': desde el inicio se vuelve al paso a paso');
  await p.click('button:has-text("Ver toda la página")');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), nom + ': sin desplazarse de lado');
  ok(!errs.length, nom + ': sin errores de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await ctx.close();
}
/* ── Quién eres y qué mapa ves (24/11/2026) ──────────────────────────────
   L'Àlvar: «me sale María, hola María, pero luego me enseña otros contenidos».
   Havia obert l'enllaç de la María al seu navegador: la sessió era d'ella i els
   mapes, d'ell; el mapa obert pujava al compte d'ella i el d'ella podia caure
   damunt d'un altre. Ara el compte té un mapa, i només aquell s'hi desa. */
console.log('\n══ La cuenta y los mapas del navegador no se mezclan ══');
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, pantalles: true });
  const p = await ctx.newPage(); const errs = [], pujat = [];
  p.on('pageerror', e => errs.push(e.message));
  const SES = Buffer.from(JSON.stringify({ via: 'convit', id: 'mail:x', nom: 'María', exp: Date.now() + 1e9 })).toString('base64url') + '.firma';
  const ELE = { org: 'ELE Barcelona', casa: 'La escuela', actualitzada: '2099-01-01T00:00:00.000Z', respuestas: {}, alrededor: [{ quien: 'Quien quiere ser profesor', meDa: 'la matrícula', meDaEs: 'tangible', leDoy: 'el curso', leDoyEs: 'tangible' }] };
  let ident = { status: 400, cos: { estat: 'error', motiu: 'Este correo ya tiene su espacio. Ábrelo con tu enlace personal o desde el aparato donde lo creaste; si no lo tienes, escríbenos y te mandamos uno.' } }, demanat = null, fitxaEstat = 200;
  await p.route('**/.netlify/functions/**', r => {
    const u = r.request().url(), cos = r.request().method() === 'POST' ? JSON.parse(r.request().postData() || '{}') : null;
    if (/identitat/.test(u)) { if (cos) { demanat = cos; return r.fulfill({ status: ident.status, contentType: 'application/json', body: JSON.stringify(ident.cos) }); } return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ vies: ['correu'] }) }); }
    if (/fitxa/.test(u)) { if (cos.fitxa) pujat.push(cos.fitxa.org); return r.fulfill({ status: fitxaEstat, contentType: 'application/json', body: JSON.stringify(fitxaEstat === 401 ? { estat: 'identifica' } : cos.fitxa ? { estat: 'desada' } : cos.foto ? { estat: 'cap' } : { estat: 'fet', fitxa: ELE }) }); }
    r.fulfill({ status: 404, body: '{}' });
  });
  await p.addInitScript(SES => {
    if (sessionStorage.getItem('fet')) return; sessionStorage.setItem('fet', '1'); localStorage.setItem('tt_lang', 'es');
    const m = { org: 'Bodega del Garraf', casa: 'La bodega', mapaId: 'mmeu', nom: 'Álvaro', mail: 'a@exemple.cat', cuenta: true, respuestas: {}, alrededor: [{ quien: 'Quien viene a una cata', meDa: 'la entrada', meDaEs: 'tangible', leDoy: 'la cata', leDoyEs: 'tangible' }] };
    localStorage.setItem('tt.cliente.v1', JSON.stringify(m)); localStorage.setItem('tt.cliente.mapas', JSON.stringify({ mapes: { mmeu: { s: m, avanc: '' } } }));
    localStorage.setItem('tt.cliente.ia', JSON.stringify({ sessio: SES, nom: 'María', via: 'convit' }));
  }, SES);
  await p.goto(URL_ + '?mapa=mmeu#alrededor');
  await p.waitForFunction(() => /María/.test(document.querySelector('#cl-qui-t').textContent) && document.querySelector('#cl-qui.avis'));
  const E = () => p.evaluate(() => ({ S: TTCliente.estat(), M: JSON.parse(localStorage.getItem('tt.cliente.mapas')).mapes, I: JSON.parse(localStorage.getItem('tt.cliente.ia')) }));
  let e = await E();
  ok(e.S.org === 'Bodega del Garraf' && e.S.alrededor[0].quien === 'Quien viene a una cata' && !e.S.invitacio, 'con la sesión de otra persona, el mapa abierto no se toca: sigue siendo el de este navegador');
  ok(Object.keys(e.M).length === 2 && e.I.mapa && e.I.mapa !== 'mmeu' && e.M[e.I.mapa].s.org === 'ELE Barcelona', 'el mapa de la cuenta se guarda aparte, en «Mis mapas»');
  ok(/María.*estás viendo «Bodega del Garraf»/.test(await p.textContent('#cl-qui-t')) && /no es el de tu cuenta/.test(await p.textContent('#cl-qui-t')) && /ELE Barcelona/.test(await p.textContent('#cl-qui-b a')),
    'arriba lo dice claro: quién ha entrado, qué mapa se ve, que no es el de su cuenta, y un botón para abrir el suyo');
  await p.fill('#cl-casa', 'La bodega de siempre'); await p.waitForTimeout(2200);
  ok(!pujat.length && await p.isHidden('#espacio'), 'lo que se cambia en ese mapa no sube a la cuenta de la otra persona, ni se ve «Tu espacio» de ella');
  await p.click('#cl-qui-b a'); await p.waitForFunction(() => window.TTCliente && TTCliente.estat().org === 'ELE Barcelona' && /guardado en tu cuenta/.test(document.querySelector('#cl-qui-t').textContent));
  e = await E();
  ok(e.S.mapaId === e.I.mapa && e.M.mmeu.s.org === 'Bodega del Garraf' && e.M.mmeu.s.casa === 'La bodega de siempre', 'el botón abre el mapa de la cuenta, y el otro queda como estaba en «Mis mapas»');
  await p.fill('#cl-casa', 'La escuela de María'); await p.waitForTimeout(2200);
  ok(pujat.length && pujat.every(o => o === 'ELE Barcelona'), 'solo el mapa de la cuenta se guarda en ella');
  /* «Mi enlace»: su llave para otro aparato. */
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await p.click('#cl-qui-b button.curt'); await p.waitForTimeout(150);
  const copiat = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  ok(copiat.endsWith('/cliente/index.html#sessio=' + SES), '«Mi enlace» copia el enlace que abre su espacio en otro aparato');
  /* Salir, y volver con el correo de otra persona: no entra. */
  await p.click('#cl-qui-b button:has-text("Salir")');
  ok(/Sin entrar/.test(await p.textContent('#cl-qui-t')) && (await E()).S.org === 'ELE Barcelona', 'al salir lo dice, y no borra nada de este navegador');
  await p.evaluate(() => { location.hash = '#propuesta'; }); await p.waitForTimeout(100);
  await p.check('#cl-prop [data-ia="priv"]'); await p.click('#cl-prop button:has-text("Con mi correo")');
  await p.waitForFunction(() => [...document.querySelectorAll('.aviso')].some(a => /ya tiene su espacio/.test(a.textContent)));
  ok(/^[0-9a-f]{48}$/.test(demanat.aparell) && demanat.via === 'correu' && /Sin entrar/.test(await p.textContent('#cl-qui-t')), 'con el correo va la llave de este aparato; si el correo ya tiene espacio, no entra y se le dice cómo');
  /* Una sesión que el servidor ya no acepta se cierra sola. */
  fitxaEstat = 401;
  await p.evaluate(SES => { localStorage.setItem('tt.cliente.ia', JSON.stringify({ sessio: SES, nom: 'María', via: 'correu' })); }, SES);
  await p.reload(); await p.waitForFunction(() => /Sin entrar/.test(document.querySelector('#cl-qui-t').textContent) && [...document.querySelectorAll('.aviso')].some(a => /Tu sesión ha terminado/.test(a.textContent)));
  ok(!(await E()).I.sessio, 'una sesión que ya no vale se cierra y lo dice');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazarse de lado');
  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await ctx.close();
}
await b.close(); srv.close();
console.log(`\n${pass} ✓  ${fail} ✗`);
process.exit(fail ? 1 : 0);
