/* El cervell · «Qui fa què» (societat.js + societat.json)
 * ─────────────────────────────────────────────────────────
 * L'Álvaro (02/12/2026): mostrar al cervell més nivells, com els rols. Es baixa
 * tocant de la societat al sector, a l'ofici, al rol, i cada nivell té enllaç.
 * Les dades es proven sense navegador; la vista, amb Playwright a l'iPhone 13,
 * servint els fitxers del disc (sense servidor).
 *
 *   node SOS/tests/test-societat.mjs [--fotos <carpeta>]
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ARREL = fileURLToPath(new URL('../../', import.meta.url));
let n = 0, fails = 0;
const ok = (c, t) => { n++; if (c) console.log('  ✓ ' + t); else { fails++; console.log('  ✗ ' + t); } };

/* Les dades. */
const S = JSON.parse(readFileSync(join(ARREL, 'SOS/knowledge/vna/societat.json'), 'utf8'));
const B = JSON.parse(readFileSync(join(ARREL, 'SOS/knowledge/vna/base.json'), 'utf8'));
ok(S.sectors.length === 21, 'els 21 sectors de la NACE');
ok(S.sectors.reduce((s, x) => s + x.activitats, 0) >= B.classes.length, 'cada activitat oficial és almenys a un sector');
ok(S.ambOfici === B.cobertura.exacta && S.pendents === B.pendents.length, 'els comptes són els de base.json');
const oficis = new Set(); S.sectors.forEach(s => s.oficis.forEach(o => oficis.add(o.id)));
ok(oficis.size === B.peces.filter(p => p.tipus === 'ofici').length, 'cada ofici és almenys a un sector');
const K = ['anna', 'prana', 'mano', 'vijnana', 'ananda'];
let totsK = true, totsRols = true;
S.sectors.forEach(s => s.oficis.forEach(o => o.ix.forEach(x => {
  if (K.indexOf(x[6]) < 0 || K.indexOf(x[7]) < 0) totsK = false;
  if (o.rols.indexOf(x[0]) < 0 || o.rols.indexOf(x[1]) < 0) totsRols = false;
})));
ok(totsK, 'cada intercanvi porta la capa del que va i del que torna');
ok(totsRols, 'cada intercanvi va entre dos rols del seu ofici');
/* Pas 2 (06/12/2026): els rols pont i el mòdul de cada rol. */
const RM = require(join(ARREL, 'SOS/lib/rol-modul.js'));
ok(S.ponts.length > 0 && S.ponts.every(p => p.oficis >= 2 && p.on.length === p.oficis && S.families[p.id][2]), 'els rols pont són famílies pont que surten a dos oficis o més');
ok(S.ponts.some(p => p.id === 'recomana' && p.sectors >= 3), 'qui recomana lliga sectors');
let totsF = true, centreNoPont = true;
S.sectors.forEach(s => { s.rols.forEach(r => { if (!S.families[r[2]]) totsF = false; }); s.oficis.forEach(o => { if (!o.f || o.f.length !== o.rols.length || o.f.some(f => !S.families[f])) totsF = false; const i = o.rols.indexOf(o.centre); if (i >= 0 && S.families[o.f[i]][2]) centreNoPont = false; }); });
ok(totsF, 'cada rol té família, i cada família el seu mòdul');
ok(centreNoPont, 'el centre d\'un mapa no és mai un pont');
ok(Object.values(S.families).every(f => /^m([1-9]|1\d|2[0-2])$/.test(f[1]) && S.moduls[f[1]]), 'cada família apunta a un mòdul m1–m22 que existeix');
const FORM = readFileSync(join(ARREL, 'SOS/formacio.html'), 'utf8');
ok(Object.values(S.families).every(f => FORM.indexOf('id="' + f[1] + '"') >= 0), 'cada mòdul té l\'enllaç estable a formacio.html');
ok(RM.de('Vecino que recomienda').id === 'recomana' && RM.de('Ayuntamiento y sanidad').id === 'administracio' && RM.de('Responsable de Transformación Digital').id === 'digital', 'la regla tria bé la família');
ok(RM.de('Cosa estranya', 'pom_de_dalt').id === 'direccio' && RM.de('Cosa estranya').m === 'm22', 'sense paraules, mana el castell; si no, qualsevol rol (m22)');

