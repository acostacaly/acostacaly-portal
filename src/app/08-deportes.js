/* =========================================================
   DEPORTES — resultados, próximos partidos, tablas y noticias
   ========================================================= */
// Todas las competiciones que sigue el radar (id ESPN numérico → para leer el marcador global del día).
// chip: aparece como botón propio en Deportes; el resto se ve en "Todas" y "En vivo".
const COMPS = [
  ['col.1', 'Liga BetPlay', 'Colombia', 650, 1], ['col.copa', 'Copa Colombia', 'Colombia', 8313, 1], ['col.superliga', 'Superliga', 'Colombia', 19112], ['col.2', 'Torneo BetPlay (Primera B)', 'Colombia', 3910],
  ['seleccion', 'Selección', 'Selección Colombia', 0, 1],
  ['conmebol.libertadores', 'Libertadores', 'Sudamérica', 783, 1], ['conmebol.sudamericana', 'Sudamericana', 'Sudamérica', 5454, 1], ['conmebol.recopa', 'Recopa', 'Sudamérica', 8333],
  ['arg.1', 'Argentina', 'Sudamérica', 745, 1], ['arg.copa', 'Copa Argentina', 'Sudamérica', 8107], ['bra.1', 'Brasileirão', 'Sudamérica', 630, 1], ['bra.copa_do_brazil', 'Copa do Brasil', 'Sudamérica', 8306],
  ['chi.1', 'Chile', 'Sudamérica', 640], ['uru.1', 'Uruguay', 'Sudamérica', 680], ['per.1', 'Perú', 'Sudamérica', 670], ['ecu.1', 'Ecuador', 'Sudamérica', 660],
  ['par.1', 'Paraguay', 'Sudamérica', 3934], ['bol.1', 'Bolivia', 'Sudamérica', 620], ['ven.1', 'Venezuela', 'Sudamérica', 3949],
  ['mex.1', 'Liga MX', 'Norteamérica', 760], ['usa.1', 'MLS', 'Norteamérica', 770], ['concacaf.champions', 'Concachampions', 'Norteamérica', 5699],
  ['uefa.champions', 'Champions', 'Europa', 775, 1], ['uefa.europa', 'Europa League', 'Europa', 776], ['uefa.europa.conf', 'Conference League', 'Europa', 20296], ['uefa.nations', 'Nations League', 'Europa', 2395],
  ['eng.1', 'Premier', 'Europa', 700, 1], ['eng.fa', 'FA Cup', 'Europa', 3918], ['eng.league_cup', 'Copa de la Liga (Inglaterra)', 'Europa', 3920],
  ['esp.1', 'LaLiga', 'Europa', 740, 1], ['esp.copa_del_rey', 'Copa del Rey', 'Europa', 3951], ['esp.super_cup', 'Supercopa de España', 'Europa', 8102],
  ['ita.1', 'Serie A', 'Europa', 730, 1], ['ita.coppa_italia', 'Copa Italia', 'Europa', 3956], ['ita.super_cup', 'Supercopa de Italia', 'Europa', 8103],
  ['ger.1', 'Bundesliga', 'Europa', 720, 1], ['ger.dfb_pokal', 'Copa de Alemania', 'Europa', 3954], ['fra.1', 'Ligue 1', 'Europa', 710], ['por.1', 'Portugal', 'Europa', 715], ['ned.1', 'Países Bajos', 'Europa', 725],
  ['fifa.cwc', 'Mundial de Clubes', 'Mundo', 5501], ['fifa.intercontinental_cup', 'Copa Intercontinental', 'Mundo', 22902],
].map(([id, n, g, espn, chip]) => ({ id, n, g, espn, chip: !!chip }));
// Competiciones donde se busca a la Selección Colombia
const SEL_COMPS = { 606: 'Mundial', 787: 'Eliminatorias', 780: 'Copa América', 3922: 'Amistoso', 5694: 'Mundial Sub-20', 5697: 'Mundial Sub-17', 3924: 'Juegos Olímpicos',
  795: 'Mundial Femenino', 3923: 'Amistoso femenino', 20865: 'Mundial Femenino Sub-17', 3925: 'Olímpicos femenino' };
const SEL_SLUGS = { 'fifa.world': 606, 'fifa.worldq.conmebol': 787, 'conmebol.america': 780, 'fifa.friendly': 3922, 'fifa.world.u20': 5694, 'fifa.world.u17': 5697, 'fifa.friendly.w': 3923 };
const SEL_SLUG_DE = Object.fromEntries(Object.entries(SEL_SLUGS).map(([s, n]) => [n, s]));
const LIGAS_DEP = [{ id: 'hoy', n: 'Todas' }, { id: 'vivo', n: 'En vivo', sinTabla: true }, ...COMPS.filter(c => c.chip).map(c => c.id === 'seleccion' ? { ...c, sinTabla: true } : c)];
const GRUPOS_DEP = [['Colombia', 'col'], ['Selección Colombia', 'sel'], ['Sudamérica', 'sud'], ['Norteamérica', 'nor'], ['Europa', 'eur'], ['Mundo', 'mun']];
const POR_ESPN = Object.fromEntries(COMPS.filter(c => c.espn).map(c => [c.espn, c.id]));
const nomLiga = id => (COMPS.find(l => l.id === id) || {}).n || '';
let depDatos = null, depLiga = 'hoy', depVista = 'prox', depTablas = {}, depNot = 'nac';
// v54: deporte elegido (fútbol, ciclismo, tenis, más) y datos de los otros deportes
const DEPS = [{ id: 'futbol', n: 'Fútbol' }, { id: 'tenis', n: 'Tenis' }, { id: 'ciclismo', n: 'Ciclismo' }, { id: 'mas', n: 'Más deportes' }];   // v70: Tenis antes que Ciclismo
let depDep = 'futbol';   // v63: Deportes siempre abre en Fútbol, su categoría principal
const otros = store.get('depOtros1', { t: 0, tf1: 0, tenis: [], nba: [], mlb: [], f1: null });
// v70: más ligas en Más deportes (NFL, NHL, UFC) y vista Próximos / Resultados en tenis, ciclismo y más deportes
for (const k of ['tenis', 'nba', 'nfl', 'nhl', 'mlb', 'ufc']) if (!Array.isArray(otros[k])) otros[k] = [];
let otroVista = 'prox', masF = 'todos';
let otrosErr = false;
if (!LIGAS_DEP.some(l => l.id === depLiga)) depLiga = 'hoy';

const ESPN = 'https://site.api.espn.com/apis';
const PAIS = { Japan: 'Japón', Egypt: 'Egipto', Brazil: 'Brasil', Peru: 'Perú', Mexico: 'México', 'United States': 'Estados Unidos', USA: 'Estados Unidos', Canada: 'Canadá', Panama: 'Panamá', Haiti: 'Haití',
  Spain: 'España', France: 'Francia', Germany: 'Alemania', Italy: 'Italia', England: 'Inglaterra', Netherlands: 'Países Bajos', Belgium: 'Bélgica', Croatia: 'Croacia', Switzerland: 'Suiza', Poland: 'Polonia',
  Sweden: 'Suecia', Norway: 'Noruega', Denmark: 'Dinamarca', Scotland: 'Escocia', Wales: 'Gales', Ireland: 'Irlanda', Ukraine: 'Ucrania', Turkey: 'Turquía', Greece: 'Grecia', Morocco: 'Marruecos',
  Cameroon: 'Camerún', 'Ivory Coast': 'Costa de Marfil', Tunisia: 'Túnez', Algeria: 'Argelia', 'South Africa': 'Sudáfrica', Mali: 'Malí', 'South Korea': 'Corea del Sur', 'Korea Republic': 'Corea del Sur',
  'North Korea': 'Corea del Norte', 'New Zealand': 'Nueva Zelanda', 'Saudi Arabia': 'Arabia Saudita', Qatar: 'Catar', Iran: 'Irán', Iraq: 'Irak', 'United Arab Emirates': 'Emiratos Árabes', Uzbekistan: 'Uzbekistán' };
