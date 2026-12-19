/* El primer flux de nivell 2 · un formulari del web entra al CRM sol
   ─────────────────────────────────────────────────────────────────────────
   Netlify crida una funció que es diu exactament `submission-created` cada
   vegada que un formulari rep un enviament verificat (el que Netlify marca com
   a brossa no hi arriba). Aquí el passem a Zoho CRM com a lead.

   Les tres coses que no es negocien (backlog, «Un CRM que s'actualitza sol»):

   · **Cap clau al client.** Les credencials de Zoho viuen a les variables
     d'entorn de Netlify. Sense elles, la funció no fa res i ho diu al registre:
     el formulari segueix arribant per correu com sempre.
   · **Cap dada personal al registre.** El registre de Netlify el pot llegir
     qui administra el lloc; només hi escrivim el formulari i el resultat.
   · **Només els formularis de la llista.** Un formulari nou no envia res al
     CRM fins que algú l'hi afegeix aquí a propòsit.

   Variables d'entorn (Netlify › Site configuration › Environment variables):
     ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN  · obligatòries
     ZOHO_DC        · centre de dades: eu (per defecte), com, in, com.au, jp…
     ZOHO_DRY_RUN   · «1» per provar: munta el lead i no l'envia
     ZOHO_LEAD_SOURCE · opcional; si el vostre CRM té el valor a la llista
                        «Lead Source», s'hi posa. Si no, l'origen va a la
                        descripció, que no pot fallar.

   La guia per obtenir-les és a SOS/knowledge/dev/guia-zoho-nivell2.md. */

import { magatzem } from '../lib/magatzem.mjs';
import K from '../../SOS/lib/kanban.js';
import * as RS from '../lib/resposta.mjs';
import { registra } from '../lib/ia-router.mjs';

export const FORMULARIS = {
  'diagnostic-org': 'Diagnòstic d\'organització (web)',
  /* La comanda de la pàgina de preus (SOS/pressupost.html). Encara no hi ha
     passarela de pagament: la comanda entra com a lead i es confirma per
     correu amb la factura. */
  'comanda': 'Comanda des de la pàgina de preus (web)',
  /* Els dos botons de la pàgina que rep el lead abans de la visita
     (SOS/tools/pagina-lead.js) porten a /visita/. `ref` és la referència
     aleatòria de la seva pàgina, i és l'únic «obert» que sabem: no hi ha píxel.
     Fins al pas 9 del backlog crea un lead nou; no marca el que ja hi és. */
  'visita': 'Visita des de la pàgina del lead (web)',
  /* L'espai de client (/cliente/): el primer diagnòstic d'un client web, amb
     les seves respostes, el mapa en JSON i el nivell de web que tria. */
  'cliente-web': 'Espai de client · primer diagnòstic (web)',
  /* «Habla con una persona» (14/11/2026): el formulari comú de totes les
     pàgines del lloc (SOS/lib/recorrido.js), que substitueix els `mailto`
     solts. Porta el perfil de qui escriu i la marca per on ha entrat. */
  'contacto': 'Parla amb una persona (web)'
};
/* Els perfils del recorregut, en paraules del CRM. */
const PERFIL = {
  negocio: 'Té un negoci (pime o autònom)', empresa: 'Porta una empresa o un equip',
  consultor: 'Consultor o formador', comunidad: 'Comunitat o entitat', cliente: 'Ja és client'
};
const RESPOSTA = { si: 'Vol la visita', no: 'Diu que el mapa no és així' };

