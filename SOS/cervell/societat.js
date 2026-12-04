/* El cervell · «Qui fa què»: la societat com un gran mapa de valor
 * ─────────────────────────────────────────────────────────────────────────────
 * L'Álvaro (02/12/2026): «al final una sociedad es un gran mapa de valor con
 * todos estos roles» i «mostrar más niveles como los roles y otros subniveles».
 * Les altres vistes diuen com pensem; aquesta diu qui fa què. Es baixa tocant:
 * la societat → els 21 sectors → els oficis de cada sector → els rols d'un
 * ofici → les transaccions de cada rol (VNA): el lliurament que dona o rep,
 * tangible o intangible, amb la seva capa. L'Álvaro: «si hacemos el VNA sería
 * transacción y entregable, tangible, intangible… eso es nuestro valor añadido».
 * Les dades són SOS/knowledge/vna/societat.json (build-base-vna.js), i cada
 * nivell té el seu enllaç: #societat/<sector>/<ofici>/<rol>.
 *
 *   CervellSocietat.munta(caixa, { url, ruta, alCanvi }) → { treu }
 */
(function (raiz) {
  var CSS = '.soc{--k-anna:#b45309;--k-prana:#15803d;--k-mano:#0e7490;--k-vijnana:#1d4ed8;--k-ananda:#7c3aed;--s-l:var(--border,#ddd7c8);--s-c:var(--card,#fff);--s-t:var(--text,#15130f);--s-m:var(--muted,#5e594d)}' +
    '.soc-mig{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:0 0 12px;font-size:.95rem}' +
    '.soc-mig button{font:inherit;min-height:44px;padding:6px 10px;border:0;background:none;color:var(--s-t);text-decoration:underline;cursor:pointer}' +
    '.soc-mig b{padding:6px 4px}.soc-mig i{color:var(--s-m);font-style:normal}' +
    '.soc-res{margin:0 0 12px}' +
    '.soc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:10px;margin:0 0 16px}' +
    '.soc-g button{font:inherit;text-align:left;min-height:76px;padding:12px 14px;border-radius:12px;border:1px solid var(--s-l);background:var(--s-c);color:var(--s-t);cursor:pointer}' +
    '.soc-g button b{display:block;font-size:1.02rem;line-height:1.25;margin:0 0 4px}.soc-g button span{display:block;font-size:.92rem;color:var(--s-m)}' +
    '.soc-g button[data-buit]{border-style:dashed;opacity:.8}' +
    '.soc-barra{display:block;height:6px;border-radius:3px;background:var(--s-l);margin-top:8px;overflow:hidden}.soc-barra i{display:block;height:100%;background:var(--k-prana)}' +
    '.soc-p{background:var(--s-c);border:1px solid var(--s-l);border-radius:14px;padding:14px 16px;margin:0 0 14px}' +
    '.soc-p h3{margin:0 0 8px;font-size:1.1rem}.soc-p ul{list-style:none;padding:0;margin:0}.soc-p li{padding:8px 0;border-top:1px solid var(--s-l)}.soc-p li:first-child{border-top:0}' +
    '.soc-m{font-size:.92rem;color:var(--s-m)}' +
    '.soc-x{display:grid;grid-template-columns:1fr;gap:10px}.soc-x>span{border-left:5px solid var(--c,var(--s-l));padding:2px 0 2px 10px}.soc-x>span[data-i]{border-left-style:dashed}' +
    '.soc-k{display:inline-block;font-size:.8rem;padding:1px 8px;border-radius:999px;color:#fff;background:var(--c,#888);margin-left:6px;vertical-align:1px}' +
    '.soc-e{display:inline-block;font-size:.8rem;padding:1px 8px;border-radius:999px;border:1px solid var(--s-l);margin-left:6px}' +
    '.soc .soc-v{font:inherit;font-size:.95rem;min-height:44px;padding:6px 14px;margin:6px 6px 0 0;border-radius:999px;border:1px solid var(--s-l);background:var(--s-c);color:var(--s-t);cursor:pointer}' +
    '.soc button:focus-visible{outline:2px solid #2563eb;outline-offset:2px}';
  var CASTELL = { pom_de_dalt: 'pom de dalt', tronc: 'tronc', pinya: 'pinya', folre: 'folre', manilles: 'manilles' };
  var ESTAT = { 'a-ma': 'revisat a mà', esborrany: 'esborrany del guardià', validat: 'certificat' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var capa = function (k) { return raiz.Capes && k ? raiz.Capes.nom(k, 'ca') : ''; };
  var pl = function (n, u, m) { return n + ' ' + (n === 1 ? u : m); };
  var cache = null;

  function munta(caixa, op) {
    op = op || {};
    if (!document.getElementById('soc-css')) { var st = document.createElement('style'); st.id = 'soc-css'; st.textContent = CSS; document.head.appendChild(st); }
    var D = null, ruta = String(op.ruta || '').split('/').filter(Boolean).map(decodeURIComponent), viu = true;
    caixa.classList.add('soc');
    caixa.innerHTML = '<p>Llegint qui fa què…</p>';
    (cache || (cache = fetch(op.url || '/SOS/knowledge/vna/societat.json').then(function (r) { if (!r.ok) throw r.status; return r.json(); })))
      .then(function (d) { if (!viu) return; D = d; pinta(); })
      .catch(function () { cache = null; if (viu) caixa.innerHTML = '<p>Ara mateix no he pogut llegir els rols. Torna-ho a provar d\'aquí a una estona.</p>'; });

    function va(r) { ruta = r; pinta(); if (op.alCanvi) op.alCanvi(r.map(encodeURIComponent).join('/')); caixa.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    function troba() {
      var s = ruta[0] && D.sectors.filter(function (x) { return x.id === ruta[0]; })[0];
      var o = s && ruta[1] && s.oficis.filter(function (x) { return x.id === ruta[1]; })[0];
      var r = o && ruta[2] && o.rols.indexOf(ruta[2]) >= 0 ? ruta[2] : null;
      return { s: s || null, o: o || null, r: r };
    }
    function miga(t) {
      var h = '<nav class="soc-mig" aria-label="On ets">', ps = [['La societat', []]];
      if (t.s) ps.push([t.s.nom, [t.s.id]]);
      if (t.o) ps.push([t.o.nom, [t.s.id, t.o.id]]);
      if (t.r) ps.push([t.r, [t.s.id, t.o.id, t.r]]);
      ps.forEach(function (p, i) {
        if (i) h += '<i aria-hidden="true">›</i>';
        h += i === ps.length - 1 ? '<b aria-current="page">' + esc(p[0]) + '</b>' : '<button type="button" data-r="' + esc(JSON.stringify(p[1])) + '">' + esc(p[0]) + '</button>';
      });
      return h + '</nav>';
    }
    function pinta() {
      if (!D) return;
      var t = troba(), h = miga(t);
      if (!t.s) h += societat();
      else if (!t.o) h += sector(t.s);
      else if (!t.r) h += ofici(t.s, t.o);
      else h += rol(t.s, t.o, t.r);
      caixa.innerHTML = h;
    }
    function societat() {
      var rols = 0, tx = 0, ofs = {}; D.sectors.forEach(function (s) { s.oficis.forEach(function (o) { if (!ofs[o.id]) { ofs[o.id] = 1; rols += o.rols.length; tx += 2 * o.ix.length; } }); });
      var h = '<p class="soc-res">Una societat és un gran mapa de valor. Hi ha <b>' + D.activitats + ' activitats</b> oficials en <b>' + D.sectors.length + ' sectors</b>; <b>' + D.ambOfici + '</b> ja tenen el seu ofici dibuixat, amb <b>' + Object.keys(ofs).length + ' oficis</b>, <b>' + rols + ' rols</b> i <b>' + tx + ' transaccions</b>. Les altres ' + D.pendents + ' les va escrivint el guardià, de deu en deu. Toca un sector.</p><div class="soc-g">';
      D.sectors.slice().sort(function (a, b) { return b.oficis.length - a.oficis.length || a.nom.localeCompare(b.nom); }).forEach(function (s) {
        var pc = s.activitats ? Math.round(100 * s.ambOfici / s.activitats) : 0;
        h += '<button type="button" data-r="' + esc(JSON.stringify([s.id])) + '"' + (s.oficis.length ? '' : ' data-buit') + '><b>' + esc(s.nom) + '</b><span>' + pl(s.oficis.length, 'ofici', 'oficis') + ' · ' + s.ambOfici + ' de ' + s.activitats + ' activitats</span><span class="soc-barra" aria-hidden="true"><i style="width:' + pc + '%"></i></span></button>';
      });
      h += '</div>';
      if (D.ponts.length) h += '<div class="soc-p"><h3>Els ponts</h3><p class="soc-m">Els rols que surten a molts oficis. Són els que lliguen un sector amb un altre quan es junten els mapes d\'un poble.</p><ul>' +
        D.ponts.map(function (p) { return '<li><b>' + esc(p[0]) + '</b> <span class="soc-m">· a ' + pl(p[1], 'ofici', 'oficis') + '</span></li>'; }).join('') + '</ul></div>';
      return h;
    }
    function sector(s) {
      var h = '<p class="soc-res"><b>' + esc(s.nom) + '</b>: ' + s.activitats + ' activitats oficials, ' + s.ambOfici + ' amb ofici propi. ' + (s.activitats - s.ambOfici ? 'Les altres ' + (s.activitats - s.ambOfici) + ' esperen el guardià.' : '') + '</p>';
      if (s.oficis.length) {
        h += '<div class="soc-g">' + s.oficis.map(function (o) {
          return '<button type="button" data-r="' + esc(JSON.stringify([s.id, o.id])) + '"><b>' + esc(o.nom) + '</b><span>' + pl(o.rols.length, 'rol', 'rols') + ' · ' + pl(2 * o.ix.length, 'transacció', 'transaccions') + '</span><span>' + esc(ESTAT[o.estat] || o.estat) + ' · CNAE ' + esc(o.cnae.join(', ')) + '</span></button>';
        }).join('') + '</div>';
      } else h += '<p>Encara no hi ha cap ofici d\'aquest sector. Mentrestant, aquests són els seus rols de sempre.</p>';
      if (s.rols.length) h += '<div class="soc-p"><h3>Els rols de sempre del sector</h3><p class="soc-m">On es posen en un castell: el pom de dalt decideix, el tronc porta, la pinya sosté.</p><ul>' +
        s.rols.map(function (r) { return '<li>' + esc(r[0]) + (CASTELL[r[1]] ? ' <span class="soc-e">' + CASTELL[r[1]] + '</span>' : '') + '</li>'; }).join('') + '</ul></div>';
      return h;
    }
    function ofici(s, o) {
      var h = '<p class="soc-res"><b>' + esc(o.nom) + '</b> <span class="soc-e">' + esc(ESTAT[o.estat] || o.estat) + '</span>' + (o.centre ? '<br><span class="soc-m">Al centre: ' + esc(o.centre) + '</span>' : '') + '</p><p>Toca un rol per veure les seves transaccions: el que lliura i el que rep.</p><div class="soc-g">';
      o.rols.forEach(function (r) {
        var n = 2 * o.ix.filter(function (x) { return x[0] === r || x[1] === r; }).length;
        h += '<button type="button" data-r="' + esc(JSON.stringify([s.id, o.id, r])) + '"' + (n ? '' : ' data-buit') + '><b>' + esc(r) + '</b><span>' + pl(n, 'transacció', 'transaccions') + (r === o.centre ? ' · al centre' : '') + '</span></button>';
      });
      return h + '</div>';
    }
    function linia(qui, que, tipus, k) {
      return '<span style="--c:var(--k-' + (k || 'none') + ')"' + (tipus === 'T' ? '' : ' data-i') + '>' + esc(que) + '<br><span class="soc-e">' + (tipus === 'T' ? 'tangible' : 'intangible') + '</span>' + (k ? '<span class="soc-k" style="--c:var(--k-' + k + ')">' + esc(capa(k)) + '</span>' : '') + ' <span class="soc-m">' + esc(qui) + '</span></span>';
    }
    function rol(s, o, r) {
      var dona = [], rep = [];
      o.ix.forEach(function (x) {
        if (x[0] === r) { dona.push(linia('a ' + x[1], x[3], x[2], x[6])); rep.push(linia('de ' + x[1], x[5], x[4], x[7])); }
        else if (x[1] === r) { rep.push(linia('de ' + x[0], x[3], x[2], x[6])); dona.push(linia('a ' + x[0], x[5], x[4], x[7])); }
      });
      var h = '<p class="soc-res"><b>' + esc(r) + '</b>, a ' + esc(o.nom) + '.</p><p class="soc-m">Cada transacció és un lliurament d\'un rol a un altre. És <b>tangible</b> si es pot reclamar (contracte, diners, producte) i <b>intangible</b> si es dona sense contracte (saber, confiança, recomanació). Veure els intangibles és el que fa diferent un mapa de valor. El color és la capa del lliurament, del cos al propòsit.</p>';
      h += '<div class="soc-p"><h3>Els lliuraments que dona</h3>' + (dona.length ? '<div class="soc-x">' + dona.join('') + '</div>' : '<p class="soc-m">Encara no hi ha cap transacció escrita.</p>') + '</div>';
      h += '<div class="soc-p"><h3>Els lliuraments que rep</h3>' + (rep.length ? '<div class="soc-x">' + rep.join('') + '</div>' : '<p class="soc-m">Encara no hi ha cap transacció escrita.</p>') + '</div>';
      var altres = o.rols.filter(function (x) { return x !== r; });
      if (altres.length) h += '<p class="soc-m">Els altres rols d\'aquest ofici:</p><p>' + altres.map(function (x) { return '<button type="button" class="soc-v" data-r="' + esc(JSON.stringify([s.id, o.id, x])) + '">' + esc(x) + '</button>'; }).join('') + '</p>';
      return h;
    }
    function clic(e) { var b = e.target.closest('[data-r]'); if (!b || !caixa.contains(b)) return; try { va(JSON.parse(b.getAttribute('data-r'))); } catch (er) {} }
    caixa.addEventListener('click', clic);
    return { treu: function () { viu = false; caixa.removeEventListener('click', clic); caixa.classList.remove('soc'); caixa.innerHTML = ''; } };
  }
  raiz.CervellSocietat = { munta: munta };
})(typeof window !== 'undefined' ? window : this);
