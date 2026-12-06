/* El rol i la seva formació · cada rol d'un mapa de valor té una família, i
 * cada família té el seu mòdul de formació (m1–m22) i diu si és un pont.
 * ─────────────────────────────────────────────────────────────────────────────
 * L'Álvaro (06/12/2026), pas 2 de «Qui fa què»: els rols pont i l'enllaç de
 * cada rol al seu mòdul. Un rol pont és el que no és de cap ofici en concret:
 * el mateix ajuntament, la mateixa gent que recomana, els mateixos proveïdors
 * surten a la fleca, a l'escola i al càmping. Són els que lliguen els mapes
 * d'un poble quan es junten. La direcció, l'equip o les operacions són de
 * cada ofici i no fan de pont.
 *
 * Una sola regla per a tot el SOS: build-base-vna.js l'aplica a societat.json
 * (el cervell, «Qui fa què»), i qualsevol mapa la pot fer servir al navegador.
 * L'ordre de FAMILIES importa: guanya la primera que encaixa amb el nom del rol
 * («Vecino que recomienda» és de qui recomana, no del veïnat). Si cap no
 * encaixa, mana el lloc al castell; si tampoc, «Qualsevol rol» (m22).
 *
 *   RolModul.de(nom, castell, centre) → { id, nom, m, pont, motiu }
 *     (centre = true si el rol és l'organització del centre del mapa: és la
 *      direcció del seu propi mapa, mai un pont)
 *   RolModul.enllac(m)        → '/SOS/formacio.html#m10'
 * Navegador: window.RolModul. Node: require().
 */
