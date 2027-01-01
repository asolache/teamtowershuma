/* La base única de mapes de valor · llegir-la (15/11/2026).
   L'Àlvar: «que no lo tenga que hacer, que realmente la clavemos con lo que le
   vayamos a enseñar y tenga que ir validando… le pones ya las piezas y él las
   mete en el tablero».

   Les dades són a SOS/knowledge/vna/base.json (les genera
   SOS/tools/build-base-vna.js de totes les fonts: models, sectors i oficis de
   models-mapa.js, els oficis generats, els dominis i sectors del SOS antic i
   els casos del banc). Aquí només hi ha com llegir-la, sense IA ni xarxa:
     · tria(base, text, n)    les peces que més s'assemblen al que diu la persona
     · cerca(base, text, n)   el cercador d'activitats: per paraules o pel codi
                              CNAE, cada resultat amb el mapa que ja existeix
                              (només l'exacte) o sense
     · peces(peça)            el mapa d'una peça, en parells del motor
                              (mapa-valor.js), cada un amb la seva capa
     · capa(que, tipus)       la capa (kosha) d'un intercanvi
     · forats(base, peça, m)  el que la peça sap i el mapa de la persona no té:
                              rols, intangibles i capes buides
   Les cinc capes són les del codex (codex-sintesi.md), de la més densa a la
   més subtil. Una sola llista: la fan servir la base, el generador i la web.
   Navegador: window.BaseVna. Node: require(). */
