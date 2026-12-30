/* Els oficis sense API (guardia.md, peça 15): el lot a mà i les respostes de la sessió
   passen pel mateix camí que les de l'API (salut, descartats, sense duplicats). */
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { BASE, BANC, GENERATS, codisLot, escriuLotAMa, respostesDeFitxer, ingereixOficis, llegeixResposta, plantilles, originalitat, contextClasse } from '../tools/banc-mapes.mjs';
import { expandeix, comprova } from '../tools/lot-compacte.mjs';

const J = f => JSON.parse(readFileSync(f, 'utf8'));
const base = J(BASE), antic = J(join(BANC, '..', 'base', 'fonts', 'sos-antic.json'));
const bo = J(join(BANC, 'oficis.json')).oficis.find(o => o.id === 'restaurant');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

/* 1 · el lot a mà: deu classes en l'ordre de pendents, amb el sistema, l'esquema i el context de cada una */
const gen = { versio: 1, estat: 'esborrany', oficis: [], descartats: [] };
const codis = codisLot(base, gen, 10);
ok(codis.length === 10 && codis[0] === base.pendents[0], 'el lot segueix pendents');
const dir = mkdtempSync(join(tmpdir(), 'a-ma-'));
const f = escriuLotAMa(codis, base, antic, '2026-11-20', dir), lot = J(f);
ok(/lot-2026-11-20-\d\d_\d+\.json$/.test(f), 'nom del fitxer amb la data i el primer codi');
ok(lot.peticions.length === 10 && lot.peticions[0].custom_id === 'cnae-' + codis[0].replace('.', '_'), 'una petició per classe');
ok(lot.sistema.includes('doce áreas') && lot.esquema.properties.es, 'porta el sistema i l\'esquema');
ok(lot.peticions.every(p => p.user.includes('<lo_que_ya_sabemos>')), 'cada petició porta el context de la classe');
rmSync(dir, { recursive: true });

/* 2 · les respostes: una bona, una sota 70, una que no és JSON, una a mitges, una buida, una d'una classe que no existeix */
const id = c => 'cnae-' + c.replace('.', '_');
const dolent = JSON.parse(JSON.stringify(bo)); dolent.es.pairs = dolent.es.pairs.slice(0, 1).map(p => [p[0], p[1], 'tangible', p[3], 'tangible', p[5]]);
const items = respostesDeFitxer({ respostes: [
  { custom_id: id(codis[0]), ofici: bo },
  { custom_id: id(codis[1]), ofici: dolent },
  { custom_id: id(codis[2]), ofici: '{no és json' },
  { custom_id: id(codis[3]), ofici: { es: bo.es } },
  { custom_id: id(codis[4]) },
  { custom_id: 'cnae-99_99', ofici: bo }] }, 'sessio-pla');
const errors = ingereixOficis(items, base, gen, '2026-11-20');
ok(gen.oficis.length === 1 && gen.oficis[0].cnae === codis[0] && gen.oficis[0].estat === 'esborrany', 'la bona entra com a esborrany');
ok(gen.oficis[0].model === 'sessio-pla' && gen.oficis[0].salut >= 70 && Array.isArray(gen.oficis[0].arees_falten), 'amb model, salut i àrees que falten');
const motiu = c => (gen.descartats.find(d => d.cnae === c) || {}).motiu || '';
ok(/^salut \d+/.test(motiu(codis[1])), 'sota 70 es descarta amb el motiu');
ok(motiu(codis[2]) === 'json' && motiu(codis[3]) === 'esquema', 'json i esquema es descarten');
ok(!motiu(codis[4]) && errors.some(e => e.startsWith(codis[4])), 'la buida no es descarta: torna al lot següent');
ok(errors.some(e => e.includes('desconeguda')), 'una classe que no existeix és un error');

/* 3 · tornar a passar el mateix fitxer no duplica; el format { custom_id: ofici } també val */
ingereixOficis(respostesDeFitxer({ [id(codis[0])]: bo }), base, gen, '2026-11-20');
ok(gen.oficis.length === 1, 'sense duplicats');
ok(codisLot(base, gen, 10)[0] === codis[4], 'el lot següent salta el que ja és dins i els descartats');

