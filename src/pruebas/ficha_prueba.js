// v141 · Prueba de Deportes en un navegador simulado (jsdom) con respuestas de ESPN armadas a mano
// (misma forma que las reales del 19 dic 2026: Copa Colombia y LaLiga).
// Revisa: goles debajo del marcador, el partido en vivo en "Próximos", la ficha del partido (goles con
// asistencia, tarjetas, cambios, estadísticas, alineaciones), resultados de Más deportes con su día
// y la lista de equipos de Mi equipo ordenada por región.
//   node src/pruebas/ficha_prueba.js
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), S = path.join(R, 'src');
const req = m => { try { return require(m); } catch { return require(path.join(S, 'node_modules', m)); } };
const { JSDOM, VirtualConsole } = req('jsdom');
const leer = f => fs.readFileSync(path.join(R, f), 'utf8');
const ahora = Date.now(), iso = ms => new Date(ms).toISOString().replace(/:\d\d\.\d+Z$/, 'Z');
const equipo = (id, n, corto, ab) => ({ id, displayName: n, shortDisplayName: corto, abbreviation: ab, logo: '' });
const comp = (id, ha, t, g, extra = {}) => ({ id, homeAway: ha, team: t, score: g, winner: false, ...extra });
const evento = ({ id, liga, ini, st, det, clock, loc, vis, gl, gv, details = [], notas = [] }) => ({
  id, uid: `s:600~l:${liga}~e:${id}`, date: iso(ini), status: { displayClock: clock || '', type: { state: st, name: st === 'post' ? 'STATUS_FULL_TIME' : st === 'in' ? 'STATUS_SECOND_HALF' : 'STATUS_SCHEDULED', shortDetail: det || '' } },
  competitions: [{ date: iso(ini), venue: { fullName: 'Palogrande' }, notes: notas, details, competitors: [comp(loc.id, 'home', loc, gl), comp(vis.id, 'away', vis, gv)] }] });