const net = v => (v == null ? '' : String(v)).trim();
const tall = (v, n) => { const s = net(v); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

/* El nom en dos camps, perquè Zoho exigeix `Last_Name`: tot el que no és el
   primer mot hi va, i si només n'hi ha un, va sencer a `Last_Name`. */
function parteixNom(nom) {
  const t = net(nom).split(/\s+/).filter(Boolean);
  if (t.length < 2) return { First_Name: '', Last_Name: t[0] || 'Sense nom' };
  return { First_Name: t[0], Last_Name: t.slice(1).join(' ') };
}

/* Del que envia el formulari al lead de Zoho. Pura, per poder-la provar. */
export function aLead(formName, d, opts = {}) {
  const origen = FORMULARIS[formName];
  if (!origen) return null;
  const lead = Object.assign(parteixNom(d.nom), {
    Email: tall(d.mail, 100),
    Phone: tall(d.tel, 30),
    Designation: tall(d.carrec, 100),
    Company: tall(d.orgNom, 200) || tall(d.nom, 200) || 'Sense organització',
    Website: tall(d.web, 255),
    City: tall(d.municipi, 100),
    Description: tall([
      /* La regla de marca de Zoho: «Marca: X» a la primera línia. */
      d.marca && 'Marca: ' + tall(d.marca, 40),
      'Origen: ' + origen,
      d.perfil && 'Perfil: ' + (PERFIL[net(d.perfil)] || tall(d.perfil, 40)),
      d.de && 'Ve de: ' + tall(d.de, 40),
      d.pagina && 'Des de: ' + tall(d.pagina, 120),
      d.tema && 'Tema: ' + tall(d.tema, 120),
      d.missatge && 'Missatge: ' + net(d.missatge),
      d.resposta && 'Resposta: ' + (RESPOSTA[net(d.resposta)] || tall(d.resposta, 40)),
      d.ref && 'Pàgina del lead: ' + tall(d.ref, 40),
      d.dediqueu && 'A què es dediquen: ' + net(d.dediqueu),
      d.paquet && 'Comanda: ' + net(d.paquet) + (d.preu ? ' · ' + net(d.preu) : ''),
      d.quan && 'Quan: ' + net(d.quan),
      d.notes && 'Notes: ' + net(d.notes),
      d.objectiu && 'Objectiu: ' + net(d.objectiu),
      d.nivel && 'Nivell de web: ' + net(d.nivel),
      d.privacidad && 'Privacitat: ' + tall(d.privacidad, 120),
      d.capas && 'Capes: ' + tall(d.capas, 80),
      d.ia && 'IA de /cliente/: ' + tall(d.ia, 120),
      d.termini && 'Termini: ' + net(d.termini),
      d.decideix && 'Qui decideix: ' + net(d.decideix),
      d.ampliacio && 'Ho amplien així: ' + net(d.ampliacio),
      d.rols && 'Rols de la xarxa sense porta: ' + net(d.rols),
      d.resum && '\n' + net(d.resum)
    ].filter(Boolean).join('\n'), 32000)
  });
  const n = parseInt(d.persones, 10);
  if (n > 0) lead.No_of_Employees = n;
  if (opts.leadSource) lead.Lead_Source = opts.leadSource;
  Object.keys(lead).forEach(k => { if (lead[k] === '') delete lead[k]; });
  return lead;
}

export function config(env) {
  const dc = net(env.ZOHO_DC) || 'eu';
  if (!/^[a-z.]{2,8}$/.test(dc)) return { ok: false, motiu: 'ZOHO_DC no és un centre de dades' };
  const falta = ['ZOHO_CLIENT_ID', 'ZOHO_CLIENT_SECRET', 'ZOHO_REFRESH_TOKEN'].filter(k => !net(env[k]));
  if (falta.length) return { ok: false, motiu: 'falten ' + falta.join(', ') };
  return {
    ok: true, dc,
    accounts: 'https://accounts.zoho.' + dc,
    api: 'https://www.zohoapis.' + dc,
    dryRun: net(env.ZOHO_DRY_RUN) === '1',
    leadSource: net(env.ZOHO_LEAD_SOURCE)
  };
}

/* Un enviament, de cap a peus. `fetchFn` i `env` s'injecten per als tests. */
export async function processa(body, env, fetchFn = globalThis.fetch) {
  let ev;
  try { ev = JSON.parse(body || '{}'); } catch (e) { return { estat: 'ignorat', motiu: 'cos que no és JSON' }; }
  const p = ev.payload || {};
  const formName = net(p.form_name || (p.data && p.data['form-name']));
  if (!FORMULARIS[formName]) return { estat: 'ignorat', motiu: 'formulari fora de la llista', formName };
  const c = config(env);
  if (!c.ok) return { estat: 'sense-config', motiu: c.motiu, formName };
  const lead = aLead(formName, p.data || {}, c);
  if (c.dryRun) return { estat: 'prova', formName, lead, camps: Object.keys(lead) };

  const tok = await fetchFn(c.accounts + '/oauth/v2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      refresh_token: env.ZOHO_REFRESH_TOKEN, client_id: env.ZOHO_CLIENT_ID,
      client_secret: env.ZOHO_CLIENT_SECRET, grant_type: 'refresh_token'
    }).toString()
  });
  const tj = await tok.json().catch(() => ({}));
  if (!tok.ok || !tj.access_token) return { estat: 'error', motiu: 'token: ' + (tj.error || tok.status), formName };

  const r = await fetchFn(c.api + '/crm/v2/Leads', {
    method: 'POST',
    headers: { 'Authorization': 'Zoho-oauthtoken ' + tj.access_token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: [lead], trigger: ['workflow'] })
  });
  const rj = await r.json().catch(() => ({}));
  const fila = rj.data && rj.data[0];
  if (!r.ok || !fila || fila.status !== 'success') {
    return { estat: 'error', motiu: 'lead: ' + ((fila && fila.code) || rj.code || r.status), formName };
  }
  return { estat: 'creat', formName, id: fila.details && fila.details.id };
}