const pais = n => { let suf = ''; const m = /\s+(?:U-?|Sub-?)(\d{2})$/i.exec(n || ''); if (m) { suf = ' Sub-' + m[1]; n = n.slice(0, -m[0].length).trim(); } n = String(n).replace(/\s+(Women|W)$/i, ''); return (PAIS[n] || n) + suf; };
// Compacta un partido de ESPN
function compactaPartido(e) {
  const c = (e.competitions || [])[0] || {}; let loc = null, vis = null;
  // v141: el calendario de un equipo trae el marcador como objeto ({ displayValue }) y el logo en una lista
  const gol = s => s === undefined || s === null || s === '' ? null : typeof s === 'object' ? (s.displayValue ?? (s.value ?? null)) : s;
  const eq = k => ({ n: k.team.shortDisplayName || k.team.displayName, full: k.team.displayName, ab: k.team.abbreviation, tid: k.team.id || k.id || '', logo: k.team.logo || ((k.team.logos || [])[0] || {}).href || '', g: gol(k.score), win: !!k.winner,
    pe: k.shootoutScore === undefined || k.shootoutScore === null || k.shootoutScore === '' ? null : +k.shootoutScore });
  (c.competitors || []).forEach(k => { if (k.homeAway === 'home') loc = eq(k); else vis = eq(k); });
  if (!loc || !vis) return null;
  const est = e.status || c.status || {}, ty = est.type || {};
  // def: cómo se definió el partido (pen = penales, aet = tiempo extra), según el estado de ESPN
  const def = /PEN|SHOOTOUT/i.test(ty.name || '') ? 'pen' : /AET|EXTRA/i.test(ty.name || '') ? 'aet' : '';
  // v141: goles y expulsiones del partido (vienen en el marcador del día: no cuesta otra consulta)
  const ev = [];
  for (const d of c.details || []) {
    if (d.shootout || !(d.scoringPlay || d.redCard)) continue;
    const a = (d.athletesInvolved || [])[0] || {}, lado = String((d.team || {}).id) === String(loc.tid) ? 'l' : String((d.team || {}).id) === String(vis.tid) ? 'v' : '';
    if (!lado) continue;
    ev.push({ k: d.scoringPlay ? 'g' : 'r', m: ((d.clock || {}).displayValue || '').replace(/'/g, '′'), j: a.shortName || a.displayName || '', l: lado, x: d.ownGoal ? 'ag' : d.penaltyKick ? 'pen' : '' });
  }
  const p = { id: e.id, f: e.date || c.date, st: ty.state || 'pre', det: ty.shortDetail || ty.detail || '', min: est.displayClock || '', loc, vis, sede: (c.venue || {}).fullName || '', nota: ((c.notes || [])[0] || {}).headline || '', def };
  if (ev.length) p.ev = ev.slice(0, 16);
  return p;
}
// Partidos definidos por penales, tiempo extra o global (v38).
// ESPN escribe las notas en inglés ("River Plate win 4-2 on penalties"); aquí se pasan a español.
function notaUna(t) {
  t = String(t || '').trim().replace(/\.$/, ''); let m;
  const V = '(?:win|won|wins|advance|advances|advanced)';
  if ((m = new RegExp(`^(.+?) (${V}) (\\d+)-(\\d+) on penalties$`, 'i').exec(t))) return `${m[1]} ${/^adv/i.test(m[2]) ? 'avanza' : 'ganó'} ${m[3]}-${m[4]} en penales`;
  if ((m = new RegExp(`^(.+?) (${V}) (\\d+)-(\\d+) on aggregate$`, 'i').exec(t))) return `${m[1]} ${/^adv/i.test(m[2]) ? 'avanza' : 'ganó'} ${m[3]}-${m[4]} en el global`;
  if ((m = new RegExp(`^(.+?) ${V} on away goals$`, 'i').exec(t))) return `${m[1]} avanza por gol de visitante`;
  if ((m = new RegExp(`^(.+?) ${V} (?:after|in) extra[- ]time$`, 'i').exec(t))) return `${m[1]} ganó en tiempo extra`;
  if ((m = /^(.+?) (?:advance|advances|advanced)$/i.exec(t))) return `${m[1]} avanza`;
  if ((m = /^(.+?) leads? (\d+)-(\d+) on aggregate$/i.exec(t))) return `${m[1]} lleva ventaja ${m[2]}-${m[3]} en el global`;
  if ((m = /^(?:aggregate(?: score)?:?|tied|level) (\d+)-(\d+)(?: on aggregate)?$/i.exec(t))) return `Global ${m[1]}-${m[2]}`;
  if (/^(?:tied|level) on aggregate$/i.test(t)) return 'Global empatado';
  if (/^(1st|first) leg$|^leg 1 of 2$/i.test(t)) return 'Partido de ida';
  if (/^(2nd|second) leg$|^leg 2 of 2$/i.test(t)) return 'Partido de vuelta';
  return t;
}
// Las notas pueden venir compuestas ("2nd Leg - Tied on aggregate"): se traduce cada parte
const partesNota = t => String(t || '').split(/\s+[-–]\s+/).map(x => x.trim()).filter(Boolean);
const notaEs = t => partesNota(t).map(notaUna).join(' · ');
// Parte que dice quién ganó o pasó (va destacada); el resto (ida, vuelta, global parcial) queda en gris
const RE_DEFINE = /\b(?:win|won|wins|advance|advances|advanced)\b.*?(?:on (?:penalties|aggregate|away goals)|extra[- ]time)|\b(?:advance|advances|advanced)$/i;
const notaDefine = t => partesNota(t).some(x => RE_DEFINE.test(x));
// Penales del partido: { l, v } con lo que convirtió cada uno, desde ESPN o, si faltan, desde la nota
function penales(p) {
  if (p.loc.pe !== null && p.loc.pe !== undefined && p.vis.pe !== null && p.vis.pe !== undefined) return { l: p.loc.pe, v: p.vis.pe };
  const m = /^(.+?) (?:win|won|wins|advance|advances|advanced) (\d+)-(\d+) on penalties/i.exec(p.nota || ''); if (!m) return null;
  const quien = sinTilde(m[1]), es = t => [t.n, t.full, t.ab].some(x => x && sinTilde(x) === quien);
  const gLoc = es(p.loc) || (!es(p.vis) && p.loc.win);
  return gLoc ? { l: +m[2], v: +m[3] } : { l: +m[3], v: +m[2] };
}
function defPartido(p) {
  const pen = p.def === 'pen' || /pen|shootout/i.test(p.det) || /on penalties/i.test(p.nota || '');
  const aet = !pen && (p.def === 'aet' || /\bAET\b|\bET\b/.test(p.det));
  return { pen, aet, pe: pen ? penales(p) : null };
}
// Reparte los eventos de ESPN en nuestras competiciones (y detecta a la Selección)
function reparte(eventos, ligaFija) {
  const out = {};
  for (const e of eventos || []) {
    const lid = +((/~l:(\d+)/.exec(e.uid || '') || [])[1] || 0), p = compactaPartido(e); if (!p) continue;
    const sel = SEL_COMPS[lid] || (ligaFija && SEL_COMPS[SEL_SLUGS[ligaFija]]);
    if (sel) { if (!/colombia/i.test(p.loc.full + p.vis.full)) continue; for (const k of ['loc', 'vis']) p[k] = { ...p[k], n: pais(p[k].n), full: pais(p[k].full) }; (out.seleccion = out.seleccion || []).push({ ...p, comp: sel, lg: SEL_SLUG_DE[lid] || (ligaFija && ligaFija !== 'seleccion' ? ligaFija : '') }); continue; }
    const id = POR_ESPN[lid] || ligaFija; if (!id) continue;
    p.lg = id;   // v141: liga de ESPN, para abrir la ficha del partido
    (out[id] = out[id] || []).push(p);
  }
  return out;
}
const ymdE = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const diaMas = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymdE(d); };
// Capas de datos (todas se piden directo a ESPN desde el celular; el servidor quedó fuera porque ESPN lo bloqueó):
//  · dia:    ayer, hoy y mañana de TODAS las ligas (3 consultas) → marcadores y "en vivo", cada 1–5 min
//  · semana: 6 días atrás y 8 adelante (12 consultas) → "Todas", cada 30 min
//  · mes:    calendario completo de la liga elegida (2 consultas), cada 30 min
const depCapas = store.get('depCapas2', { dia: null, semana: null, mes: {} });
async function capaTodas(dias) {
  const res = await Promise.allSettled(dias.map(d => getJSON(`${ESPN}/site/v2/sports/soccer/all/scoreboard?dates=${d}&limit=500`, 15000)));
  const ok = res.filter(r => r.status === 'fulfilled'); if (!ok.length) return null;
  return reparte(ok.flatMap(r => r.value.events || []));
}
async function capaMes(l) {
  const d = new Date(), m0 = ymdE(d).slice(0, 6); d.setDate(1); d.setMonth(d.getMonth() + 1); const m1 = ymdE(d).slice(0, 6);
  const meses = new Date().getDate() < 12 ? (() => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() - 1); return [ymdE(x).slice(0, 6), m0, m1]; })() : [m0, m1];
  const slugs = l === 'seleccion' ? Object.keys(SEL_SLUGS) : [l];
  const res = await Promise.allSettled(slugs.flatMap(sl => meses.map(m => getJSON(`${ESPN}/site/v2/sports/soccer/${sl}/scoreboard?dates=${m}&limit=300`, 15000).then(j => reparte(j.events, sl)))));
  const ok = res.filter(r => r.status === 'fulfilled'); if (!ok.length) return null;
  return ok.flatMap(r => r.value[l] || []);
}
// v71: estado en vivo de NBA/NFL/NHL/MLB en español
const detEs = s => String(s || '').replace(/\bEnd of (\w+)/i, 'Fin del $1').replace(/\b(1st|2nd|3rd|4th|5th|6th|7th|8th|9th)\b/g, m => parseInt(m) + '.º').replace(/\bHalftime\b/i, 'Medio tiempo').replace(/\bOT\b/g, 'Prórroga').replace(/\bSO\b/g, 'Penales').replace(/\b(Top|Bot|Bottom|Mid)\b/g, m => ({ Top: 'Alta', Bot: 'Baja', Bottom: 'Baja', Mid: 'Mitad' })[m]).replace(/\s+-\s+/, ' · ').replace(/\bDelayed\b/i, 'Demorado');
/* vivo:regla · v126 · prueba en src/pruebas/vivo_prueba.js (node src/pruebas/vivo_prueba.js)
   Algo sale "EN VIVO" solo si la fuente lo dice Y el dato es reciente Y no pasó el tiempo que puede durar.
   No depende de que ESPN avise el final: el teléfono también lo da por terminado por reloj.
   · VIVO_MAX: horas desde el inicio tras las cuales ya terminó, diga lo que diga la fuente.
   · VIVO_DURA: lo que dura normalmente. Si el dato tiene más de 15 min (caché del teléfono, sin señal,
     ESPN no respondió) y ya pasó ese tiempo, se da por terminado en vez de dejarlo "en vivo" pegado. */