/* 4 · el camí de l'API fa servir el mateix lector */
ok(llegeixResposta({ content: [{ type: 'text', text: JSON.stringify(bo) }] }).o.es.nom === bo.es.nom, 'resposta de l\'API llegida');
ok(llegeixResposta({ content: [{ type: 'text', text: 'res' }] }).cru === 'res', 'resposta que no és JSON');

/* 5 · la jutgessa del 19/12/2026: transaccions de plantilla i casi duplicats */
const real = J(GENERATS);
const pl = plantilles(real);
ok(pl.some(t => /entrega/.test(t)) && pl.some(t => /cuota|socio/.test(t)), 'les plantilles de la base: el transportista i la quota del gremi');
const o4642 = real.oficis.find(o => o.cnae === '46.42');
const sense = { versio: 1, oficis: real.oficis.filter(o => o.cnae !== '46.42'), descartats: [] };
const or = originalitat(o4642, sense);
ok(or.bessó && or.bessó.cnae === '46.16', 'el 46.42 és casi igual al 46.16');
ok(or.plantilla.length >= 2, 'i porta transaccions de plantilla');
ok(!originalitat(real.oficis.find(o => o.cnae === '55.10'), real).bessó, 'un ofici propi no té bessó');
const g2 = JSON.parse(JSON.stringify(sense));
ingereixOficis([{ id: 'cnae-46_42', o: o4642, model: 'prova' }], base, g2, '2026-12-19');
ok(/^casi igual a 46\.16/.test((g2.descartats[0] || {}).motiu || ''), 'el casi duplicat es descarta amb el motiu');
const ctx = contextClasse('46.62', base, antic, real);
ok(ctx.ja_fets && ctx.ja_fets.some(t => t.startsWith('46.61')) && ctx.plantilla.length, 'el context porta els germans ja fets i les plantilles');

/* 4 · el format compacte (30/12/2026): cada text un sol cop com «es|ca|en» i els rols per posició */
const compacte = { c: '99.99', i: '🧪', p: 'prova', n: 'Taller de prueba|Taller de prova|Test workshop', d: 'Para un taller de prueba.|Per a un taller de prova.|For a test workshop.',
  r: ['Gerencia del taller|Gerència del taller|Workshop management', 'Clientes del barrio|Clients del barri|Local customers'],
  x: [[1, 0, 't', 'pedido de arreglo|comanda d\'arranjament|repair order', 'i', 'consejo de uso|consell d\'ús|advice on use']],
  s: ['Abrir|Obrir|Open'], b: 'Avisar antes.|Avisar abans.|Give notice first.', v: { c: ['**Client → gerència: el boca-orella.** Porta feina.'], f: [], q: [], s: [] } };
const [exp] = expandeix([compacte]);
ok(exp.custom_id === 'cnae-99_99' && exp.ofici.ca.centre === 'Gerència del taller' && exp.ofici.en.roles[1] === 'Local customers', 'el compacte es desplega a les tres llengües');
ok(JSON.stringify(exp.ofici.es.pairs[0]) === JSON.stringify(['Clientes del barrio', 'Gerencia del taller', 'tangible', 'pedido de arreglo', 'intangible', 'consejo de uso']), 'i cada transacció porta els noms dels rols');
let peta = false; try { expandeix([Object.assign({}, compacte, { n: 'només una llengua' })]); } catch (e) { peta = true; }
ok(peta, 'un text sense les tres llengües no passa');
const [c1] = comprova([exp], real);
ok(c1.avisos.some(a => a.startsWith('regla ')) && c1.avisos.some(a => a.startsWith('àrees')) && c1.avisos.some(a => a.startsWith('rols i transaccions')), 'la comprovació avisa de la salut, les àrees i la mida abans d\'ingerir');
const [c2] = comprova([{ custom_id: 'cnae-46_42', ofici: o4642 }], sense);
ok(c2.avisos.some(a => a.startsWith('casi igual a 46.16')), 'i del casi duplicat');

console.log('✓ oficis a mà · ' + n + ' comprovacions');