const CAL = equipo('2919', 'Once Caldas', 'Once Caldas', 'CAL'), AME = equipo('8109', 'América de Cali', 'América Cali', 'AME');
const BAR = equipo('83', 'Barcelona', 'Barcelona', 'BAR'), RSO = equipo('89', 'Real Sociedad', 'Real Sociedad', 'RSO');
const NAC = equipo('5264', 'Atlético Nacional', 'Nacional', 'NAL'), LAF = equipo('9999', 'LAFC', 'LAFC', 'LAF');
const gol = (min, tid, quien, extra = {}) => ({ type: { text: 'Goal' }, clock: { displayValue: min }, team: { id: tid }, scoringPlay: true, redCard: false, yellowCard: false, penaltyKick: false, ownGoal: false, shootout: false, athletesInvolved: [{ displayName: quien, shortName: quien }], ...extra });
const vivo = evento({ id: '701', liga: 8313, ini: ahora - 50 * 60e3, st: 'in', clock: "50'", loc: CAL, vis: AME, gl: '1', gv: '0', details: [gol("45'+2'", '2919', 'D. Moreno')] });
const fin = evento({ id: '702', liga: 740, ini: ahora - 6 * 36e5, st: 'post', det: 'FT', loc: BAR, vis: RSO, gl: '3', gv: '0', details: [gol("1'", '83', 'Raphinha'), gol("5'", '83', 'Raphinha'), { ...gol("38'", '83', 'G. Martín'), scoringPlay: false, redCard: true }, gol("51'", '83', 'J. Cancelo')] });
const prox = evento({ id: '703', liga: 650, ini: ahora + 26 * 36e5, st: 'pre', loc: NAC, vis: CAL, gl: '', gv: '' });
const mls = evento({ id: '704', liga: 770, ini: ahora + 30 * 36e5, st: 'pre', loc: LAF, vis: NAC, gl: '', gv: '' });
const resumen = {
  header: { competitions: [{ status: { type: { state: 'post' } }, competitors: [{ id: '83', homeAway: 'home', score: '3' }, { id: '89', homeAway: 'away', score: '0' }],
    details: [{ clock: { displayValue: "1'" }, scoringPlay: true, team: { id: '83' }, participants: [{ athlete: { shortName: 'Raphinha' } }, { athlete: { shortName: 'Rodri' } }] },
      { clock: { displayValue: "38'" }, scoringPlay: false, redCard: true, team: { id: '83' }, participants: [{ athlete: { shortName: 'G. Martín' } }] }] }] },
  boxscore: { teams: [{ team: { id: '83' }, homeAway: 'home', statistics: [{ name: 'possessionPct', displayValue: '61.3' }, { name: 'totalShots', displayValue: '20' }] },
    { team: { id: '89' }, homeAway: 'away', statistics: [{ name: 'possessionPct', displayValue: '38.7' }, { name: 'totalShots', displayValue: '11' }] }] },
  rosters: [{ homeAway: 'home', team: { id: '83' }, formation: '4-3-3', roster: [{ starter: true, jersey: '11', athlete: { shortName: 'Raphinha' }, position: { abbreviation: 'F' }, subbedOut: true, plays: [] },
    { starter: false, jersey: '2', athlete: { shortName: 'J. Cancelo' }, subbedIn: true, subbedInFor: { athlete: { displayName: 'Raphinha' } }, plays: [{ clock: { displayValue: "46'" }, substitution: true }] }] },
    { homeAway: 'away', team: { id: '89' }, roster: [{ starter: true, jersey: '1', athlete: { shortName: 'Á. Remiro' }, plays: [{ clock: { displayValue: "70'" }, yellowCard: true }] }] }],
  gameInfo: { venue: { fullName: 'Spotify Camp Nou', address: { city: 'Barcelona' } }, attendance: 0, officials: [{ displayName: 'Juez Prueba', position: { displayName: 'Referee' } }] },
  seasonseries: [{ type: 'head-to-head', events: [{ id: '9', date: '2026-04-01T20:00Z', competitionName: '2025-26 LALIGA', competitors: [{ homeAway: 'home', team: { displayName: 'Real Sociedad' }, score: '1' }, { homeAway: 'away', team: { displayName: 'Barcelona' }, score: '2' }] }] }],
};
const nba = { events: [evento({ id: '801', liga: 46, ini: ahora - 20 * 36e5, st: 'post', det: 'Final', loc: equipo('1', 'Charlotte Hornets', 'Hornets', 'CHA'), vis: equipo('2', 'Portland Trail Blazers', 'Trail Blazers', 'POR'), gl: '98', gv: '100' })] };
const respuesta = url => {
  if (/soccer\/all\/scoreboard/.test(url)) return { events: [vivo, fin, prox, mls] };
  if (/summary\?event=702/.test(url)) return resumen;
  if (/summary\?event=701/.test(url)) return { header: { competitions: [{ status: { type: { state: 'in' } }, competitors: [{ id: '2919', homeAway: 'home', score: '1' }, { id: '8109', homeAway: 'away', score: '0' }],
    details: [{ clock: { displayValue: "45'+2'" }, scoringPlay: true, team: { id: '2919' }, participants: [{ athlete: { shortName: 'D. Moreno' } }] }] }] }, boxscore: { teams: [{ team: { id: '2919' } }, { team: { id: '8109' } }] },
    rosters: [{ homeAway: 'home', team: { id: '2919' } }, { homeAway: 'away', team: { id: '8109' } }],
    keyEvents: [{ type: { type: 'goal' }, scoringPlay: true, clock: { displayValue: "45'+2'" }, team: { id: '2919' }, participants: [{ athlete: { displayName: 'Dayro Moreno' } }] }, { type: { type: 'yellow-card' }, clock: { displayValue: "30'" }, team: { id: '8109' }, participants: [{ athlete: { displayName: 'Jugador Amonestado' } }] }], gameInfo: { venue: { fullName: 'Palogrande', address: { city: 'Manizales' } } } };
  if (/basketball\/nba\/scoreboard/.test(url)) return nba;
  return {};
};
const app = leer('app.js');
const html = leer('index.html').replace(/<link[^>]+fonts\.googleapis[^>]+>/g, '')
  .replace(/<script src="app\.js[^"]*"[^>]*><\/script>/, () => '<script>' + app.split('</script').join('<\\/script') + '</script>');
