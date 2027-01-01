#!/usr/bin/env node
/* El lot a mà en format compacte (esprint del 30/12/2026, l'Álvaro: «un sprint para acabar con los CNAEs más rápido»).

   Escriure un ofici en tres llengües repeteix el nom de cada rol una vintena de vegades. Aquí cada text
   s'escriu un sol cop com «castellà|català|anglès» i els rols de cada transacció van per número. Un lot
   de 30 surt amb un terç menys de text, i es comprova ABANS d'ingerir-lo (el mateix que fa `--ingereix`,
   més les dotze àrees i qui decideix), sense tocar la base.

     node SOS/tools/lot-compacte.mjs <sortida-respostes.json> <lot.mjs> [<lot2.mjs> …]
     node SOS/tools/banc-mapes.mjs oficis --ingereix <sortida-respostes.json>

   Cada <lot.mjs> fa `export default [ {…}, … ]` amb, per ofici:
     c  codi («43.21»)            i  icona            p  paraules
     n  nom                        d  per a qui és («diu»)          b  bona pràctica
     r  rols; el primer és el centre i qui decideix
     x  transaccions: [rol que dona, rol que rep, 't'|'i', què dona, 't'|'i', què torna] (rols per posició, des de 0)
     s  passos                     v  veda en català: { c: clau, f: falta, q: preguntes, s: senyals }
   Tot el que no és `c`, `i`, `p` ni `v` va com «es|ca|en».

   Surt amb 1 si algun ofici té avisos: salut sota 100, àrees sense ningú, ningú que decideixi, casi igual
   a un altre, plantilla, un rol solt, menys de la meitat d'intangibles o menys de 7 rols i 9 transaccions. */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { GENERATS, salutOfici, originalitat } from './banc-mapes.mjs';
import MV from '../lib/mapa-valor.js';

const MENA = { t: 'tangible', i: 'intangible' };
const tros = (s, i) => { const p = String(s).split('|'); if (p.length !== 3) throw new Error('calen tres llengües (es|ca|en): ' + s); return p[i].trim(); };
const llengua = (o, i) => ({ nom: tros(o.n, i), diu: tros(o.d, i), roles: o.r.map(r => tros(r, i)),
  pairs: o.x.map(p => [tros(o.r[p[0]], i), tros(o.r[p[1]], i), MENA[p[2]], tros(p[3], i), MENA[p[4]], tros(p[5], i)]),
  passos: o.s.map(s => tros(s, i)), centre: tros(o.r[0], i), bona: tros(o.b, i) });

/* Del format compacte a les respostes que llegeix `--ingereix`. */
export const expandeix = oficis => oficis.map(o => ({ custom_id: 'cnae-' + o.c.replace('.', '_'),
  ofici: { icona: o.i, paraules: o.p, veda: { clau: o.v.c, falta: o.v.f, preguntes: o.v.q, senyals: o.v.s }, es: llengua(o, 0), ca: llengua(o, 1), en: llengua(o, 2) } }));

/* Els avisos de cada resposta contra la base (i contra les del mateix lot que van davant). */
export function comprova(respostes, gen) {
  const fets = { oficis: (gen.oficis || []).slice() };
  return respostes.map(r => {
    const o = r.ofici, cnae = r.custom_id.slice(5).replace('_', '.'), m = { abast: o.es.diu, roles: o.es.roles, pairs: o.es.pairs }, avisos = [];
    const sal = salutOfici(o); sal.regles.filter(x => !x.ok).forEach(x => avisos.push('regla ' + x.id + ': ' + x.diu));
    const falten = MV.arees(m).falten.map(f => f.id); if (falten.length) avisos.push('àrees sense ningú: ' + falten.join(', '));
    const d = MV.decideix(m); if (!d.ok) avisos.push(d.diu);
    const orig = originalitat(Object.assign({ cnae }, o), fets);
    if (orig.bessó) avisos.push('casi igual a ' + orig.bessó.cnae + ' (' + orig.bessó.j + ')');
    if (orig.plantilla.length) avisos.push('plantilla: ' + orig.plantilla.join(' ; '));
    const tocats = new Set(o.es.pairs.flatMap(p => [p[0], p[1]])); o.es.roles.filter(x => !tocats.has(x)).forEach(x => avisos.push('rol solt: ' + x));
    const intangibles = o.es.pairs.reduce((s, p) => s + (p[2] === 'intangible') + (p[4] === 'intangible'), 0);
    if (intangibles < o.es.pairs.length) avisos.push('intangibles: ' + intangibles + ' de ' + o.es.pairs.length * 2);
    if (o.es.roles.length < 7 || o.es.pairs.length < 9) avisos.push('rols i transaccions: ' + o.es.roles.length + ' i ' + o.es.pairs.length);
    if (o.veda.clau.some(c => !/^\*\*.+ → .+: .+\.\*\* /.test(c))) avisos.push('una «clau» no comença per **Qui → a qui: què.**');
    fets.oficis.push(Object.assign({ cnae }, o));
    return { cnae, nom: o.es.nom, salut: sal.punts, avisos };
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , sortida, ...fitxers] = process.argv;
  if (!sortida || !fitxers.length) { console.log('ús: lot-compacte.mjs <sortida-respostes.json> <lot.mjs> […]'); process.exit(2); }
  const oficis = [];
  for (const f of fitxers) oficis.push(...(await import(pathToFileURL(resolve(f)).href)).default);
  const respostes = expandeix(oficis), res = comprova(respostes, JSON.parse(readFileSync(GENERATS, 'utf8')));
  res.forEach(x => console.log(x.cnae + ' ' + x.nom + ' · salut ' + x.salut + (x.avisos.length ? '\n   ✗ ' + x.avisos.join('\n   ✗ ') : ' ✓')));
  const mal = res.filter(x => x.avisos.length).length;
  writeFileSync(resolve(sortida), JSON.stringify({ respostes }, null, 1) + '\n');
  console.log(respostes.length + ' oficis, ' + mal + ' amb avisos → ' + sortida);
  process.exit(mal ? 1 : 0);
}