(function (g) {
'use strict';
/* [id, nom (ca), mòdul, pont, per què aquest mòdul (ca), paraules del nom] */
var FAMILIES = [
  ['recomana', 'Qui recomana', 'm10', true, 'porta gent nova amb la seva paraula', /recomien|recomana|prescript/],
  ['mitjans', 'Mitjans i comunicació', 'm10', true, 'explica el que es fa a fora', /medios|comunicaci|premsa|prensa|periodist|creador de contenido|reputaci|publicidad/],
  ['administracio', 'Ajuntament i administració', 'm7', true, 'obre la participació de la ciutadania', /ayuntamiento|administraci|servicio publico|servei public|funcionari|autoridad|alcalde|politic|diplomat|institucion|atencion ciudadana|ente de turismo|proteccion civil/],
  ['financament', 'Qui finança', 'm12', true, 'hi posa diners o els demana', /financ|ayuda|\bpac\b|subvenc|donante|patrocin|asegurador|mutua|investment|cartera|portfolio|banker/],
  ['govern', 'Juntes, socis i federacions', 'm5', true, 'pren les decisions de tots', /junta|gobierno|asociaci|socios|socias|miembros|profesionales asociados|federaci|lliga|cooperativa/],
  ['normativa', 'Gestoria i normativa', 'm13', true, 'porta els tràmits i la forma jurídica', /gestori|juridic|regulator|compliance|cumpliment|normativ|legal|laboral|aduanas|registro/],
  ['salut', 'Salut i cures', 'm11', true, 'cuida les persones i media', /cuid|social|pacient|salud|sanitari|medic|metge|infermer|enfermer|fisioter|terapeut|residencia|profesional que deriva/],
  ['formacio', 'Escoles i formació', 'm16', true, 'ensenya i acompanya', /\bformaci|formador|docent|profesor|tutor|escuela|escola|academia|universidad|colegio|examinador|orientador|psicopedag|educaci|monitor|entrenador|investig|ampa/],
  ['comunitat', 'Veïnat i entitats', 'm9', true, 'aplega el barri i en condueix les trobades', /vecin|barrio|entidades|comunidad|voluntari|dinamizador|ciudadania|beneficiari|territorio|emprendimiento|empleo/],
  ['plataforma', 'Plataformes digitals', 'm1', true, 'és una eina digital que fan servir molts oficis', /plataforma/],
  ['proveidors', 'Proveïdors i productors', 'm6', true, 'proveeix diversos oficis alhora', /proveedor|productor|fabricante|agricultor|ganader|viticultor|comercio|taller|transportist|mayorista|representad|suministro|aprovision|compras|comprador \/|materiales|repuestos/],
  ['xarxa', 'Aliats i espais', 'm6', true, 'col·labora amb diversos oficis', /colaborador|aliad|red de salas|red local|red profesional|socio local|freelance|coworking|espacio|organizador|salas|festival|restaurantes|actividades|bar de|^tienda|^bodega|casa rural|estudio|despacho|^centros? |instalacion|propiedad del local|propietari|guias de la zona|universidades/],
  ['web', 'Web i botiga en línia', 'm19', false, 'porta la web sense perdre posicionament', /\bweb\b|ecommerce/],
  ['digital', 'Tecnologia', 'm1', false, 'tria les eines i guarda les dades', /digital|tecnolog|\btic\b|sistemas|agritech|innovaci|product manager|i\+d|infraestructura/],
  ['dades', 'Dades i anàlisi', 'm8', false, 'fa servir les dades amb criteri', /analista|analyst|crm|datos|previsi|riesgo|actuari|economista|revenue/],
  ['qualitat', 'Qualitat i avaluació', 'm14', false, 'mesura si es fa bé', /evaluaci|evaluador|calidad|qualitat|auditor|quality|qa |inspecci|seguimiento|arbitr|taxador|valoraci/],
  ['comercial', 'Comercial i atenció', 'm10', false, 'acull i fidelitza', /venta|comercial|account|business development|relationship|atencion al cliente|merchandis|fideliz|suscripcion|audiencia|marca|booking/],
  ['consultoria', 'Consultoria i assessorament', 'm3', false, 'mapa rols i intercanvis', /consult|asesor|tecnico agronomo|senior|associate/],
  ['equip', 'Equip', 'm22', false, 'treballa amb l\'assistent d\'IA dia a dia', /equipo|personal|trabajador|empleada|empleado\b|staff|artist|interprete|compania|temporero|guia|camarero|chef|ejecutor|supervisor|operari|operador|repartidor|conductor|tecnico|ingenier|geolog|metalurg|veterinari|traductor|cap d'equip|especialista/],
  ['operacions', 'Operacions i logística', 'm21', false, 'connecta els fluxos de feina', /logistic|almacen|transport|ruta|flota|milla|mantenimiento|operaci|planta|produccion|proceso|limpieza|recepci|pisos|housekeeping|settlement|perforaci|residuos|cadena/],
  ['direccio', 'Direcció', 'm17', false, 'veu qui aporta què a l\'organització', /direcci|director|empleador|managing partner|partner especialista|gerente|gerencia|titular|managing|socio director|\bcio\b|promotor|jefe|cap de|empleador|coordinador|responsable|controller|interventor|planificador/],
  ['gent', 'Clients i públic', 'm7', true, 'és la ciutadania: la mateixa gent passa per tots els oficis', /client|huesped|visitant|viajer|comensal|public|espectador|invitad|campista|deportista|corredor|usuario|inquilino|grupos|empresa|afici|alumn|estudiant|residente|asistente|participante|familia|abonado|miembro|comprador/]
];
var CASTELL = { pom_de_dalt: 'direccio', laterals: 'qualitat', mans: 'comercial', tronc: 'consultoria' };
var ALTRES = ['altres', 'Altres rols', 'm22', false, 'qualsevol rol treballa amb l\'assistent d\'IA'];

var net = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
var obj = function (f) { return { id: f[0], nom: f[1], m: f[2], pont: f[3], motiu: f[4] }; };
var perId = {}; FAMILIES.concat([ALTRES]).forEach(function (f) { perId[f[0]] = f; });

/* La família d'un rol pel seu nom i, si no n'hi ha prou, pel lloc al castell. */
function de(nom, castell, centre) {
  if (centre) return obj(perId.direccio);
  var n = net(nom);
  for (var i = 0; i < FAMILIES.length; i++) if (FAMILIES[i][5].test(n)) return obj(FAMILIES[i]);
  return obj(perId[CASTELL[castell]] || ALTRES);
}
var familia = function (id) { return perId[id] ? obj(perId[id]) : null; };
var families = function () { return FAMILIES.concat([ALTRES]).map(obj); };
/* L'enllaç estable al mòdul (formacio.html té un id per mòdul, m1–m22). */
var enllac = function (m) { return /^m\d+$/.test(m || '') ? '/SOS/formacio.html#' + m : '/SOS/formacio.html'; };

var RolModul = { de: de, familia: familia, families: families, enllac: enllac };
if (typeof module !== 'undefined' && module.exports) module.exports = RolModul;
else g.RolModul = RolModul;
})(typeof window !== 'undefined' ? window : this);