const errores = [], vc = new VirtualConsole();
vc.on('jsdomError', e => errores.push(String(e.message).slice(0, 200)));
const pedidos = [];
const dom = new JSDOM(html, { url: 'https://acostacaly.com/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
  w.fetch = async u => { pedidos.push(String(u)); const d = respuesta(String(u)); return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(d)), text: async () => '' }; };
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.scrollTo = () => {}; w.HTMLElement.prototype.scrollTo = function () {}; w.HTMLElement.prototype.scrollIntoView = function () {};
  w.navigator.sendBeacon = () => true;
} });
const w = dom.window, $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };
const espera = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await espera(2500);
  w.eval('MET.erVistos.clear()');   // lo de otras secciones con respuestas vacías no cuenta aquí
  w.document.querySelector('#menu button[data-ir="p-deportes"]').click();
  await espera(300);
  const txt = () => $('#dPartidos').textContent;
  ok(/Once Caldas/.test(txt()) && /EN VIVO/.test(txt()), 'Todas · Próximos muestra el partido en vivo');
  ok(/D\. Moreno 45′\+2′/.test(txt()), 'el gol en vivo sale con autor y minuto debajo del marcador');
  ok($$('#dPartidos .pt[data-pt]').length >= 2, 'los partidos se pueden tocar');
  $('#dVista button[data-v="res"]').click(); await espera(100);
  ok(/Raphinha 1′, Raphinha 5′, J\. Cancelo 51′/.test(txt()), 'Resultados: los goleadores del 3-0 en orden');
  // Ficha del partido
  $('#dPartidos .pt[data-pt="702"]').click(); await espera(400);
  const hoja = $$('.hoja').pop(), ht = hoja ? hoja.textContent : '';
  ok(hoja && /Barcelona vs\. Real Sociedad/.test(ht), 'tocar el partido abre su ficha');
  ok(/asistencia de Rodri/.test(ht), 'la ficha trae la asistencia del gol');
  ok(/expulsado/.test(ht) && /Entra J\. Cancelo/.test(ht) && hoja.querySelector('.fp-tj.am'), 'la ficha trae roja, cambio y amarilla');
  ok(/Posesión/.test(ht) && /61\.3%/.test(ht), 'la ficha trae estadísticas');
  ok(/Alineaciones/.test(ht) && /4-3-3/.test(ht) && /Á\. Remiro/.test(ht), 'la ficha trae alineaciones');
  ok(/Spotify Camp Nou/.test(ht) && /Juez Prueba/.test(ht), 'la ficha trae estadio y árbitro');
  ok(/Últimos enfrentamientos/.test(ht), 'la ficha trae los enfrentamientos');
  ok(pedidos.some(u => /soccer\/esp\.1\/summary\?event=702/.test(u)), 'pide el resumen a la liga correcta');
  w.history.back(); await espera(200);
  // Ficha de una liga sin alineaciones en ESPN (Copa Colombia), en vivo
  $('#dVista button[data-v="prox"]').click(); await espera(50);
  $('#dPartidos .pt[data-pt="701"]').click(); await espera(400);
  const h2 = $$('.hoja').pop().textContent;
  ok(/D\. Moreno/.test(h2) && !/Dayro Moreno/.test(h2) && /Jugador Amonestado/.test(h2) && /no publica alineaciones/.test(h2) && /Palogrande, Manizales/.test(h2) && /cada 45 segundos/.test(h2), 'ficha en vivo de la Copa Colombia: gol, estadio y aviso de que no hay alineaciones' + (/no publica/.test(h2) ? '' : ' · ' + h2.slice(0, 400)));
  w.history.back(); await espera(200);
  // Más deportes: resultados con su día
  w.eval("otros.t = Date.now(); irDeporte('mas'); otroVista = 'res'; pintarOtro();"); await espera(100);
  ok(/Ayer|Hoy/.test($('#dOtroC').textContent) && /Hornets/.test($('#dOtroC').textContent), 'Más deportes · Resultados dice el día de cada partido');
  // Mi equipo: regiones en orden y sin títulos repetidos
  const grupos = w.eval('equiposDisponibles().map(t => t.g)');
  const cambios = grupos.filter((g, i) => i && g !== grupos[i - 1]).length + 1, distintos = new Set(grupos).size;
  ok(cambios === distintos, `Mi equipo: cada región sale una sola vez (${[...new Set(grupos)].join(', ')})`);
  // En vivo sin fútbol pero con baloncesto en vivo: lo dice y lleva allá
  w.eval("depCapas.dia.ligas = {}; depCapas.semana = null; depCapas.mes = {}; armaDep(); otros.t = Date.now(); otros.nba = [{ ...otros.nba[0], id: 'x', st: 'in', f: new Date(Date.now() - 36e5).toISOString() }]; depLiga = 'vivo'; irDeporte('futbol'); pintarDeportes();"); await espera(100);
  ok(/No hay fútbol en vivo/.test(txt()) && /1 partido en vivo en Más deportes/.test(txt()), 'En vivo: sin fútbol, avisa del partido en vivo de otro deporte');
  $('#dPartidos [data-ird="mas"]').click(); await espera(100);
  ok(w.eval('depDep') === 'mas', 'el aviso lleva a Más deportes');
  ok(!errores.length, 'sin errores de la página' + (errores.length ? ': ' + errores.join(' | ') : ''));
  const atrap = w.eval('[...MET.erVistos]').filter(x => !/^Atrapado: (HTTP|Failed)/.test(x));
  ok(!atrap.length, 'sin errores atrapados' + (atrap.length ? ': ' + atrap.slice(0, 3).join(' | ') : ''));
  w.close();
  process.exit(fallos ? 1 : 0);
})().catch(e => { console.log('  ✗ ' + e.stack); process.exit(1); });