(function (g) {
'use strict';

/* El nom de cada capa és el de SOS/lib/capes.js (veda 188): la paraula de
   tothom, mai el sànscrit. Al navegador, capes.js es carrega abans. */
var C = (typeof module !== 'undefined' && module.exports) ? require('./capes.js') : g.Capes;
var nomDe = function (k) { var c = C && C.de(k); return c ? c.nom : { ca: k, es: k }; };
var CAPES = [
  { id: 'cos', kosha: 'annamaya', nom: nomDe('annamaya'), diu: { ca: 'el que es lliura', es: 'lo que se entrega' }, pregunta: { ca: 'Què lliures tu, i què et lliuren?', es: '¿Qué entregas tú, y qué te entregan?' } },
  { id: 'energia', kosha: 'pranamaya', nom: nomDe('pranamaya'), diu: { ca: 'el que circula: diners, temps', es: 'lo que circula: dinero, tiempo' }, pregunta: { ca: 'Qui et paga, o et dona el seu temps, i a canvi de què?', es: '¿Quién te paga, o te da su tiempo, y a cambio de qué?' } },
  { id: 'ment', kosha: 'manomaya', nom: nomDe('manomaya'), diu: { ca: 'el que se sap: informació, avís, saber fer', es: 'lo que se sabe: información, aviso, saber hacer' }, pregunta: { ca: 'Qui t\'avisa, t\'ensenya o t\'explica el que passa?', es: '¿Quién te avisa, te enseña o te cuenta lo que pasa?' } },
  { id: 'discerniment', kosha: 'vijnanamaya', nom: nomDe('vijnanamaya'), diu: { ca: 'el que és de fiar: confiança, criteri, decisió', es: 'lo que es de fiar: confianza, criterio, decisión' }, pregunta: { ca: 'Qui es refia de tu, et recomana o t\'ajuda a decidir?', es: '¿Quién se fía de ti, te recomienda o te ayuda a decidir?' } },
  { id: 'proposit', kosha: 'anandamaya', nom: nomDe('anandamaya'), diu: { ca: 'per a què: sentit, pertinença, identitat', es: 'para qué: sentido, pertenencia, identidad' }, pregunta: { ca: 'Qui comparteix amb tu el per a què, i què hi troba?', es: '¿Quién comparte contigo el para qué, y qué encuentra en ello?' } }
];

var norm = function (s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
var BUIDES = ' de del la las los el els les un una uns unes y i o a al en per para por con amb sin sense que qui su sus seu seva tu teu the of and to for '.split(' ');
var paraules = function (s) { return norm(s).split(' ').filter(function (w) { return w.length > 2 && BUIDES.indexOf(w) < 0; }); };

/* Arrels (sense accents) per capa. Es miren de la més subtil a la més densa:
   «confiança per tornar a comprar» és discerniment, no energia. */
var ARRELS = {
  proposit: ['sentit', 'sentido', 'proposit', 'proposito', 'pertinen', 'identit', 'identid', 'orgull', 'orgullo', 'ilusi', 'il lusi', 'vocaci', 'valors', 'valores', 'missio', 'mision', 'relat', 'comunitat', 'comunidad', 'arrel', 'raices', 'cultura', 'memoria', 'inspiraci', 'motivaci', 'benestar', 'bienestar', 'cura', 'cuidado', 'acollida', 'acogida'],
  discerniment: ['confian', 'criteri', 'criterio', 'decisi', 'validaci', 'reputaci', 'garanti', 'consell', 'consejo', 'recomana', 'recomienda', 'recomendaci', 'aval', 'prestigi', 'acord', 'acuerdo', 'compromis', 'compromiso', 'fidelitat', 'fidelidad', 'lleialtat', 'lealtad', 'seguretat', 'seguridad', 'tranquil', 'credibil', 'legitim', 'opini', 'resena', 'ressenya', 'boca'],
  ment: ['informaci', 'dades', 'datos', 'coneixement', 'conocimiento', 'saber', 'formaci', 'avis', 'aviso', 'feedback', 'idea', 'informe', 'aprenentatge', 'aprendizaje', 'contacte', 'contacto', 'xarxa', 'red ', 'novetat', 'novedad', 'tendenc', 'context', 'pregunta', 'dubte', 'duda', 'experiencia', 'expertesa', 'tecnic', 'metode', 'metodo', 'visibilitat', 'visibilidad', 'difusi', 'comunicaci'],
  energia: ['pagament', 'pago', 'diners', 'dinero', 'quota', 'cuota', 'factura', 'preu', 'precio', 'cobra', 'ingres', 'subvenci', 'financ', 'patrocin', 'donaci', 'inversi', 'temps', 'tiempo', 'hores', 'horas', 'dedicaci', 'voluntari', 'comissi', 'comision', 'compra', 'venda', 'venta', 'reserva', 'senyal']
};

function capa(que, tipus) {
  var t = ' ' + norm(que) + ' ';
  var te = function (k) { return ARRELS[k].some(function (a) { return t.indexOf(a) >= 0; }); };
  if (te('proposit')) return 'proposit';
  if (te('discerniment')) return 'discerniment';
  if (tipus === 'tangible' && te('energia')) return 'energia';
  if (te('ment')) return 'ment';
  if (te('energia')) return 'energia';
  return tipus === 'intangible' ? 'ment' : 'cos';
}

/* Les peces que més s'assemblen: punts per paraula clau trobada al text, més
   per les del nom. Un ofici o un domini (específics) passen davant d'un sector
   quan empaten. */
var PES = { ofici: 1.2, domini: 1.15, model: 1, sector: 0.9, 'sector-antic': 0.8 };
/* Una paraula que diuen moltes peces («barri», «client») pesa menys que una
   que només en diu una («futbol»): el pes és 1 / nombre de peces que la porten. */
function df(base) {
  if (base._df) return base._df;
  var d = {};
  (base.peces || []).forEach(function (p) { var vist = {}; (p.paraules || []).forEach(function (k) { var kk = norm(k); if (!vist[kk]) { vist[kk] = 1; d[kk] = (d[kk] || 0) + 1; } }); });
  try { Object.defineProperty(base, '_df', { value: d, enumerable: false }); } catch (e) {}
  return d;
}
function tria(base, text, n) {
  var t = ' ' + norm(text) + ' ', w = paraules(text), d = df(base);
  if (!w.length) return [];
  var r = [];
  (base.peces || []).forEach(function (p) {
    var punts = 0, vist = {};
    (p.paraules || []).forEach(function (k) { var kk = norm(k); if (vist[kk] || kk.length < 3 || BUIDES.indexOf(kk) >= 0 || t.indexOf(' ' + kk) < 0) return; vist[kk] = 1; punts += (kk.indexOf(' ') > 0 ? 2 : 1) * Math.max(0.25, 1 / Math.sqrt(d[kk] || 1)); });
    paraules(p.nom).forEach(function (k) { if (w.indexOf(k) >= 0) punts += 0.5; });
    if (punts > 0) r.push({ id: p.id, tipus: p.tipus, nom: p.nom, punts: Math.round(punts * (PES[p.tipus] || 1) * 100) / 100 });
  });
  return r.sort(function (a, b) { return b.punts - a.punts; }).slice(0, n || 5);
}

var troba = function (base, id) { return (base.peces || []).filter(function (p) { return p.id === id; })[0] || null; };

/* El cercador d'activitats (30/12/2026, l'Àlvar: «un buscador del CNAE por
   palabras clave para ver los mapas de valor existentes»). Una sola llista per
   a qualsevol vista: primer les peces que s'assemblen al text, després les
   classes oficials pel nom; o, si el text és un codi («56.2», «5621»), les
   classes que hi comencen. Cada resultat diu el codi, el nom i la peça que té
   el mapa. Només compta el mapa exacte (la peça porta el codi): una classe amb
   peces «aproximades» surt sense mapa, perquè no enganyi. */
function exacta(base, cl) {
  return (cl.peces || []).map(function (id) { return troba(base, id); }).filter(function (p) { return p && (p.cnae || []).indexOf(cl.codi) >= 0; })[0] || null;
}
function cerca(base, text, n) {
  var q = String(text == null ? '' : text).trim(), r = [], vist = {}, cls = base.classes || [];
  var posa = function (cl, p) {
    var k = p ? p.id : cl.codi; if (vist[k] || (cl && vist[cl.codi])) return; vist[k] = 1; if (cl) vist[cl.codi] = 1;
    r.push({ codi: cl ? cl.codi : null, nom: cl ? cl.es : p.nom, peça: p ? p.id : null, mapa: p ? p.nom : null });
  };
  var dig = q.replace(/[^0-9]/g, '');
  if (/^[0-9][0-9. ]*$/.test(q)) {
    if (dig.length < 2) return [];
    cls.filter(function (cl) { return cl.codi.replace('.', '').indexOf(dig) === 0; }).forEach(function (cl) { posa(cl, exacta(base, cl)); });
    return r.slice(0, n || 8);
  }
  /* tria encerta per prefix («pèl» dins «peluquería», «tall» dins «taller»): aquí
     una peça només entra si alguna paraula seva llarga, o sencera, és al text,
     o si el seu nom en comparteix una. (tria no es toca: en surt base.json.) */
  var tq = ' ' + norm(q) + ' ', wq = paraules(q);
  var ferma = function (p) {
    return (p.paraules || []).some(function (k) { var kk = norm(k); return kk.length > 2 && BUIDES.indexOf(kk) < 0 && tq.indexOf(' ' + kk + (kk.length < 5 ? ' ' : '')) >= 0; }) ||
      paraules(p.nom).some(function (k) { return wq.indexOf(k) >= 0; });
  };
  var millors = tria(base, q, (n || 8) + 4), top = 0;
  millors.forEach(function (x) {
    var p = troba(base, x.id); if (!p || p.tipus === 'sector-antic' || !ferma(p)) return;
    if (!top) top = x.punts; if (x.punts < top * 0.5) return;
    var cl = cls.filter(function (c) { return (p.cnae || []).indexOf(c.codi) >= 0; })[0] || null;
    posa(cl, p);
  });
  var w = norm(q).split(' ').filter(function (k) { return k.length > 3; }).map(function (k) { return k.slice(0, Math.max(4, k.length - 2)); });
  var noms = cls.filter(function (cl) { var nm = ' ' + norm(cl.es); return w.length && w.every(function (k) { return nm.indexOf(' ' + k) >= 0; }); })
    .map(function (cl) { return [cl, exacta(base, cl)]; });
  noms.filter(function (x) { return x[1]; }).concat(noms.filter(function (x) { return !x[1]; })).forEach(function (x) { posa(x[0], x[1]); });
  return r.slice(0, n || 8);
}

/* El mapa d'una peça en parells [qui dona, qui rep, tipus, què, tipus, què torna]
   (el format de models-mapa.js i del motor), cada un amb la capa d'anada i de tornada. */
function peces(p) {
  if (!p) return null;
  return { id: p.id, nom: p.nom, centre: p.centre || null, rols: (p.rols || []).map(function (r) { return r.nom; }),
    parells: (p.intercanvis || []).map(function (x) { return { parell: x, capes: [capa(x[3], x[2]), capa(x[5], x[4])] }; }),
    intangibles: p.intangibles || [], preguntes: p.preguntes || [], sops: p.sops || [] };
}

/* Semblança entre dos noms: la part de paraules de l'un que són a l'altre. */
function sembla(a, b) {
  var x = paraules(a), y = paraules(b);
  if (!x.length || !y.length) return 0;
  var c = x.filter(function (k) { return y.some(function (q) { return q === k || (k.length > 4 && q.length > 4 && (q.indexOf(k.slice(0, 5)) === 0 || k.indexOf(q.slice(0, 5)) === 0)); }); }).length;
  return c / Math.min(x.length, y.length);
}

/* El que la peça sap i el mapa no té. `m` és el mapa de la persona:
   { roles: [nom…], pairs: [[da, rep, tipus, què, tipus, torna]…] }. */
function forats(base, idOPeça, m) {
  var p = typeof idOPeça === 'string' ? troba(base, idOPeça) : idOPeça;
  if (!p) return null;
  m = m || {};
  var rols = (m.roles || []).map(function (r) { return typeof r === 'string' ? r : r.nom || r.name || ''; });
  var pairs = m.pairs || [];
  var que = []; pairs.forEach(function (x) { que.push(x[3] || ''); que.push(x[5] || ''); });
  var falten = (p.rols || []).filter(function (r) { return !rols.some(function (q) { return sembla(r.nom, q) >= 0.5; }); }).map(function (r) { return r.nom; });
  var intang = (p.intangibles || []).filter(function (i) { return !que.some(function (q) { return sembla(i, q) >= 0.5; }); });
  var te = {}; pairs.forEach(function (x) { te[capa(x[3], x[2])] = 1; te[capa(x[5], x[4])] = 1; });
  var buides = CAPES.filter(function (c) { return !te[c.id]; }).map(function (c) { return c.id; });
  return { peça: p.id, rols: falten, intangibles: intang, capesBuides: buides, complet: !falten.length && !intang.length && !buides.length };
}

var BaseVna = { CAPES: CAPES, capa: capa, tria: tria, cerca: cerca, troba: troba, peces: peces, forats: forats, sembla: sembla, norm: norm };
if (typeof module !== 'undefined' && module.exports) module.exports = BaseVna; else g.BaseVna = BaseVna;
})(typeof window !== 'undefined' ? window : this);