/* «Habla con una persona» deja también una tarjeta en el tablero de Álvaro
   (14/11/2026, kanban único: el «Lo mío» del panel, `kanban/alvaro` del
   almacén `fitxes`, el mismo de convidats.mjs). Así nadie se queda sin
   respuesta aunque Zoho no esté configurado. Pura, para poder probarla. */
export function targetaContacte(d, ara = new Date()) {
  const nom = tall(d.nom, 60) || 'alguien', que = tall(d.tema, 80) || tall(d.missatge, 80);
  const perfil = PERFIL[net(d.perfil)];
  return { id: 'ct' + ara.getTime().toString(36), text: tall('Contestar a ' + nom + (que ? ': ' + que : ''), 200), col: 'todo',
    qui: 'equipo', tipus: 'gestion', entregable: 'La respuesta enviada' + (perfil ? ' · ' + perfil : ''),
    origen: { tipus: 'contacto', id: tall(d.pagina, 80), nom: 'Habla con una persona' },
    creat: ara.toISOString().slice(0, 10), act: ara.toISOString() };
}
export async function apuntaTarjeta(body, reg, ara = new Date()) {
  if (!reg) return false;
  let ev; try { ev = JSON.parse(body || '{}'); } catch (e) { return false; }
  const p = ev.payload || {}, formName = net(p.form_name || (p.data && p.data['form-name']));
  if (formName !== 'contacto') return false;
  const c = targetaContacte(p.data || {}, ara);
  await reg.set('kanban/alvaro', K.fusiona(await reg.get('kanban/alvaro'), { cards: [c] }));
  return c;
}

/* I l'esborrany de resposta (lib/resposta.mjs): espera al panell, al costat de
   la targeta, fins que l'Àlvaro l'envia ell. Sense clau d'IA, la fila hi és
   igual, amb l'esborrany buit. */
export async function proposaResposta(body, card, reg, env, fetchFn = globalThis.fetch, comptes = null, ara = new Date()) {
  if (!reg || !card) return null;
  const d = ((JSON.parse(body || '{}').payload || {}).data) || {};
  const r = await RS.esborrany(d, env, fetchFn).catch(() => ({ estat: 'error' }));
  if (r.usd) await registra(comptes, { projecte: RS.IA.projecte, tasca: RS.IA.tasca, model: (r.ia || {}).model || RS.IA.model, usd: r.usd, usage: (r.ia || {}).usage }, ara).catch(() => {});
  await reg.set(RS.DOC, RS.afegeix(await reg.get(RS.DOC), card.id, d, r.estat === 'fet' ? r.text : '', ara));
  return r.estat;
}

export const handler = async (event) => {
  const r = await processa(event.body, process.env);
  const fx = magatzem(event, 'fitxes');
  const t = await apuntaTarjeta(event.body, fx).catch(() => false);
  if (t) { r.tarjeta = true; r.borrador = await proposaResposta(event.body, t, fx, process.env, undefined, magatzem(event, 'ia-router')).catch(() => 'error'); }
  /* Al registre, mai el lead: només què ha passat. */
  console.log('[submission-created]', JSON.stringify({ estat: r.estat, formName: r.formName, motiu: r.motiu, id: r.id, camps: r.camps, tarjeta: !!r.tarjeta, borrador: r.borrador }));
  return { statusCode: 200, body: JSON.stringify({ estat: r.estat }) };
};