const VIVO_MAX = { futbol: 3, tenis: 6, nba: 3.5, nhl: 3.5, nfl: 4.5, mlb: 5, f1: 3, ufc: 7 };
const VIVO_DURA = { futbol: 2, tenis: 2.5, nba: 2.5, nhl: 2.5, nfl: 3.25, mlb: 3, f1: 2, ufc: 4 };
const VIVO_DATO_VIEJO = 15 * 60e3;
function vivoSano(p, tDato, dep, ahora) {
  if (!p || p.st !== 'in') return p;
  ahora = ahora || Date.now();
  const ini = new Date(p.f).getTime(), dura = ahora - ini, h = 36e5;
  if (!isFinite(ini) || dura < 0) return p;
  const viejo = !tDato || ahora - tDato > VIVO_DATO_VIEJO;
  if (dura > (VIVO_MAX[dep] || 4) * h || (viejo && dura > (VIVO_DURA[dep] || 2.5) * h)) return { ...p, st: 'post', det: 'Final', min: '', viejo: true };
  return p;
}
/* vivo:fin */
// Tenis, NBA, NFL, NHL, Grandes Ligas, Fórmula 1 y UFC: la misma regla, con la hora en que llegaron sus datos.
// Cambia los datos guardados en su sitio (la próxima descarga los reemplaza de todos modos).
function saneaOtros(ahora) {
  ahora = ahora || Date.now();
  const lista = (k, t) => { if (Array.isArray(otros[k])) otros[k] = otros[k].map(p => vivoSano(p, t, k, ahora)); };
  lista('tenis', otros.t); lista('nba', otros.t); lista('nfl', otros.t); lista('nhl', otros.t); lista('mlb', otros.t);
  if (otros.f1 && Array.isArray(otros.f1.ses)) otros.f1.ses = otros.f1.ses.map(x => vivoSano(x, otros.tf1 || otros.t, 'f1', ahora));
  if (Array.isArray(otros.ufc)) otros.ufc = otros.ufc.map(e => ({ ...e, peleas: (e.peleas || []).map(x => vivoSano(x, otros.tufc || otros.t, 'ufc', ahora)) }));
}
function armaDep() {
  const m = {}, ahora = Date.now();
  // Cada partido recuerda cuándo se pidió su capa: así se sabe si su "en vivo" es reciente o viene de la caché.
  const pon = (l, ps, t) => { m[l] = m[l] || new Map(); (ps || []).forEach(p => m[l].set(p.id, [p, t])); };
  for (const l in depCapas.mes) pon(l, depCapas.mes[l].ps, depCapas.mes[l].t);
  for (const capa of [depCapas.semana, depCapas.dia]) if (capa) for (const l in capa.ligas) pon(l, capa.ligas[l], capa.t);
  const ligas = {}; for (const l in m) ligas[l] = [...m[l].values()].map(([p, t]) => vivoSano(p, t, 'futbol', ahora)).sort((a, b) => a.f.localeCompare(b.f));
  depDatos = { ligas, act: new Date((depCapas.dia || {}).t || Date.now()).toISOString() };
  puntoVivo();
}
// Punto rojo en el ícono de Deportes del menú: solo mientras haya partidos en vivo.
// Usa los mismos datos que ya se refrescan (cada minuto si hay vivo), sin consultas extra a ESPN.
function puntoVivo() {
  const b = document.querySelector('.menu button[data-ir="p-deportes"]'); if (!b) return;
  const fresco = depCapas.dia && Date.now() - depCapas.dia.t < 10 * 60e3;   // datos viejos no prenden el punto
  let n = fresco && depDatos ? Object.values(depDatos.ligas).flat().filter(p => p.st === 'in').length : 0;
  try { n += vivosOtros(); } catch (e) { fallo(e); }   // tenis, NBA, Fórmula 1 y Grandes Ligas también prenden el punto
  b.classList.toggle('vivo', n > 0);
  b.setAttribute('aria-label', n ? `Deportes, ${n} en vivo` : 'Deportes');
  try { pintarDeps(); } catch (e) { fallo(e); }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  try {   // al volver a la app: si había vivo o los datos ya están viejos, se piden de nuevo una sola vez
    const habia = !!document.querySelector('.menu button.vivo'), edad = depCapas.dia ? Date.now() - depCapas.dia.t : 1e9;
    revisarVivos(); puntoVivo(); if (edad > 2 * 60e3 && (habia || edad > 10 * 60e3)) cargarDeportes(true);
  } catch (e) { fallo(e); }
});
let depCargando = null;
async function cargarDeportes(forzar) {
  try { cargarOtros(forzar); } catch (e) { fallo(e); }
  if (depCargando) return depCargando;
  depCargando = (async () => {
    const t = Date.now(), tareas = [];
    if (forzar || !depCapas.dia || t - depCapas.dia.t > 60e3)
      tareas.push(capaTodas([diaMas(-1), diaMas(0), diaMas(1)]).then(l => { if (l) depCapas.dia = { t: Date.now(), ligas: l }; }));
    if (!depCapas.semana || t - depCapas.semana.t > 30 * 60e3)
      tareas.push(capaTodas([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8].map(diaMas)).then(l => { if (l) depCapas.semana = { t: Date.now(), ligas: l }; }));
    // v126: si el calendario de la liga trae algo en vivo, se vuelve a pedir cada minuto (antes cada 30 min y el "en vivo" se quedaba)
    const mesVivo = l => depCapas.mes[l] && (depCapas.mes[l].ps || []).some(p => p.st === 'in');
    for (const l of new Set([depLiga, miEq && miEq.l].filter(Boolean))) if (COMPS.some(c => c.id === l) && (!depCapas.mes[l] || t - depCapas.mes[l].t > (mesVivo(l) ? 60e3 : 30 * 60e3)))
      tareas.push(capaMes(l).then(ps => { if (ps) depCapas.mes[l] = { t: Date.now(), ps }; }));
    await Promise.allSettled(tareas);
    for (const k in depCapas.mes) if (t - depCapas.mes[k].t > 6 * 3600e3) delete depCapas.mes[k];
    try { store.set('depCapas2', depCapas); } catch { depCapas.mes = {}; try { store.set('depCapas2', depCapas); } catch (e) { fallo(e); } }
    armaDep();
    if (!Object.keys(depDatos.ligas).length) { $('#dPartidos').innerHTML = '<p class="err">No se pudieron cargar los partidos. Revisa tu conexión.</p>'; return; }
    pintarDeportes(); try { pintarMiEq(); } catch (e) { fallo(e); }
    try { feedPortada.refrescarDep(); } catch (e) { fallo(e); }   // v126: el bloque de fútbol del inicio también se actualiza
  })().finally(() => { depCargando = null; });
  return depCargando;
}
function guardarCacheDep() {}
// v126: cada minuto y al volver a la app se aplica otra vez la regla con la hora de ahora, aunque no lleguen datos
// nuevos (sin señal o ESPN sin responder). Solo se repinta si cambió lo que está en vivo.
function firmaVivos() {
  const f = [];
  try { if (depDatos) for (const l in depDatos.ligas) for (const p of depDatos.ligas[l]) if (p.st === 'in') f.push(p.id); } catch (e) { fallo(e); }
  try { for (const k of ['tenis', 'nba', 'nfl', 'nhl', 'mlb']) for (const p of otros[k] || []) if (p.st === 'in') f.push(k + p.id); if (otros.f1 && otros.f1.ses) otros.f1.ses.forEach((x, i) => { if (x.st === 'in') f.push('f1' + i); }); for (const e of otros.ufc || []) for (const x of e.peleas || []) if (x.st === 'in') f.push('ufc' + x.id); } catch (e) { fallo(e); }
  return f.sort().join(',');
}
function revisarVivos() {
  const antes = firmaVivos();
  try { saneaOtros(); } catch (e) { fallo(e); }
  try { if (depDatos) armaDep(); } catch (e) { fallo(e); }
  if (firmaVivos() === antes) return;
  try { if (depDatos && Object.keys(depDatos.ligas).length) pintarDeportes(); } catch (e) { fallo(e); }
  try { if (depDep !== 'futbol') pintarOtro(); } catch (e) { fallo(e); }
  try { puntoVivo(); feedPortada.refrescarDep(); } catch (e) { fallo(e); }
}
async function cargarTabla(l) {
  if (depTablas[l] && Date.now() - depTablas[l].t < 10 * 60e3) return depTablas[l].d;
  const j = await getJSON(`${ESPN}/v2/sports/soccer/${l}/standings`, 12000);
  const hijos = j.children || [{ name: j.name, standings: j.standings }];
  const d = { grupos: hijos.map(g => ({ n: g.name, filas: ((g.standings || {}).entries || []).map(en => { const s = {}; (en.stats || []).forEach(x => s[x.name] = x.displayValue); return { pos: +s.rank || 0, n: en.team.shortDisplayName || en.team.displayName, logo: ((en.team.logos || [])[0] || {}).href || '', pj: s.gamesPlayed, g: s.wins, e: s.ties, p: s.losses, dg: s.pointDifferential, pts: s.points, nota: (en.note || {}).description || '', color: (en.note || {}).color || '' }; }).sort((a, b) => (a.pos || 99) - (b.pos || 99)) })).filter(g => g.filas.length) };
  depTablas[l] = { t: Date.now(), d };
  return d;
}