/* La vista. */
const fotos = (() => { const i = process.argv.indexOf('--fotos'); return i > 0 ? process.argv[i + 1] : null; })();
let pw = null; try { pw = require('playwright'); } catch (e) {}
if (!pw) console.log('  · sense Playwright: la vista no es prova');
else {
  const TIPUS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/json' };
  const b = await pw.chromium.launch(), c = await b.newContext({ ...pw.devices['iPhone 13'] }), p = await c.newPage();
  await c.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'sos.local') return r.abort();
    const f = join(ARREL, decodeURIComponent(u.pathname));
    if (!existsSync(f) || !extname(f)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ status: 200, contentType: TIPUS[extname(f)] || 'application/octet-stream', body: readFileSync(f) });
  });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const foto = async nom => { if (fotos) await (await p.$('#cvSoc')).screenshot({ path: join(fotos, nom + '.png') }); };
  await p.goto('http://sos.local/SOS/cervell.html#societat');
  await p.waitForSelector('#cvSoc .soc-g button', { timeout: 8000 });
  ok(await p.$eval('[data-v="societat"]', e => e.getAttribute('aria-selected')) === 'true', 'l\'enllaç #societat obre la pestanya «Qui fa què»');
  ok(await p.$$eval('#cvSoc > .soc-g button', bs => bs.length) === 21, 'la societat ensenya els 21 sectors');
  await foto('1-societat');
  await p.click('#cvSoc .soc-g button >> text=Hostelería');
  ok(/#societat\/I$/.test(p.url()), 'el sector té el seu enllaç');
  await foto('2-sector');
  await p.click('#cvSoc .soc-g button >> text=Catering para eventos');
  ok(/#societat\/I\/gen_5621/.test(p.url()), 'l\'ofici té el seu enllaç');
  await foto('3-ofici');
  await p.click('#cvSoc .soc-g button >> nth=0');
  ok(await p.$$eval('#cvSoc .soc-x', xs => xs.length) === 2, 'el rol diu les transaccions: els lliuraments que dona i els que rep');
  ok(await p.$$eval('#cvSoc .soc-x>span', ls => ls.length > 0 && ls.every(l => /^(tangible|intangible)$/.test(l.querySelector('.soc-e').textContent) && l.querySelector('.soc-k').textContent.trim().length > 0)), 'cada lliurament diu si és tangible o intangible, i la seva capa amb una paraula de tothom');
  ok(await p.$eval('#cvSoc a.soc-a', a => /\/SOS\/formacio\.html#m\d+$/.test(a.getAttribute('href'))), 'el rol porta l\'enllaç al seu mòdul de formació');
  await foto('4-rol');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'sense scroll de costat al mòbil');
  const petits = await p.$$eval('#cvSoc button', bs => bs.filter(x => { const r = x.getBoundingClientRect(); return r.width && r.height < 44; }).length);
  ok(petits === 0, 'tots els botons fan 44 px d\'alt o més');
  await p.click('#cvSoc .soc-mig button >> nth=0');
  ok(/#societat$/.test(p.url()), 'la miga de pan torna a la societat');
  await p.goto('about:blank'); await p.goto('http://sos.local/SOS/cervell.html#societat');
  await p.waitForSelector('#cvSoc .soc-g button', { timeout: 8000 });
  // qui recomana, pel seu nom: l'ordre dels ponts (per sectors) canvia amb cada lot d'oficis
  await p.click('#cvSoc .soc-p .soc-g button[data-r=\'["pont","recomana"]\']');
  ok(/#societat\/pont\/recomana$/.test(p.url()), 'el rol pont té el seu enllaç');
  ok(await p.$$eval('#cvSoc .soc-g button', bs => bs.length >= 2), 'el pont diu a quins oficis surt');
  ok(await p.$eval('#cvSoc a.soc-a', a => a.getAttribute('href') === '/SOS/formacio.html#m10'), 'el pont porta el seu mòdul');
  await foto('5-pont');
  await p.click('#cvSoc .soc-g button >> nth=0');
  ok(/#societat\/[A-U]\/[^/]+\/[^/]+$/.test(p.url()) && await p.$eval('#cvSoc', e => e.textContent.indexOf('És un rol pont') >= 0), 'del pont es baixa al rol, que diu que és pont');
  const petits2 = await p.$$eval('#cvSoc button, #cvSoc a', bs => bs.filter(x => { const r = x.getBoundingClientRect(); return r.width && r.height < 44; }).length);
  ok(petits2 === 0, 'els botons i enllaços del pont fan 44 px o més');
  await p.goto('about:blank'); await p.goto('http://sos.local/SOS/cervell.html#societat/I/gen_5621_catering_para_eventos');
  await p.waitForSelector('#cvSoc .soc-g button', { timeout: 8000 });
  ok(await p.$eval('#cvSoc .soc-mig', e => e.textContent.indexOf('Catering') >= 0), 'un enllaç a un ofici hi arriba directe');
  await p.click('.vistes [data-v="org"]');
  ok(await p.$eval('#cvSoc', e => e.hidden), 'les altres vistes amaguen «Qui fa què»');
  /* 21/12/2026: la porta de dalt hi porta des de qualsevol vista. */
  ok(await p.$eval('#socPorta', e => e.getBoundingClientRect().height >= 44 && e.offsetTop < document.querySelector('.vistes').offsetTop), 'la porta de la biblioteca d\'oficis és a dalt i es toca bé');
  await p.click('#socPorta');
  await p.waitForSelector('#cvSoc .soc-g button', { timeout: 8000 });
  ok(await p.$eval('[data-v="societat"]', e => e.getAttribute('aria-selected')) === 'true' && /#societat/.test(p.url()), 'la porta obre «Qui fa què» amb el seu enllaç');
  ok(!errs.length, 'cap error a la pàgina' + (errs.length ? ': ' + errs.join(' · ') : ''));
  await b.close();
}
console.log((fails ? '✗ ' + fails + ' de ' : '✓ ') + n + ' proves');
process.exit(fails ? 1 : 0);
