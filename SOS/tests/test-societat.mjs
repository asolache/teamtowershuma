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
ok(S.ponts.length > 0 && S.ponts.every(p => p[1] >= 3), 'els ponts surten a tres oficis o més');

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
  ok(await p.$$eval('#cvSoc .soc-g button', bs => bs.length) === 21, 'la societat ensenya els 21 sectors');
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
  await foto('4-rol');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'sense scroll de costat al mòbil');
  const petits = await p.$$eval('#cvSoc button', bs => bs.filter(x => { const r = x.getBoundingClientRect(); return r.width && r.height < 44; }).length);
  ok(petits === 0, 'tots els botons fan 44 px d\'alt o més');
  await p.click('#cvSoc .soc-mig button >> nth=0');
  ok(/#societat$/.test(p.url()), 'la miga de pan torna a la societat');
  await p.goto('about:blank'); await p.goto('http://sos.local/SOS/cervell.html#societat/I/gen_5621_catering_para_eventos');
  await p.waitForSelector('#cvSoc .soc-g button', { timeout: 8000 });
  ok(await p.$eval('#cvSoc .soc-mig', e => e.textContent.indexOf('Catering') >= 0), 'un enllaç a un ofici hi arriba directe');
  await p.click('.vistes [data-v="org"]');
  ok(await p.$eval('#cvSoc', e => e.hidden), 'les altres vistes amaguen «Qui fa què»');
  ok(!errs.length, 'cap error a la pàgina' + (errs.length ? ': ' + errs.join(' · ') : ''));
  await b.close();
}
console.log((fails ? '✗ ' + fails + ' de ' : '✓ ') + n + ' proves');
process.exit(fails ? 1 : 0);
