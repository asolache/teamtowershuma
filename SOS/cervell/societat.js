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
 * Pas 2 (06/12/2026): cada rol porta el seu mòdul de formació (m1–m22, amb
 * l'enllaç estable a formacio.html) i hi ha els rols pont, els que lliguen
 * sectors: #societat/pont/<família>. La regla és SOS/lib/rol-modul.js.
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
    '.soc-a{display:inline-flex;align-items:center;min-height:44px;padding:6px 14px;margin:6px 0 0;border-radius:999px;background:var(--k-vijnana);color:#fff;text-decoration:none;font-weight:600}' +
    '.soc-f{font-size:.85rem;color:var(--s-m)}' +
    '.soc li a.soc-f{display:inline-flex;align-items:center;min-height:44px;color:var(--s-t)}' +
    '.soc button:focus-visible,.soc a:focus-visible{outline:2px solid #2563eb;outline-offset:2px}';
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
      if (ruta[0] === 'pont') { var f = D.ponts.filter(function (x) { return x.id === ruta[1]; })[0]; return { pont: f || null, ponts: !f }; }
      var s = ruta[0] && D.sectors.filter(function (x) { return x.id === ruta[0]; })[0];
      var o = s && ruta[1] && s.oficis.filter(function (x) { return x.id === ruta[1]; })[0];
      var r = o && ruta[2] && o.rols.indexOf(ruta[2]) >= 0 ? ruta[2] : null;
      return { s: s || null, o: o || null, r: r };
    }
    function miga(t) {
      var h = '<nav class="soc-mig" aria-label="On ets">', ps = [['La societat', []]];
      if (t.ponts || t.pont) ps.push(['Els rols pont', ['pont']]);
      if (t.pont) ps.push([D.families[t.pont.id][0], ['pont', t.pont.id]]);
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
      if (t.pont) h += pont(t.pont);
      else if (t.ponts) h += ponts();
      else if (!t.s) h += societat();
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
      if (D.ponts.length) h += '<div class="soc-p"><h3>Els rols pont</h3><p class="soc-m">' + PONT + '</p>' + targetesPont(D.ponts.slice(0, 6)) +
        (D.ponts.length > 6 ? '<button type="button" class="soc-v" data-r="' + esc(JSON.stringify(['pont'])) + '">Tots els ' + D.ponts.length + ' rols pont</button>' : '') + '</div>';
      return h;
    }
    var PONT = 'Els rols que no són d\'un sol ofici: el mateix ajuntament, la mateixa gent que recomana, els mateixos proveïdors surten a la fleca, a l\'escola i al càmping. Són els que lliguen un sector amb un altre quan es junten els mapes d\'un poble.';
    function modul(m) { var x = D.moduls[m]; return x ? 'Mòdul ' + m.slice(1) + ' · ' + x[0] : ''; }
    function targetesPont(ll) {
      return '<div class="soc-g">' + ll.map(function (p) {
        var f = D.families[p.id];
        return '<button type="button" data-r="' + esc(JSON.stringify(['pont', p.id])) + '"><b>' + esc(f[0]) + '</b><span>lliga ' + pl(p.sectors, 'sector', 'sectors') + ' · a ' + pl(p.oficis, 'ofici', 'oficis') + '</span><span class="soc-f">' + esc(modul(f[1])) + '</span></button>';
      }).join('') + '</div>';
    }
    function ponts() { return '<p class="soc-res">' + PONT + '</p>' + targetesPont(D.ponts); }
    /* La formació d'una família de rols: el mòdul, per què, i l'enllaç estable. */
    function formacio(fid) {
      var f = D.families[fid], x = f && D.moduls[f[1]];
      if (!x) return '';
      return '<div class="soc-p"><h3>La seva formació</h3><p><b>' + esc(modul(f[1])) + '</b><br><span class="soc-m">' + esc(x[1]) + '</span></p><p class="soc-m">Per què: ' + esc(f[3]) + '.</p><a class="soc-a" href="/SOS/formacio.html#' + esc(f[1]) + '">Obre el mòdul ' + esc(f[1].slice(1)) + '</a></div>';
    }
    function pont(p) {
      var f = D.families[p.id], sec = {}; D.sectors.forEach(function (s) { sec[s.id] = s; });
      var h = '<p class="soc-res"><b>' + esc(f[0]) + '</b> lliga ' + pl(p.sectors, 'sector', 'sectors') + ': surt a ' + pl(p.oficis, 'ofici', 'oficis') + '. Toca\'n un per veure què hi dona i què hi rep.</p>' + formacio(p.id);
      h += '<div class="soc-g">' + p.on.map(function (w) {
        var s = sec[w[0]], o = s && s.oficis.filter(function (x) { return x.id === w[1]; })[0];
        return o ? '<button type="button" data-r="' + esc(JSON.stringify(w)) + '"><b>' + esc(w[2]) + '</b><span>' + esc(o.nom) + '</span><span class="soc-f">' + esc(s.nom) + '</span></button>' : '';
      }).join('') + '</div>';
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
        s.rols.map(function (r) { var f = D.families[r[2]]; return '<li>' + esc(r[0]) + (CASTELL[r[1]] ? ' <span class="soc-e">' + CASTELL[r[1]] + '</span>' : '') + (f ? '<br><a class="soc-f" href="/SOS/formacio.html#' + esc(f[1]) + '">' + esc(modul(f[1])) + '</a>' : '') + '</li>'; }).join('') + '</ul></div>';
      return h;
    }
    function ofici(s, o) {
      var h = '<p class="soc-res"><b>' + esc(o.nom) + '</b> <span class="soc-e">' + esc(ESTAT[o.estat] || o.estat) + '</span>' + (o.centre ? '<br><span class="soc-m">Al centre: ' + esc(o.centre) + '</span>' : '') + '</p><p>Toca un rol per veure les seves transaccions: el que lliura i el que rep.</p><div class="soc-g">';
      o.rols.forEach(function (r, i) {
        var f = D.families[(o.f || [])[i]];
        var n = 2 * o.ix.filter(function (x) { return x[0] === r || x[1] === r; }).length;
        h += '<button type="button" data-r="' + esc(JSON.stringify([s.id, o.id, r])) + '"' + (n ? '' : ' data-buit') + '><b>' + esc(r) + '</b><span>' + pl(n, 'transacció', 'transaccions') + (r === o.centre ? ' · al centre' : '') + '</span>' + (f ? '<span class="soc-f">' + (f[2] ? 'Pont · ' : '') + esc(modul(f[1])) + '</span>' : '') + '</button>';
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
      var fid = (o.f || [])[o.rols.indexOf(r)], pt = D.ponts.filter(function (x) { return x.id === fid; })[0];
      if (pt) h += '<div class="soc-p"><h3>És un rol pont</h3><p class="soc-m">És de la família <b>' + esc(D.families[fid][0]) + '</b>, que surt a ' + pl(pt.oficis, 'ofici', 'oficis') + ' i lliga ' + pl(pt.sectors, 'sector', 'sectors') + '.</p><button type="button" class="soc-v" data-r="' + esc(JSON.stringify(['pont', fid])) + '">On més surt</button></div>';
      h += formacio(fid);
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