const fechaCorta = d => { const x = new Date(d); return `${DIA_C ? DIA_C[x.getDay()] : ''} ${x.getDate()} ${MES_C[x.getMonth()]}`.trim(); };
const horaCorta = d => new Date(d).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }).replace(/\s*p\.\s*m\./i, ' pm').replace(/\s*a\.\s*m\./i, ' am');
const diaClave = d => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`; };
function etiquetaDia(d) {
  const hoyK = diaClave(new Date()), k = diaClave(d);
  if (k === hoyK) return 'Hoy';
  const m = new Date(); m.setDate(m.getDate() + 1); if (k === diaClave(m)) return 'Mañana';
  const a = new Date(); a.setDate(a.getDate() - 1); if (k === diaClave(a)) return 'Ayer';
  return cap(fechaCorta(d));
}
function filaPartido(p, conLiga) {
  const d = defPartido(p), pe = d.pe;
  // Ganador por penales aunque ESPN no marque winner (datos viejos guardados)
  const ganaPen = pe && pe.l !== pe.v ? (pe.l > pe.v ? 'loc' : 'vis') : null;
  const eq = (t, otro, lado) => { const gana = p.st === 'post' && (ganaPen ? ganaPen === lado : t.win), pierde = p.st === 'post' && (ganaPen ? ganaPen !== lado : otro.win);
    return `<div class="pt-eq${gana ? ' gana' : ''}${pierde ? ' pierde' : ''}${pe ? ' con-pe' : ''}">
      ${t.logo ? `<img src="${esc(t.logo)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '<i></i>'}<span>${esc(t.n)}</span>${pe ? `<em class="pe" title="Penales">${esc(pe[lado === 'loc' ? 'l' : 'v'])}</em>` : ''}<b>${p.st === 'pre' || t.g === null ? '' : esc(t.g)}</b></div>`; };
  const estado = p.st === 'in' ? `<span class="vivo">EN VIVO</span><small>${d.pen ? 'Penales' : esc(p.min || detEs(p.det))}</small>`
    : p.st === 'post' ? `<span class="fin">Final</span>${d.pen ? '<span class="def-b pen">Penales</span>' : d.aet ? '<span class="def-b">Tiempo extra</span>' : ''}`
    : `<span class="hora">${esc(horaCorta(p.f))}</span>${/postp|aplaz|susp|canc/i.test(p.det) ? `<small class="aviso">${esc(p.det)}</small>` : ''}`;
  // Línea destacada: quién ganó y cómo se definió
  let defin = '';
  if (p.st === 'post' && pe && ganaPen) { const g = p[ganaPen], w = Math.max(pe.l, pe.v), l = Math.min(pe.l, pe.v);
    defin = `<b>${esc(g.n)}</b> ganó ${w}-${l} en penales`; }
  else if (p.st === 'post' && notaDefine(p.nota)) defin = esc(notaUna(partesNota(p.nota).find(x => RE_DEFINE.test(x)))).replace(/^(.+?) (ganó|avanza)/, '<b>$1</b> $2');
  // En el pie va lo que no quedó en la línea destacada
  const nota = (defin ? partesNota(p.nota).filter(x => !RE_DEFINE.test(x)) : partesNota(p.nota)).map(notaUna).join(' · ');
  const pie = [conLiga ? nomLiga(conLiga) : '', p.comp || '', nota].filter(Boolean).join(' · ');
  // v141: los goles van debajo del marcador (quién y en qué minuto); tocar el partido abre su ficha
  const goles = p.st !== 'pre' && p.ev ? p.ev.filter(x => x.k === 'g') : [];
  const lineaG = lado => goles.filter(x => x.l === lado).map(x => `${esc(x.j)} ${esc(x.m)}${x.x === 'pen' ? ' (p)' : x.x === 'ag' ? ' (ag)' : ''}`).join(', ');
  const gl = goles.length ? `<div class="pt-gol">${['loc', 'vis'].map(k => { const t = lineaG(k === 'loc' ? 'l' : 'v'); return t ? `<span><i aria-hidden="true">⚽</i>${esc(p[k].n)}: ${t}</span>` : ''; }).join('')}</div>` : '';
  return `<div class="pt${p.st === 'in' ? ' en-vivo' : ''}${d.pen && p.st !== 'pre' ? ' def-pen' : ''}${p.lg ? ' tap' : ''}"${p.lg ? ` data-pt="${esc(p.id)}" role="button" tabindex="0" aria-label="Ver ficha: ${esc(p.loc.n)} contra ${esc(p.vis.n)}"` : ''}><div class="pt-est">${estado}</div><div class="pt-eqs">${eq(p.loc, p.vis, 'loc')}${eq(p.vis, p.loc, 'vis')}</div>
    ${defin ? `<div class="pt-def"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v3a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 12v4M8 20h8M9.5 16h5l.5 4h-6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg><span>${defin}</span></div>` : ''}
    ${gl}${pie ? `<div class="pt-nota">${esc(pie)}</div>` : ''}</div>`;
}
function grupoPorDia(lista, conLiga) {
  let html = '', dia = '';
  lista.forEach(({ p, l }) => { const k = p.st === 'in' ? 'Ahora' : etiquetaDia(p.f); if (k !== dia) { dia = k; html += `<div class="pt-dia">${k}</div>`; } html += filaPartido(p, conLiga ? l : null); });
  return html;
}
function partidosDe(l) { return ((depDatos && depDatos.ligas[l]) || []).map(p => ({ p, l })); }
function pintarLigas() {
  $('#dLigas').innerHTML = LIGAS_DEP.map(l => {
    const vivos = depDatos ? (l.id === 'hoy' || l.id === 'vivo' ? COMPS.flatMap(x => partidosDe(x.id)) : partidosDe(l.id)).filter(x => x.p.st === 'in').length : 0;
    if (l.id === 'vivo') return `<button data-l="vivo" class="ch-vivo${depLiga === 'vivo' ? ' on' : ''}${vivos ? ' hay' : ''}"><i class="pv"></i>En vivo${vivos ? ` <b>${vivos}</b>` : ''}</button>`;
    return `<button data-l="${l.id}" class="${l.id === depLiga ? 'on' : ''}">${l.n}${vivos ? ' <i class="pv"></i>' : ''}</button>`;
  }).join('');
}
async function pintarDeportes() {
  if (depDep !== 'futbol') { try { aplicarDep(); pintarOtro(); } catch (e) { fallo(e); } return; }
  pintarLigas(); try { pintarMiEq(); pintarResumen(); } catch (e) { fallo(e); }
  const liga = LIGAS_DEP.find(l => l.id === depLiga);
  $('#dAct').textContent = liga.id === 'vivo' ? 'Partidos que se están jugando ahora' : liga.g ? liga.g : 'Fútbol · todas las ligas';
  $('#dVista').closest('.dep-top').hidden = liga.id === 'vivo';
  const sinTabla = liga.id === 'hoy' || liga.sinTabla;
  if (sinTabla && depVista === 'tabla') depVista = 'res';
  $$('#dVista button').forEach(b => { b.classList.toggle('on', b.dataset.v === depVista); b.hidden = b.dataset.v === 'tabla' && sinTabla; });
  $$('#dVista button[data-v="res"]').forEach(b => b.textContent = 'Resultados');
  $$('#dVista button[data-v="prox"]').forEach(b => b.textContent = 'Próximos');
  const box = $('#dPartidos');
  if (!depDatos) { box.innerHTML = '<span class="skel" style="height:180px"></span>'; return; }
  const ahora = Date.now();
  if (depVista === 'tabla') {
    box.innerHTML = '<span class="skel" style="height:220px"></span>';
    try {
      const t = await cargarTabla(liga.id); if (depLiga !== liga.id || depVista !== 'tabla') return;
      box.innerHTML = t.grupos.length ? t.grupos.map(g => `<div class="tb">${t.grupos.length > 1 ? `<div class="pt-dia">${esc(g.n)}</div>` : ''}
        <table><thead><tr><th>#</th><th class="eq">Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr></thead><tbody>
        ${g.filas.map(f => `<tr${f.color ? ` style="--z:#${esc(f.color)}"` : ''} title="${esc(f.nota)}"><td class="ps">${f.pos || ''}</td><td class="eq">${f.logo ? `<img src="${esc(f.logo)}" alt="" loading="lazy">` : ''}<span>${esc(f.n)}</span></td><td>${esc(f.pj)}</td><td>${esc(f.dg)}</td><td class="pts">${esc(f.pts)}</td></tr>`).join('')}
        </tbody></table></div>`).join('') + (t.grupos.some(g => g.filas.some(f => f.nota)) ? `<div class="tb-leyenda">${[...new Map(t.grupos.flatMap(g => g.filas).filter(f => f.nota).map(f => [f.nota, f.color])).entries()].slice(0, 5).map(([n, c]) => `<span><i style="background:#${esc(c)}"></i>${esc(n)}</span>`).join('')}</div>` : '')
        : '<p class="vacio">Tabla no disponible para esta competición.</p>';
    } catch { box.innerHTML = '<p class="err">No se pudo cargar la tabla.</p>'; }
    return;
  }
  let lista;
  if (liga.id === 'vivo') {
    // Todos los partidos en vivo, agrupados por región y competición
    const bloques = GRUPOS_DEP.map(([g, rc]) => {
      const ligas = COMPS.filter(l => l.g === g).map(l => ({ l, ps: partidosDe(l.id).filter(x => x.p.st === 'in') })).filter(x => x.ps.length);
      if (!ligas.length) return '';
      return `<section class="reg reg-${rc}"><div class="reg-h"><span class="reg-band"></span><b>${g}</b><small>${plural(ligas.reduce((s, x) => s + x.ps.length, 0), 'en vivo', 'en vivo')}</small></div>
        ${ligas.map(x => `<div class="lg-h">${esc(x.l.n)}</div>${x.ps.map(y => filaPartido(y.p)).join('')}`).join('')}</section>`;
    }).join('');
    if (bloques) { box.innerHTML = bloques + `<p class="dep-act">Se actualiza solo cada minuto · ${esc(horaCorta(depDatos.act || Date.now()))}</p>`; return; }
    const prox = COMPS.flatMap(l => partidosDe(l.id)).filter(x => x.p.st === 'pre' && new Date(x.p.f) > ahora - 3 * 3600e3 && new Date(x.p.f) - ahora < 36 * 3600e3)
      .sort((a, b) => a.p.f.localeCompare(b.p.f)).slice(0, 5);
    // v141: el menú puede decir "8 en vivo" por baloncesto o hockey; aquí se explica y se lleva a ese deporte
    let otrosV = ''; try { const vt = vivosDe('tenis'), vm = vivosDe('mas'); if (vt + vm) otrosV = `<div class="dep-otrov">${vm ? `<button data-ird="mas"><i class="pv"></i>${plural(vm, 'partido', 'partidos')} en vivo en Más deportes ›</button>` : ''}${vt ? `<button data-ird="tenis"><i class="pv"></i>${plural(vt, 'partido', 'partidos')} de tenis en vivo ›</button>` : ''}</div>`; } catch (e) { fallo(e); }
    box.innerHTML = `<p class="vacio">No hay fútbol en vivo en este momento.</p>` + otrosV + (prox.length ? `<div class="pt-dia">Lo próximo</div>${prox.map(x => filaPartido(x.p, x.l)).join('')}` : '');
    return;
  }
  if (liga.id === 'hoy') {
    // Todas: primero Colombia, luego Sudamérica y Europa
    const filtra = (todos, lejos) => depVista === 'res'   // la Selección juega poco: se muestra lo de más días atrás y adelante
      ? todos.filter(x => x.p.st === 'in' || (x.p.st === 'post' && ahora - new Date(x.p.f) < (lejos ? 10 : 4) * 864e5)).sort((a, b) => (a.p.st === 'in' ? 0 : 1) - (b.p.st === 'in' ? 0 : 1) || new Date(b.p.f) - new Date(a.p.f)).slice(0, 10)
      // v141: lo que se está jugando también sale en Próximos (es la vista que abre por defecto) y va primero
      : todos.filter(x => x.p.st === 'in' || (x.p.st === 'pre' && new Date(x.p.f) - ahora < (lejos ? 45 : 8) * 864e5 && new Date(x.p.f) > ahora - 3 * 3600e3)).sort((a, b) => (a.p.st === 'in' ? 0 : 1) - (b.p.st === 'in' ? 0 : 1) || a.p.f.localeCompare(b.p.f)).slice(0, 10);
    const bloques = GRUPOS_DEP.map(([g, rc]) => {
      const ligas = COMPS.filter(l => l.g === g).map(l => ({ l, ps: filtra(partidosDe(l.id), l.id === 'seleccion') })).filter(x => x.ps.length);
      if (!ligas.length) return '';
      const n = ligas.reduce((s, x) => s + x.ps.length, 0);
      return `<section class="reg reg-${rc}"><div class="reg-h"><span class="reg-band"></span><b>${g}</b><small>${plural(n, 'partido')}</small></div>
        ${ligas.map(x => x.l.id === 'seleccion' ? [...new Set(x.ps.map(y => y.p.comp))].map(cp => `<div class="lg-h">${esc(cp)}</div>${grupoPorDia(x.ps.filter(y => y.p.comp === cp).map(y => ({ ...y, p: { ...y.p, comp: '' } })))}`).join('') : `<div class="lg-h">${esc(x.l.n)}</div>${grupoPorDia(x.ps)}`).join('')}</section>`;
    }).join('');
    box.innerHTML = bloques || `<p class="vacio">${depVista === 'res' ? 'No hay resultados de los últimos días en estas ligas.' : 'No hay partidos programados en los próximos días.'}</p>`;
    return;
  }
  const ps = partidosDe(liga.id);
  if (depVista === 'res') {
    lista = ps.filter(x => x.p.st !== 'pre').sort((a, b) => (a.p.st === 'in' ? 0 : 1) - (b.p.st === 'in' ? 0 : 1) || new Date(b.p.f) - new Date(a.p.f)).slice(0, 24);
    box.innerHTML = lista.length ? grupoPorDia(lista) : '<p class="vacio">Sin resultados recientes en esta competición.</p>';
  } else {
    lista = [...ps.filter(x => x.p.st === 'in'), ...ps.filter(x => x.p.st === 'pre')].slice(0, 24);   // v141: el partido en vivo, arriba
    box.innerHTML = lista.length ? grupoPorDia(lista) : '<p class="vacio">No hay partidos programados por ahora.</p>';
  }
}
$('#dLigas').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.l === depLiga) return;
  depLiga = b.dataset.l; store.set('depLiga', depLiga);
  b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  pintarDeportes(); if (COMPS.some(c => c.id === depLiga) && (!depCapas.mes[depLiga] || Date.now() - depCapas.mes[depLiga].t > 30 * 60e3)) cargarDeportes();
});
$('#dVista').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; depVista = b.dataset.v; pintarDeportes(); });
$('#dPartidos').addEventListener('click', e => { const b = e.target.closest('[data-ird]'); if (b) irDeporte(b.dataset.ird); });

// Noticias deportivas en tarjetas (mismo gesto que el inicio)
const FEEDS_NAC = new Set(['ascol', 'heraldodep', 'vanguardiadep', 'pubdep', 'eltiempodep', 'eltdepfut', 'semanadep', 'eltiempo', 'semana', 'espectador', 'caracoltv', 'rcn', 'blu', 'nuevosiglo', 'caracolradio', 'colombiano', 'heraldo', 'elpaiscali', 'infobaecol']);
const RE_COL = /colombi|betplay|dimayor|millonarios|atl[eé]tico nacional|am[eé]rica de cali|junior|santa fe|deportivo cali|medell[ií]n|once caldas|tolima|bucaramanga|pereira|james rodr|luis d[ií]az|egan bernal|nairo/i;
const RE_DEP = {
  ciclismo: /ciclis|tour de francia|giro de italia|vuelta a espa|tour colombia|vuelta a colombia|pelot[oó]n|egan|nairo|rigoberto|pogacar|pogačar|vingegaard|contrarreloj|\buci\b|monumento/i,
  tenis: /tenis|\batp\b|\bwta\b|grand slam|wimbledon|roland garros|abierto de australia|us open|alcaraz|sinner|djokovic|sabalenka|swiatek|copa davis|raqueta|camila osorio|daniel gal[aá]n|nicol[aá]s mej[ií]a|emiliana arango|cer[uú]ndolo|etcheverry|sebasti[aá]n b[aá]ez|jo[aã]o fonseca|nicol[aá]s jarry|tabilo|haddad maia|colsanitas/i,
  mas: /\bnba\b|baloncesto|b[aá]squet|f[oó]rmula 1|\bf1\b|gran premio|atletismo|voleibol|v[oó]leibol|b[eé]isbol|\bmlb\b|grandes ligas|boxeo|\bufc\b|patinaje|\bbmx\b|nataci[oó]n|golf|verstappen|hamilton|lebron|levantamiento de pesas|ol[ií]mpic/i,
};
function notasDep() {
  const items = itemsCat('deporte');
  if (depDep !== 'futbol') {   // si casi no hay del deporte elegido, se muestran todas las deportivas
    let f = items.filter(x => RE_DEP[depDep].test(x.title + ' ' + x.summary)); const h = $('#dNotSeg').previousElementSibling;
    if (depDep === 'tenis') { const lat = x => RE_TN_LAT.test(x.title + ' ' + x.summary) ? 1 : 0; f = f.map((x, i) => [x, i]).sort((a, b) => lat(b[0]) - lat(a[0]) || a[1] - b[1]).map(a => a[0]); }   // v104: primero colombianos y latinos
    if (h) h.textContent = f.length >= 2 ? `Noticias de ${depDep === 'mas' ? 'otros deportes' : depDep}` : 'Noticias deportivas';
    return f.length >= 2 ? f : items;
  }
  return items.filter(x => { const nac = FEEDS_NAC.has(x.feed) || RE_COL.test(x.title + ' ' + x.summary); return depNot === 'nac' ? nac : !nac; });
}
mazoDep = crearMazo({ el: $('#dMazo'), cont: $('#dCont'), bPrev: $('#dPrev'), bNext: $('#dNext'), bGuar: $('#dGuar'), bAbrir: $('#dAbrir'),
  lista: notasDep, nombre: () => depDep === 'ciclismo' ? 'ciclismo' : depDep === 'tenis' ? 'tenis' : depDep === 'mas' ? 'otros deportes' : depNot === 'nac' ? 'deportes nacionales' : 'deportes internacionales', clave: 'dep' });
