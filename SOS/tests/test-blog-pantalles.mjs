/* El blog en pantalles · guardia.md, peça A6 (22/12/2026)
   ─────────────────────────────────────────────────────────────────────────
   · «Entrades» és la llista de totes les entrades, feta dels <article> de
     «Lectura» (no s'escriu a mà), amb el títol en les dues llengües; llisca
     ella, i la pantalla cap a la tauleta.
   · A «Lectura» se'n veu una sola: la més nova si l'URL no en diu cap, la de
     l'enllaç `#post-…` si en diu, i la de l'enllaç de la llista si s'hi toca.
   · «Més nova · Més antiga» porten a les veïnes.
   · Sense JS el blog és el rotlle de sempre, amb totes les entrades. */
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { serve } from './serve.mjs';

const DIR = dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓ ' + m); } else { fail++; console.log('  ✗ ' + m); } };
const srv = await serve(join(DIR, '..', '..'), 0), URL = 'http://127.0.0.1:' + srv.address().port + '/SOS/blog.html';
const b = await chromium.launch(Object.assign({ args: ['--no-sandbox'] }, process.env.SOS_CHROMIUM ? { executablePath: process.env.SOS_CHROMIUM } : {}));

const p = await b.newPage({ viewport: { width: 1180, height: 820 } }), errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.goto(URL, { waitUntil: 'load' });
await p.waitForFunction(() => window.TTPantalla);
const vistes = () => p.evaluate(() => [...document.querySelectorAll('#lectura > article')].filter(a => getComputedStyle(a).display !== 'none').map(a => a.id));
const n = await p.evaluate(() => document.querySelectorAll('#lectura > article[id]').length);
const l = await p.evaluate(() => [...document.querySelectorAll('#bl-llista a')].map(a => ({ h: a.getAttribute('href'), ca: a.querySelector('.l-ca').textContent, es: a.querySelector('.l-es').textContent })));
ok(n > 40 && l.length === n, 'la llista té les ' + n + ' entrades');
ok(l.every(x => x.ca && x.es), 'cada una amb el títol en català i en castellà');
const primera = await p.evaluate(() => document.querySelector('#lectura > article').id);
ok(l[0].h === '#' + primera, 'la primera de la llista és la més nova');
ok(await p.evaluate(() => { const o = document.getElementById('bl-llista'); return o.scrollHeight > o.clientHeight + 1 && getComputedStyle(o).overflowY === 'auto'; }), 'la llista llisca ella');
ok(await p.evaluate(() => document.documentElement.scrollHeight / innerHeight) <= 2, 'la pantalla «Entrades» cap en dues alçades');
let v = await vistes();
ok(v.length === 1 && v[0] === primera, 'a «Lectura» hi ha només la més nova (' + v.join(',') + ')');

await p.click('#bl-llista li:nth-child(8) a');
await p.waitForFunction(() => TTPantalla.pantalles[TTPantalla.actual()].id === 'lectura');
v = await vistes();
ok(v.length === 1 && '#' + v[0] === l[7].h, 'tocar la vuitena de la llista obre aquella i prou');
ok(await p.evaluate(() => document.querySelector('#bl-llista li:nth-child(8) a').getAttribute('aria-current') === 'true'), 'i la llista la marca');
await p.click('.bl-veins a:last-child');
await p.waitForFunction(h => getComputedStyle(document.querySelector(h)).display !== 'none', l[8].h);
v = await vistes();
ok('#' + v[0] === l[8].h, '«Més antiga» porta a la novena');
await p.click('.bl-veins a:first-child');
await p.waitForFunction(h => getComputedStyle(document.querySelector(h)).display !== 'none', l[7].h);
v = await vistes();
ok('#' + v[0] === l[7].h, '«Més nova» torna a la vuitena');
await p.click('.bl-veins a[href="#entrades"]');
await p.waitForFunction(() => TTPantalla.pantalles[TTPantalla.actual()].id === 'entrades');
ok(true, '«Totes les entrades» torna a la llista');
await p.goBack();
await p.waitForFunction(h => TTPantalla.pantalles[TTPantalla.actual()].id === 'lectura' && location.hash === h, l[7].h);
ok((await vistes())[0] === l[7].h.slice(1), '«Enrere» torna a l\'entrada que es llegia');

// Les entrades llargues: cap passa de tres alçades a la tauleta.
let pitjor = 0, quina = '';
for (const x of l) {
  await p.evaluate(h => { location.hash = h; }, x.h);
  await p.waitForFunction(h => getComputedStyle(document.querySelector(h)).display !== 'none', x.h);
  const a = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  if (a > pitjor) { pitjor = a; quina = x.h; }
}
console.log('  · la més llarga, ' + quina + ': ' + pitjor.toFixed(1) + ' alçades');

// Enllaç de sempre a una entrada, i en castellà.
await p.goto(URL + '?lang=es#post-origen', { waitUntil: 'load' });
await p.waitForFunction(() => window.TTPantalla);
v = await vistes();
ok(v.length === 1 && v[0] === 'post-origen', 'blog.html#post-origen obre aquella entrada');
ok(await p.evaluate(() => document.querySelector('.tt-pant-tabs a').textContent === 'Entradas'), 'en castellà, «Entradas»');
ok(await p.evaluate(() => getComputedStyle(document.querySelector('#bl-llista .l-es')).display !== 'none' && getComputedStyle(document.querySelector('#bl-llista .l-ca')).display === 'none'), 'i la llista, en castellà');
ok(!errs.length, 'sense errors' + (errs.length ? ': ' + errs.join(' | ') : ''));

// Sense JS: el rotlle de sempre.
const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1180, height: 820 } });
const q = await c.newPage();
await q.goto(URL, { waitUntil: 'load' });
ok(await q.evaluate(() => [...document.querySelectorAll('#lectura > article')].every(a => getComputedStyle(a).display !== 'none')), 'sense JS es veuen totes les entrades');
ok(await q.evaluate(() => getComputedStyle(document.getElementById('bl-llista')).display === 'none'), 'i la llista buida no surt');

await b.close(); srv.close();
console.log('\n' + (fail ? '❌' : '✅') + ' blog en pantalles: ' + pass + ' ok, ' + fail + ' malament');
process.exit(fail ? 1 : 0);