$('#dNotSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.n === depNot) return; depNot = b.dataset.n; $$('#dNotSeg button').forEach(x => x.classList.toggle('on', x === b)); mazoDep.cargar(); });

/* =========================================================
   v54 · MÁS DEPORTES: ciclismo, tenis y más (NBA, Fórmula 1, MLB)
   Igual que el fútbol, cada celular pide los datos directo a ESPN (el servidor quedó bloqueado por ESPN),
   así que el límite se reparte entre las personas y no hay una sola IP que se pueda saturar.
   Se guardan en el teléfono y solo se piden de nuevo cada 5 minutos (cada minuto si hay algo en vivo).
   Ciclismo no tiene una fuente gratuita y abierta con resultados en vivo: va con el calendario 2027 y noticias.
   ========================================================= */
// Calendario de ciclismo 2027 (UCI WorldTour confirmado y Tour Colombia). gran: grandes vueltas y monumentos.
const CICLISMO = [
  ['Tour Colombia', '2027-01-26', '2027-01-31', 1, 'Colombia'], ['UAE Tour', '2027-02-15', '2027-02-21', 0, 'Emiratos Árabes'], ['Strade Bianche', '2027-03-06', '2027-03-06', 0, 'Italia'],
  ['París-Niza', '2027-03-07', '2027-03-14', 0, 'Francia'], ['Tirreno-Adriático', '2027-03-08', '2027-03-14', 0, 'Italia'], ['Milán-San Remo', '2027-03-20', '2027-03-20', 1, 'Italia'],
  ['Volta a Cataluña', '2027-03-22', '2027-03-28', 0, 'España'], ['Tour de Flandes', '2027-04-04', '2027-04-04', 1, 'Bélgica'], ['Vuelta al País Vasco', '2027-04-05', '2027-04-10', 0, 'España'],
  ['París-Roubaix', '2027-04-11', '2027-04-11', 1, 'Francia'], ['Lieja-Bastoña-Lieja', '2027-04-25', '2027-04-25', 1, 'Bélgica'], ['Tour de Romandía', '2027-04-27', '2027-05-02', 0, 'Suiza'],
  ['Giro de Italia', '2027-05-08', '2027-05-30', 1, 'Italia'], ['Tour Auvergne-Rhône-Alpes (antes Dauphiné)', '2027-06-06', '2027-06-13', 0, 'Francia'], ['Tour de Suiza', '2027-06-16', '2027-06-20', 0, 'Suiza'],
  ['Tour de Francia', '2027-07-02', '2027-07-25', 1, 'Francia'], ['Clásica de San Sebastián', '2027-07-31', '2027-07-31', 0, 'España'], ['Mundiales de ciclismo', '2027-08-24', '2027-09-05', 1, 'Francia'],
  ['Vuelta a España', '2027-09-04', '2027-09-26', 1, 'España'], ['Il Lombardía', '2027-10-09', '2027-10-09', 1, 'Italia'],
].map(([n, i, f, gran, p]) => ({ n, i, f, gran: !!gran, p }));
const diaLocal = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
function ciclismoAhora() {
  const h = hoy0(), en = CICLISMO.filter(c => diaLocal(c.i) <= h && diaLocal(c.f) >= h), prox = CICLISMO.filter(c => diaLocal(c.i) > h);
  return { en, prox };
}
const fechaCic = c => c.i === c.f ? fCorta(diaLocal(c.i)) : `${fCorta(diaLocal(c.i))} al ${fCorta(diaLocal(c.f))}`;
const faltan = c => { const d = diaN(diaLocal(c.i)) - diaN(hoy0()); return d === 1 ? 'mañana' : `en ${d} días`; };

// v70 · Resultados de ciclismo: podios finales de cada carrera desde Wikidata (abierta, gratis y con CORS).
// No son en vivo: los voluntarios de Wikidata los suben cuando termina la carrera. Cada celular los pide
// directo y los guarda 12 horas, así que no hay un servidor propio que se sature con muchos usuarios.
const cicRes = store.get('cicRes2', { t: 0, l: [] });
let cicCargando = null, cicErr = 0;
const sinTildeC = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const RE_CIC_SUB = /under ?23|sub-?23|u23|junior|júnior|tomorrow|espoir|baby giro/i;   // v71: categorías menores fuera de 'Grandes carreras'
const RE_CIC_GRANDE = /tour de franc|giro de italia|giro d.italia|vuelta a espana|lombard|roubaix|flandes|flanders|san ?remo|lieja|liege|mundial|world championship|tour colombia|vuelta a colombia|strade bianche|paris-niza|paris-nice|tirreno|dauphine|auvergne|tour de suiza|tour de suisse|pais vasco|catalu|romandia|romandie|uae tour|amstel|flecha valona|fleche wallonne|san sebastian|gante|gent-wevelgem/;
function nombreCic(s) {
  s = String(s || '').replace(/^Anexo:\s*/i, '').replace(/^\d{4}\s+/, '').replace(/\s+(?:de\s+)?\d{4}(?=$|[,\s(])/, '').trim();
  // v71: el Mundial de ruta sale con nombres largos o en inglés
  const mu = s.match(/^UCI Road World Championships\s*[–-]\s*(.+)$/i);
  if (mu) { const x = mu[1].toLowerCase(), cat = /junior/.test(x) ? ' júnior' : /under-?23|u23/.test(x) ? ' sub-23' : '', fe = /women/.test(x);
    s = 'Mundial de ruta · ' + (/time trial/.test(x) ? 'contrarreloj' : 'fondo') + cat + (fe ? ' women' : ''); }
  s = s.replace(/^(Ruta|Contrarreloj) (élite )?(masculina|femenina)? ?en el Campeonato Mundial de Ruta(?: de)?$/i, (m, t, e, g) => 'Mundial de ruta · ' + (/ruta/i.test(t) ? 'fondo' : 'contrarreloj') + (g && /fem/i.test(g) ? ' femenina' : ''));
  const fem = /women|woman|femen|femmes|donne|dames|ladies/i.test(s);
  s = s.replace(/\s*\((?:men|women)'?s?(?: race)?\)/ig, '').replace(/\s+women'?s?\b/ig, '').trim();
  return { n: s, fem: fem && !/femen|femmes|donne|dames/i.test(s) };
}
function cargarCicRes(forzar) {
  if (cicCargando) return cicCargando;
  const t = Date.now();
  if (!forzar && cicRes.l.length && t - cicRes.t < 12 * 36e5) return Promise.resolve();
  if (t - cicErr < 10 * 60e3) return Promise.resolve();
  const d0 = new Date(); d0.setMonth(d0.getMonth() - 12); const d1 = new Date(); d1.setDate(d1.getDate() + 1);
  const q = `SELECT ?r ?rLabel ?wLabel ?d ?iso ?pos WHERE { VALUES (?res ?pos) { (wd:Q20882667 1) (wd:Q20882668 2) (wd:Q20882669 3) }
 ?r wdt:P641 wd:Q3609; p:P1346 ?st. ?st ps:P1346 ?w; pq:P2501 ?res. ?w wdt:P31 wd:Q5. ?r wdt:P580|wdt:P585 ?d.
 OPTIONAL { ?w wdt:P1532 ?c1. ?c1 wdt:P297 ?i1 } OPTIONAL { ?w wdt:P27 ?c2. ?c2 wdt:P297 ?i2 } BIND(COALESCE(?i1, ?i2) AS ?iso)
 FILTER(?d >= "${ymd(d0)}"^^xsd:dateTime && ?d <= "${ymd(d1)}"^^xsd:dateTime)
 SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". } } ORDER BY DESC(?d) LIMIT 900`;
  cicCargando = getJSON('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), 25000).then(j => {
    const carreras = new Map();
    for (const b of ((j.results || {}).bindings || [])) {
      const id = (b.r || {}).value || '', lab = (b.rLabel || {}).value || '', quien = (b.wLabel || {}).value || '', pos = +((b.pos || {}).value || 0);
      if (!id || !pos || /^Q\d+$/.test(lab) || /^Q\d+$/.test(quien) || /etapa|stage|tappa|[ée]tape/i.test(lab)) continue;
      let r = carreras.get(id);
      if (!r) { const nm = nombreCic(lab); r = { id: id.split('/').pop(), n: nm.n, fem: nm.fem, f: ((b.d || {}).value || '').slice(0, 10), p: [] }; carreras.set(id, r); }
      if (!r.p.some(x => x.pos === pos)) r.p.push({ pos, n: quien, iso: ((b.iso || {}).value || '').toUpperCase() });
    }
    const hoyS = ymd(new Date());
    cicRes.l = [...carreras.values()].filter(r => r.f && r.f <= hoyS && r.p.some(x => x.pos === 1)).map(r => ({ ...r, p: r.p.sort((a, b) => a.pos - b.pos) }))
      .sort((a, b) => b.f.localeCompare(a.f)).slice(0, 160);
    cicRes.t = Date.now(); cicErr = 0;
    try { store.set('cicRes2', cicRes); } catch (e) { fallo(e); }
  }).catch(() => { cicErr = Date.now(); }).finally(() => { cicCargando = null; if (depDep === 'ciclismo') pintarOtro(); });
  return cicCargando;
}
const PODIO_EMO = ['🥇', '🥈', '🥉'];
function filaCic(r) {
  const band = x => x.iso && PAIS_BANDERA && /^[A-Z]{2}$/.test(x.iso) ? banderaDe(x.iso) + ' ' : '';
  return `<div class="cic res"><span class="cic-k">${esc(fCorta(diaLocal(r.f)))}</span><span><b>${esc(r.n)}${r.fem ? ' <em class="cic-fem">Femenino</em>' : ''}</b>
    <span class="cic-pod">${r.p.map(x => `<i class="${x.pos === 1 ? 'g' : ''}">${PODIO_EMO[x.pos - 1]} ${band(x)}${esc(x.n)}</i>`).join('')}</span></span></div>`;
}
function htmlCicRes() {
  const L = cicRes.l;
  if (!L.length) return cicErr && !cicCargando ? '<p class="err">No se pudieron cargar los resultados de ciclismo. Intenta más tarde.</p>' : '<span class="skel" style="height:180px"></span>';
  const grandes = L.filter(r => RE_CIC_GRANDE.test(sinTildeC(r.n)) && !RE_CIC_SUB.test(r.n)).slice(0, 10), ids = new Set(grandes.map(r => r.id)), ult = L.filter(r => !ids.has(r.id)).slice(0, 8);
  return (ult.length ? `<div class="pt-dia">Últimas carreras</div>${ult.map(filaCic).join('')}` : '')
    + (grandes.length ? `<div class="pt-dia">Grandes carreras de la temporada</div>${grandes.map(filaCic).join('')}` : '')
    + '<p class="dep-act">Podio final de cada carrera, tomado de Wikidata (base de datos abierta). No son resultados en vivo: aparecen cuando termina la carrera. Las etapas salen en las noticias de abajo.</p>';
}
function htmlCicCal() {
  const { en, prox } = ciclismoAhora();
  return (en.length ? `<div class="pt-dia">En carrera</div>${en.map(c => `<div class="cic on"><span class="cic-k">HOY</span><span><b>${esc(c.n)}</b><small>${esc(c.p)} · ${esc(fechaCic(c))}</small></span></div>`).join('')}` : '')
    + `<div class="pt-dia">Próximas carreras 2027</div>${prox.slice(0, 8).map(c => `<div class="cic${c.gran ? ' gran' : ''}"><span class="cic-k">${esc(faltan(c))}</span><span><b>${esc(c.n)}</b><small>${esc(c.p)} · ${esc(fechaCic(c))}</small></span></div>`).join('') || '<p class="vacio">El calendario 2027 ya pasó. Pronto se carga el de 2028.</p>'}`
    + '<p class="dep-act">Las etapas en curso salen en las noticias de abajo.</p>';
}

// ---------- tenis ----------
const RONDA = [[/^final$/i, 'La final'], [/semi/i, 'Semifinal'], [/quarter/i, 'Cuartos de final'], [/round of 16|4th round|fourth/i, 'Octavos de final'], [/group/i, 'Fase de grupos'],
  [/(?:1st|first) round|round 1$/i, 'Primera ronda'], [/(?:2nd|second) round|round 2$/i, 'Segunda ronda'], [/(?:3rd|third) round|round 3$/i, 'Tercera ronda'], [/qualif/i, 'Clasificación']];
const rondaEs = r => { for (const [re, t] of RONDA) if (re.test(r || '')) return t; return r || ''; };
const TORNEO = { 'Australian Open': 'Abierto de Australia', 'French Open': 'Roland Garros', 'US Open': 'Abierto de Estados Unidos', 'ATP Finals': 'Finales ATP', 'WTA Finals': 'Finales WTA' };
const torneoEs = t => { for (const k in TORNEO) if ((t || '').includes(k)) return t.replace(k, TORNEO[k]); return t || ''; };
function compactaTenis(j, tour) {
  const out = [], ahora = Date.now();
  for (const ev of j.events || []) for (const g of ev.groupings || []) {
    if (!/singles/i.test(((g.grouping || {}).slug) || '')) continue;
    for (const c of g.competitions || []) {
      const ty = (c.status || {}).type || {}, ks = (c.competitors || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
      if (ks.length < 2 || !ks[0].athlete || !ks[1].athlete) continue;
      if (ks.some(k => /^(tbd|tba|bye|qualifier|por definir)$/i.test((k.athlete.displayName || '').trim()))) continue;   // v104: sin filas «por definir»
      const t = new Date(c.date).getTime(), st = ty.state || 'pre';
      if (st !== 'in' && (t < ahora - (st === 'post' ? 14 : 3) * 864e5 || t > ahora + 3 * 864e5)) continue;   // v70: resultados de 2 semanas, próximos de 3 días
      const jug = k => ({ n: k.athlete.shortName || k.athlete.displayName, full: k.athlete.displayName || '', flag: (k.athlete.flag || {}).href || '', pais: (((k.athlete.flag || {}).href || '').match(/\/([a-z]{3})\.png/i) || [])[1] || '', rk: (k.curatedRank || {}).current || 0, win: !!k.winner,
        sets: (k.linescores || []).map(s => [s.value, s.tiebreak === undefined ? null : s.tiebreak]) });
      out.push({ id: c.id, f: c.date, st, det: ty.shortDetail || '', torneo: torneoEs(ev.shortName || ev.name), tour, ronda: rondaEs((c.round || {}).displayName), a: jug(ks[0]), b: jug(ks[1]) });
    }
  }
  return out.sort((a, b) => a.f.localeCompare(b.f)).slice(-200);
}
/* v104 · Tenis con foco en Colombia y Latinoamérica:
   primero colombianos y latinos, luego grandes torneos y figuras; los torneos menores quedan plegados. */
const TN_LAT = new Set('arg bra chi chl mex ecu per uru ury par pry bol ven crc cri dom pur pri esa slv gua gtm hon hnd pan cub nca nic'.split(' '));
const RE_TN_LAT = /camila osorio|daniel gal[aá]n|nicol[aá]s mej[ií]a|emiliana arango|cer[uú]ndolo|etcheverry|sebasti[aá]n b[aá]ez|jo[aã]o fonseca|nicol[aá]s jarry|tabilo|haddad maia|navone|comesa[ñn]a|ugo carabelli|tom[aá]s barrios|garin|thiago monteiro|renata zarazua|podoroska|colsanitas|colombian|latinoameric/i;
const RE_TN_FIG = /\b(alcaraz|sinner|djokovic|zverev|fritz|draper|medvedev|rune|ruud|de minaur|shelton|mensik|men[sš]ík|fonseca|musetti|tsitsipas|tommy paul|sabalenka|swiatek|[sś]wi[aą]tek|gauff|rybakina|pegula|paolini|andreeva|zheng|keys|navarro|anisimova|osaka|mboko|svitolina)\b/i;
const RE_TN_GRAN = /australian open|abierto de australia|roland garros|french open|wimbledon|us open|finals|finales|masters|1000|davis|billie jean|united cup|indian wells|miami|madrid|roma|rome|montreal|toronto|cincinnati|shanghai|par[ií]s|bogot[aá]|r[ií]o|buenos aires|santiago|acapulco|monterrey|los cabos|guadalajara|s[aã]o paulo/i;
const tnLat = k => k.pais === 'col' ? 3 : TN_LAT.has(k.pais) ? 2 : 0;
function pesoTenis(m) {
  const j = k => Math.max(tnLat(k), RE_TN_FIG.test(k.full || k.n) ? 1.5 : 0);   // el número entre paréntesis es la siembra del torneo, no el ranking: no cuenta
  return Math.max(j(m.a), j(m.b)) + (RE_TN_GRAN.test(m.torneo) ? 1 : 0);
}
const tnEsLat = m => tnLat(m.a) || tnLat(m.b);
// Calendario del año por meses (sin fechas exactas, que cambian cada temporada)
const TN_CAL = [['Enero', 'Abierto de Australia'], ['Febrero', 'Gira sudamericana en arcilla: Buenos Aires, Río y Santiago; Acapulco'], ['Marzo', 'Indian Wells y Miami'],
  ['Abril y mayo', 'Madrid y Roma'], ['Mayo y junio', 'Roland Garros'], ['Junio y julio', 'Wimbledon'], ['Agosto y septiembre', 'US Open'], ['Noviembre', 'Finales ATP y WTA, y Copa Davis']];
const htmlTnCal = () => `<div class="pt-dia">La temporada, mes a mes</div><div class="tn-cal">${TN_CAL.map(([m, t]) => `<div><b>${m}</b><span>${t}</span></div>`).join('')}</div>`;
function filaTenis(m, conTorneo) {
  const set = (s, otro) => s.map(([v, tb], i) => { const o = (otro[i] || [])[0]; return `<i class="${v > o ? 'g' : ''}">${v === null || v === undefined ? '' : Math.round(v)}${tb !== null && tb !== undefined ? `<sup>${tb}</sup>` : ''}</i>`; }).join('');
  const jug = (k, o) => `<div class="tn-j${m.st === 'post' && k.win ? ' gana' : ''}${m.st === 'post' && o.win ? ' pierde' : ''}">${k.flag ? `<img src="${esc(k.flag)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '<i></i>'}<span>${esc(k.n)}${k.rk ? ` <small>(${k.rk})</small>` : ''}</span><b class="tn-s">${m.st === 'pre' ? '' : set(k.sets, o.sets)}</b></div>`;
  const estado = m.st === 'in' ? '<span class="vivo">EN VIVO</span>' : m.st === 'post' ? `<span class="fin">${/ret|walk|w\/o/i.test(m.det) ? 'Retiro' : 'Final'}</span>` : `<span class="hora">${esc(horaCorta(m.f))}</span>${etiquetaDia(m.f) !== 'Hoy' ? `<small class="aviso">${esc(etiquetaDia(m.f))}</small>` : ''}`;
  const pie = [conTorneo ? m.torneo : '', m.ronda].filter(Boolean).join(' · ');
  return `<div class="pt tn${m.st === 'in' ? ' en-vivo' : ''}"><div class="pt-est">${estado}</div><div class="tn-js">${jug(m.a, m.b)}${jug(m.b, m.a)}</div>${pie ? `<div class="pt-nota">${esc(pie)}</div>` : ''}</div>`;
}

// ---------- Fórmula 1 ----------
const GP = [['Abu Dhabi', 'Abu Dabi'], ['Australian', 'Australia'], ['Chinese', 'China'], ['Japanese', 'Japón'], ['Bahrain', 'Baréin'], ['Saudi Arabian', 'Arabia Saudita'], ['Miami', 'Miami'], ['Canadian', 'Canadá'],
  ['Monaco', 'Mónaco'], ['Barcelona', 'Barcelona'], ['Spanish', 'España'], ['Austrian', 'Austria'], ['British', 'Gran Bretaña'], ['Belgian', 'Bélgica'], ['Hungarian', 'Hungría'], ['Dutch', 'Países Bajos'],
  ['Italian', 'Italia'], ['Emilia', 'Emilia-Romaña'], ['Azerbaijan', 'Azerbaiyán'], ['Singapore', 'Singapur'], ['United States', 'Estados Unidos'], ['Mexico', 'Ciudad de México'], ['São Paulo', 'São Paulo'],
  ['Las Vegas', 'Las Vegas'], ['Qatar Grand', 'Catar'], ['Malaysia', 'Malasia'], ['Portuguese', 'Portugal'], ['Argentin', 'Argentina']];
const gpEs = n => { for (const [k, v] of GP) if ((n || '').includes(k)) return 'Gran Premio de ' + v; return (n || '').replace(/Grand Prix/, 'Gran Premio'); };
const SESION = { FP1: 'Práctica 1', FP2: 'Práctica 2', FP3: 'Práctica 3', Qual: 'Clasificación', Race: 'Carrera', SS: 'Clasificación sprint', SR: 'Sprint', Sprint: 'Sprint' };
function compactaF1(j) {
  const cal = ((((j.leagues || [])[0] || {}).calendar) || []).map(c => ({ n: gpEs(c.label), i: c.startDate, f: c.endDate }));
  const ev = (j.events || [])[0]; if (!ev) return { cal };
  const ses = (ev.competitions || []).map(c => { const ty = (c.status || {}).type || {}, ab = (c.type || {}).abbreviation || '';
    return { tipo: SESION[ab] || ab, carrera: ab === 'Race', f: c.date, st: ty.state || 'pre', top: (c.competitors || []).slice().sort((a, b) => (a.order || 99) - (b.order || 99)).slice(0, 3).map(k => ({ n: (k.athlete || {}).displayName || '', flag: ((k.athlete || {}).flag || {}).href || '' })) }; });
  return { n: gpEs(ev.name), i: ev.date, f: ev.endDate, ses, cal };
}
function htmlF1(f) {
  if (!f) return '';
  const ahora = Date.now(), carrera = (f.ses || []).find(s => s.carrera), sig = (f.cal || []).find(c => new Date(c.f) > ahora && (!f.f || new Date(c.i) > new Date(f.f)));
  const enCurso = f.ses && new Date(f.i) - ahora < 864e5 && new Date(f.f) > ahora - 6 * 36e5;
  let h = '';
  if (f.ses && f.ses.length) {
    const visibles = enCurso ? f.ses : f.ses.filter(s => s.carrera);
    h += `<div class="lg-h">${esc(f.n)}${carrera && carrera.st === 'post' ? ' · resultado' : ''}</div>` + visibles.map(s => `<div class="pt f1"><div class="pt-est">${s.st === 'in' ? '<span class="vivo">EN VIVO</span>' : s.st === 'post' ? '<span class="fin">Final</span>' : `<span class="hora">${esc(horaCorta(s.f))}</span><small class="aviso">${esc(fechaCorta(s.f))}</small>`}</div>
      <div class="f1-s"><b>${esc(s.tipo)}</b>${s.st !== 'pre' && s.top.length ? `<ol>${s.top.map(p => `<li>${p.flag ? `<img src="${esc(p.flag)}" alt="" loading="lazy">` : ''}${esc(p.n)}</li>`).join('')}</ol>` : ''}</div></div>`).join('');
  }
  h += sig ? `<p class="dep-act">Próxima fecha: <b>${esc(sig.n)}</b>, ${esc(fechaCorta(sig.i))}</p>` : (carrera && carrera.st === 'post' ? '<p class="dep-act">Temporada terminada. El próximo calendario aparece aquí cuando se publique.</p>' : '');
  return h;
}

// ---------- v70 · UFC ----------
function compactaUFC(j) {
  const out = [];
  for (const ev of j.events || []) {
    const peleas = (ev.competitions || []).map(c => {
      const ty = (c.status || {}).type || {}, ks = (c.competitors || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
      if (ks.length < 2 || !ks[0].athlete || !ks[1].athlete) return null;
      const pel = k => ({ n: k.athlete.shortName || k.athlete.displayName || '', full: k.athlete.displayName || '', flag: (k.athlete.flag || {}).href || '', rk: 0, win: !!k.winner, sets: [] });
      return { id: c.id, f: c.date || ev.date, st: ty.state || 'pre', det: ty.shortDetail || '', a: pel(ks[0]), b: pel(ks[1]) };
    }).filter(Boolean).reverse();   // ESPN deja la pelea estelar al final
    if (peleas.length) out.push({ id: ev.id, n: ev.shortName || ev.name || 'UFC', f: ev.date, peleas: peleas.map((p, i) => ({ ...p, torneo: ev.shortName || ev.name || 'UFC', ronda: i === 0 ? 'Pelea estelar' : '' })) });
  }
  return out.slice(0, 4);
}
function htmlUFC(vista, max) {
  const res = vista === 'res';
  return otros.ufc.map(e => ({ e, P: e.peleas.filter(p => res ? p.st === 'post' : p.st !== 'post') })).filter(x => x.P.length)
    .sort((a, b) => res ? b.e.f.localeCompare(a.e.f) : a.e.f.localeCompare(b.e.f)).slice(0, max < 9 ? 1 : 4)
    .map(({ e, P }) => `<div class="lg-h">UFC · ${esc(e.n)}</div>${P.slice(0, max).map(p => filaTenis(p)).join('')}`).join('');
}
function sigF1(f) {
  const ahora = Date.now();
  return (f.cal || []).find(c => new Date(c.f) > ahora && (!f.f || new Date(c.i) > new Date(f.f)));
}
function resumenF1(vista) {
  const f = otros.f1; if (!f) return '';
  const car = (f.ses || []).find(s => s.carrera);
  if (vista === 'res') return car && car.st === 'post' && car.top.length ? `<div class="lg-h">Fórmula 1 · ${esc(f.n)}</div><div class="pt f1"><div class="pt-est"><span class="fin">Final</span><small class="aviso">${esc(fechaCorta(car.f))}</small></div>
    <div class="f1-s"><b>Carrera</b><ol>${car.top.map(p => `<li>${p.flag ? `<img src="${esc(p.flag)}" alt="" loading="lazy">` : ''}${esc(p.n)}</li>`).join('')}</ol></div></div>` : '';
  if ((f.ses || []).some(s => s.st !== 'post')) return `<div class="lg-h">Fórmula 1</div>${htmlF1(f)}`;
  const sig = sigF1(f);
  return sig ? `<div class="lg-h">Fórmula 1</div><p class="dep-act">Próxima fecha: <b>${esc(sig.n)}</b>, ${esc(fechaCorta(sig.i))}</p>` : '';
}

// ---------- datos ----------
const vivosLiga = id => id === 'f1' ? (otros.f1 && otros.f1.ses ? otros.f1.ses.filter(s => s.st === 'in').length : 0) : id === 'ufc' ? otros.ufc.reduce((s, e) => s + e.peleas.filter(p => p.st === 'in').length, 0) : (otros[id] || []).filter(p => p.st === 'in').length;
const vivosMas = () => ['nba', 'nfl', 'nhl', 'mlb', 'f1', 'ufc'].reduce((s, k) => s + vivosLiga(k), 0);
const vivosOtros = () => Date.now() - otros.t > 10 * 60e3 ? 0 : otros.tenis.filter(m => m.st === 'in').length + vivosMas();
const vivosDe = id => Date.now() - otros.t > 10 * 60e3 ? 0 : id === 'tenis' ? otros.tenis.filter(m => m.st === 'in').length : id === 'mas' ? vivosMas() : 0;
let otrosCargando = null;
async function cargarOtros(forzar) {
  if (otrosCargando) return otrosCargando;
  const t = Date.now(), vivo = vivosOtros() > 0;
  if (!forzar && t - otros.t < (vivo ? 55e3 : 5 * 60e3)) return;
  if (forzar && t - otros.t < 50e3) return;
  try { cargarCicRes(); } catch (e) { fallo(e); }
  otrosCargando = (async () => {
    const dias = [diaMas(-1), diaMas(0), diaMas(1)], mes = new Date().getMonth(), S = `${ESPN}/site/v2/sports`;
    const porDias = ruta => Promise.allSettled(dias.map(d => getJSON(`${S}/${ruta}/scoreboard?dates=${d}`, 15000))).then(r => { const ok = r.filter(x => x.status === 'fulfilled'); if (!ok.length) throw 0; return { events: ok.flatMap(x => x.value.events || []) }; });   // ESPN no acepta rangos de fechas aquí
    const f1Pronto = otros.f1 && otros.f1.ses && otros.f1.ses.some(s => Math.abs(new Date(s.f) - t) < 4 * 36e5);
    const pedir = { atp: getJSON(`${S}/tennis/atp/scoreboard`, 15000), wta: getJSON(`${S}/tennis/wta/scoreboard`, 15000), nba: porDias('basketball/nba') };
    if (mes >= 2 && mes <= 10) pedir.mlb = porDias('baseball/mlb');   // las Grandes Ligas juegan de marzo a noviembre
    if (mes >= 8 || mes <= 1) pedir.nfl = getJSON(`${S}/football/nfl/scoreboard`, 15000);   // v70: NFL, de septiembre a febrero (una consulta: la semana)
    if (mes >= 9 || mes <= 5) pedir.nhl = porDias('hockey/nhl');   // v70: NHL, de octubre a junio
    const ufcPronto = otros.ufc.some(e => Math.abs(new Date(e.f) - t) < 12 * 36e5);
    if (!otros.tufc || t - otros.tufc > (ufcPronto ? 55e3 : 30 * 60e3)) pedir.ufc = getJSON(`${S}/mma/ufc/scoreboard`, 15000);   // v70: UFC
    if (!otros.f1 || t - otros.tf1 > (f1Pronto ? 55e3 : 30 * 60e3)) pedir.f1 = getJSON(`${S}/racing/f1/scoreboard`, 15000);
    const k = Object.keys(pedir), r = await Promise.allSettled(Object.values(pedir)), v = {}; k.forEach((x, i) => { if (r[i].status === 'fulfilled') v[x] = r[i].value; });
    if (!Object.keys(v).length) { if (!otros.t) { otrosErr = true; if (depDep !== 'futbol') pintarOtro(); } return; }
    otrosErr = false;
    if (v.atp || v.wta) otros.tenis = [...(v.atp ? compactaTenis(v.atp, 'ATP') : otros.tenis.filter(m => m.tour === 'ATP')), ...(v.wta ? compactaTenis(v.wta, 'WTA') : otros.tenis.filter(m => m.tour === 'WTA'))].sort((a, b) => a.f.localeCompare(b.f));
    const equipos = j => (j.events || []).map(compactaPartido).filter(Boolean).map(p => ({ ...p, min: '' }));
    if (v.nba) otros.nba = equipos(v.nba);
    if (v.nfl) otros.nfl = equipos(v.nfl); else if (mes > 1 && mes < 8) otros.nfl = [];
    if (v.nhl) otros.nhl = equipos(v.nhl); else if (mes > 5 && mes < 9) otros.nhl = [];
    if (v.ufc) { otros.ufc = compactaUFC(v.ufc); otros.tufc = Date.now(); }
    if (v.mlb) otros.mlb = equipos(v.mlb); else if (mes < 2 || mes > 10) otros.mlb = [];
    if (v.f1) { otros.f1 = compactaF1(v.f1); otros.tf1 = Date.now(); }
    otros.t = Date.now(); saneaOtros();
    try { store.set('depOtros1', otros); } catch (e) { fallo(e); }
    puntoVivo(); pintarDeps(); if (depDep !== 'futbol') pintarOtro(); try { feedPortada.refrescarDep(); } catch (e) { fallo(e); }
  })().finally(() => { otrosCargando = null; });
  return otrosCargando;
}

// ---------- pantalla ----------
function pintarDeps() {
  const el = $('#dDep'); if (!el) return;
  el.innerHTML = DEPS.map(d => { const v = d.id === 'futbol' ? (depDatos ? Object.values(depDatos.ligas).flat().filter(p => p.st === 'in').length : 0) : vivosDe(d.id);
    return `<button data-d="${d.id}" class="${d.id === depDep ? 'on' : ''}">${d.n}${v ? ' <i class="pv" title="En vivo"></i>' : ''}</button>`; }).join('');
}
// v70: cada deporte tiene Próximos y Resultados, como el fútbol
function bloqueEquipos(titulo, ps, vista, max = 12) {
  if (!ps.length) return '';
  if (vista === 'res') {
    const res = ps.filter(p => p.st === 'post').sort((a, b) => b.f.localeCompare(a.f)).slice(0, max);
    return res.length ? `<div class="lg-h">${esc(titulo)}</div>${grupoPorDia(res.map(p => ({ p })))}` : '';   // v141: con el día (antes no decía cuándo fue)
  }
  const vivo = ps.filter(p => p.st === 'in'), prox = ps.filter(p => p.st === 'pre').sort((a, b) => a.f.localeCompare(b.f)).slice(0, max);
  const lista = [...vivo, ...prox].slice(0, max < 9 ? 3 : 99);   // v71: en Todos, 3 filas aunque haya más en vivo
  return lista.length ? `<div class="lg-h">${esc(titulo)}${vivo.length ? ` · ${vivo.length} en vivo` : ''}</div>${grupoPorDia(lista.map(p => ({ p })))}` : '';
}
const LIGAS_MAS = [{ id: 'nba', n: 'NBA' }, { id: 'nfl', n: 'NFL' }, { id: 'nhl', n: 'NHL' }, { id: 'f1', n: 'Fórmula 1' }, { id: 'ufc', n: 'UFC' }, { id: 'mlb', n: 'MLB', t: 'Grandes Ligas (MLB)' }];
const hayMas = id => id === 'f1' ? !!(otros.f1 && ((otros.f1.ses || []).length || (otros.f1.cal || []).length)) : (otros[id] || []).length > 0;
// Orden en "Todos": lo que está en vivo, luego lo más pronto (Próximos) o lo más reciente (Resultados)
function ordenLiga(id, res) {
  const it = id === 'f1' ? ((otros.f1 || {}).ses || []) : id === 'ufc' ? otros.ufc.flatMap(e => e.peleas) : otros[id];
  if (it.some(x => x.st === 'in')) return -1e15;
  const ts = it.filter(x => res ? x.st === 'post' : x.st === 'pre').map(x => new Date(x.f).getTime());
  return !ts.length ? 1e15 : res ? -Math.max(...ts) : Math.min(...ts);
}
function htmlLigaMas(l, vista, max) {
  return l.id === 'f1' ? resumenF1(vista) : l.id === 'ufc' ? htmlUFC(vista, max) : bloqueEquipos(l.t || l.n, otros[l.id], vista, max);
}
function pintarMasF() {
  const el = $('#dMasF'); if (!el) return;
  const L = LIGAS_MAS.filter(l => hayMas(l.id)); if (masF !== 'todos' && !L.some(l => l.id === masF)) masF = 'todos';
  el.innerHTML = [{ id: 'todos', n: 'Todos' }, ...L].map(l => `<button data-mf="${l.id}" class="${l.id === masF ? 'on' : ''}">${esc(l.n)}${l.id !== 'todos' && vivosLiga(l.id) ? ' <i class="pv"></i>' : ''}</button>`).join('');
}
function htmlMas(vista) {
  const res = vista === 'res';
  if (masF !== 'todos') {
    const l = LIGAS_MAS.find(x => x.id === masF), h = htmlLigaMas(l, vista, 12);
    return h || `<p class="vacio">${res ? 'No hay resultados recientes' : 'No hay nada programado estos días'} en ${esc(l.n)}.</p>`;
  }
  // Todos: cada deporte con pocas filas para que se vea variedad (antes el baloncesto llenaba la pantalla)
  const bl = LIGAS_MAS.filter(l => hayMas(l.id)).map(l => ({ l, h: htmlLigaMas(l, vista, 2), o: ordenLiga(l.id, res) })).filter(x => x.h).sort((a, b) => a.o - b.o);
  return (bl.length ? bl.map(x => x.h + (x.l.id !== 'f1' ? `<button class="mas-ver" data-mf="${x.l.id}">Ver todo ${esc(x.l.n)} ›</button>` : '')).join('')
    : `<p class="vacio">${res ? 'No hay resultados recientes' : 'No hay partidos ni carreras programados estos días'}.</p>`)
    + '<p class="dep-act">Atletismo, voleibol, boxeo y otros deportes salen en las noticias de abajo.</p>';
}
function vistaInicial(id) {
  if (id === 'ciclismo') return ciclismoAhora().en.length ? 'prox' : 'res';
  if (id === 'tenis') return !otros.tenis.length || otros.tenis.some(m => m.st !== 'post') ? 'prox' : 'res';
  return LIGAS_MAS.some(l => hayMas(l.id) && ordenLiga(l.id, false) < 1e15) || !LIGAS_MAS.some(l => hayMas(l.id)) ? 'prox' : 'res';
}
function pintarOtro() {
  const box = $('#dOtroC'); if (!box) return;
  const v = otroVista, seg = $('#dOtroV');
  if (seg) seg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.v === v); if (b.dataset.v === 'prox') b.textContent = depDep === 'ciclismo' ? 'Calendario' : 'Próximos'; });
  const mf = $('#dMasF'); if (mf) { mf.hidden = depDep !== 'mas'; if (depDep === 'mas') pintarMasF(); }
  if (depDep === 'ciclismo') { box.innerHTML = v === 'res' ? htmlCicRes() : htmlCicCal(); return; }
  if (!otros.t) { box.innerHTML = otrosErr ? '<p class="err">No se pudieron cargar los datos. Revisa tu conexión.</p>' : '<span class="skel" style="height:180px"></span>'; return; }
  if (depDep === 'tenis') {
    const T = otros.tenis;
    if (!T.length) { box.innerHTML = '<p class="vacio">No hay torneos ATP ni WTA en juego estos días. La temporada 2027 arranca en enero con el Abierto de Australia.</p>' + htmlTnCal(); return; }
    const AVISO_TN = '<p class="vacio">Esta semana no juegan colombianos, latinos ni figuras del circuito. Estos son los torneos en curso.</p>';
    const porTorneo = L => [...new Set(L.map(m => m.torneo + ' · ' + m.tour))].map(k => `<div class="lg-h">${esc(k)}</div>${L.filter(m => m.torneo + ' · ' + m.tour === k).map(m => filaTenis(m)).join('')}`).join('');
    // v104: colombianos y latinos primero, luego grandes torneos y figuras; lo demás plegado
    const tramos = L => {
      const lat = L.filter(tnEsLat), gran = L.filter(m => !tnEsLat(m) && pesoTenis(m) >= 1), resto = L.filter(m => !tnEsLat(m) && pesoTenis(m) < 1);
      let h = (lat.length ? `<div class="pt-dia">Colombianos y latinos</div>${porTorneo(lat)}` : '') + (gran.length ? `<div class="pt-dia">Grandes torneos y figuras</div>${porTorneo(gran)}` : '');
      if (resto.length) h += lat.length + gran.length ? `<details class="tn-mas"><summary>Ver otros torneos (${resto.length})</summary>${porTorneo(resto)}</details>` : porTorneo(resto);
      return { h, top: lat.length + gran.length };
    };
    if (v === 'res') {
      const res = T.filter(m => m.st === 'post').sort((a, b) => b.f.localeCompare(a.f)).slice(0, 40), t = tramos(res);
      box.innerHTML = res.length ? (t.top ? '' : AVISO_TN) + t.h + (t.top ? '' : htmlTnCal()) : '<p class="vacio">Todavía no hay resultados en los torneos de esta semana.</p>' + htmlTnCal();
      return;
    }
    const vivo = T.filter(m => m.st === 'in'), prox = T.filter(m => m.st === 'pre').slice(0, 30);
    const tv = tramos(vivo), tp = tramos(prox);
    box.innerHTML = vivo.length + prox.length ? (tv.top + tp.top ? '' : AVISO_TN) + (vivo.length ? `<div class="pt-dia">En vivo</div>${tv.h}` : '') + (prox.length ? `${vivo.length ? '<div class="pt-dia">Próximos</div>' : ''}${tp.h}` : '') + (tv.top + tp.top ? '' : htmlTnCal())
      : '<p class="vacio">No hay partidos programados en los próximos días. Toca Resultados para ver cómo terminaron los últimos.</p>' + htmlTnCal();
    return;
  }
  box.innerHTML = htmlMas(v);
}
function aplicarDep() {
  const sec = $('#p-deportes'); if (!sec) return;
  const fut = depDep === 'futbol';
  sec.classList.toggle('otro-dep', !fut); $('#dOtro').hidden = fut;
  const d = DEPS.find(x => x.id === depDep);
  if (!fut) $('#dAct').textContent = depDep === 'ciclismo' ? 'Resultados, calendario y noticias' : depDep === 'tenis' ? 'Colombianos, latinos y grandes torneos · ATP y WTA' : 'NBA, NFL, NHL, Fórmula 1, UFC y más';
  $('#dOtroT').textContent = d.n;
  const ns = $('#dNotSeg'); ns.hidden = !fut; let hay = 0; if (!fut) try { hay = itemsCat('deporte').filter(x => RE_DEP[depDep].test(x.title + ' ' + x.summary)).length; } catch (e) { fallo(e); }
  ns.previousElementSibling.textContent = fut || hay < 2 ? 'Noticias deportivas' : `Noticias de ${d.id === 'mas' ? 'otros deportes' : d.n.toLowerCase()}`;
  pintarDeps();
}
function irDeporte(id) {
  if (!DEPS.some(d => d.id === id)) return;
  const cambio = id !== depDep; depDep = id; metrica('deporte:' + id);
  if (cambio) { otroVista = vistaInicial(id); masF = 'todos'; }
  aplicarDep();
  if (id === 'futbol') pintarDeportes(); else { pintarOtro(); cargarOtros(); if (id === 'ciclismo') cargarCicRes(); }
  if (cambio) mazoDep.cargar();
  // si la barra iba fija más abajo, se vuelve al inicio del deporte elegido
  try { const b = $('#dDep'), t = b.previousElementSibling; if (cambio && b.classList.contains('fijo')) scroller.scrollTo({ top: scroller.scrollTop + t.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top + 8, behavior: 'smooth' }); } catch (e) { fallo(e); }
}
// La barra de deportes queda fija arriba; se marca 'fijo' cuando el título ya salió de la vista
try {
  const b = $('#dDep'), t = b.previousElementSibling;
  new IntersectionObserver(([e]) => b.classList.toggle('fijo', !e.isIntersecting && e.boundingClientRect.top < e.rootBounds.top), { root: scroller, threshold: 0 }).observe(t);
} catch (e) { fallo(e); }
$('#dDep').addEventListener('click', e => { const b = e.target.closest('button[data-d]'); if (b && b.dataset.d !== depDep) { irDeporte(b.dataset.d); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } });
$('#dOtroV').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b || b.dataset.v === otroVista) return; otroVista = b.dataset.v; metrica('dep_vista:' + depDep + ':' + otroVista); pintarOtro(); if (depDep === 'ciclismo' && otroVista === 'res') cargarCicRes(); });
$('#dOtro').addEventListener('click', e => {
  const b = e.target.closest('[data-mf]'); if (!b || b.dataset.mf === masF) return;
  masF = b.dataset.mf; pintarOtro();
  try { const c = $(`#dMasF button[data-mf="${masF}"]`); if (c) c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) { fallo(e); }
  if (b.classList.contains('mas-ver')) try { const r = $('#dOtro').getBoundingClientRect(), top = scroller.getBoundingClientRect().top; if (r.top < top) scroller.scrollTo({ top: scroller.scrollTop + r.top - top - 70, behavior: 'smooth' }); } catch (e) { fallo(e); }
});
aplicarDep(); if (depDep !== 'futbol') pintarOtro();

