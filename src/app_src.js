'use strict';
/* =========================================================
   Hoy · v3 (app)
   ========================================================= */

const FEEDS = {
  eltiempo:      { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/colombia.xml' },
  semana:        { n: 'Semana',           u: 'https://www.semana.com/arc/outboundfeeds/rss/?outputType=xml' },
  bbc:           { n: 'BBC Mundo',        u: 'https://feeds.bbci.co.uk/mundo/rss.xml' },
  elpais:        { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/america/portada' },
  elpaisint:     { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/internacional/portada' },
  xataka:        { n: 'Xataka',           u: 'https://www.xataka.com/index.xml' },
  elpaistec:     { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/tecnologia/portada' },
  tecnosfera:    { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/tecnosfera.xml' },
  xatakaia:      { n: 'Xataka',           u: 'https://www.xataka.com/tag/inteligencia-artificial/rss2.xml' },
  elpaisia:      { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/list/ep/site/elpais.com/tag/inteligencia_artificial_a' },
  wwwhatia:      { n: "WWWhat's new",     u: 'https://wwwhatsnew.com/category/inteligencia-artificial/feed/' },
  elpaiscien:    { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ciencia/portada' },
  bbccien:       { n: 'BBC Mundo',        u: 'https://feeds.bbci.co.uk/mundo/temas/ciencia/rss.xml' },
  nasa:          { n: 'NASA Ciencia',     u: 'https://ciencia.nasa.gov/feed/' },
  eltiemposalud: { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/salud.xml' },
  bbcsalud:      { n: 'BBC Mundo',        u: 'https://feeds.bbci.co.uk/mundo/temas/salud/rss.xml' },
  elpaissalud:   { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/salud-y-bienestar/portada' },
  larepublica:   { n: 'La República',     u: 'https://www.larepublica.co/rss/' },
  portafolio:    { n: 'Portafolio',       u: 'https://www.portafolio.co/rss/economia.xml' },
  elpaiseco:     { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/economia/portada' },
  eltiempodep:   { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/deportes.xml' },
  marca:         { n: 'Marca',            u: 'https://e00-marca.uecdn.es/rss/portada.xml' },
  md:            { n: 'Mundo Deportivo',  u: 'https://www.mundodeportivo.com/rss/home.xml' },
  eltdepfut:     { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/deportes_futbol-colombiano.xml' },
  elpdep:        { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/deportes/portada' },
  semgente:      { n: 'Semana',           u: 'https://www.semana.com/arc/outboundfeeds/rss/category/gente/?outputType=xml' },
  m20gente:      { n: '20minutos',        u: 'https://www.20minutos.es/rss/gente/' },
  elpgente:      { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/gente/portada' },
  elptv:         { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/television/portada' },
  eltentret:     { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/cultura_entretenimiento.xml' },
  eltcine:       { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/cultura_cine-y-tv.xml' },
  espinof:       { n: 'Espinof',          u: 'https://www.espinof.com/feedburner.xml' },
  cinemania:     { n: 'Cinemanía',        u: 'https://www.20minutos.es/rss/cinemania/' },
  eom:           { n: 'El Orden Mundial', u: 'https://elordenmundial.com/feed/' },
  espectador:    { n: 'El Espectador',    u: 'gn' },
  caracoltv:     { n: 'Noticias Caracol', u: 'https://www.noticiascaracol.com/content-sitemap-latest.xml' },
  rcn:           { n: 'Noticias RCN',     u: 'https://www.noticiasrcn.com/feed-kiosko-google' },
  caracolradio:  { n: 'Caracol Radio',    u: 'https://caracol.com.co/arc/outboundfeeds/rss/?outputType=xml' },
  colombiano:    { n: 'El Colombiano',    u: 'https://www.elcolombiano.com/rss/colombia.xml' },
  heraldo:       { n: 'El Heraldo',       u: 'https://www.elheraldo.co/arc/outboundfeeds/rss/?outputType=xml' },
  elpaiscali:    { n: 'El País Cali',     u: 'https://www.elpais.com.co/arc/outboundfeeds/rss/?outputType=xml' },
  infobaecol:    { n: 'Infobae',          u: 'https://www.infobae.com/arc/outboundfeeds/rss/category/colombia/?outputType=xml' },
  silla:         { n: 'La Silla Vacía',   u: 'https://www.lasillavacia.com/feed/' },
  orillas:       { n: 'Las2orillas',      u: 'https://www.las2orillas.co/feed/' },
  infobaeam:     { n: 'Infobae',          u: 'https://www.infobae.com/arc/outboundfeeds/rss/?outputType=xml' },
  cnn:           { n: 'CNN en Español',   u: 'gn' },
  dw:            { n: 'DW',               u: 'https://rss.dw.com/rdf/rss-sp-all' },
  francia:       { n: 'France 24',        u: 'https://www.france24.com/es/rss' },
  elmundo:       { n: 'El Mundo',         u: 'https://e00-elmundo.uecdn.es/elmundo/rss/portada.xml' },
  europapress:   { n: 'Europa Press',     u: 'https://www.europapress.es/rss/rss.aspx' },
  rtve:          { n: 'RTVE',             u: 'https://api2.rtve.es/rss/temas_noticias.xml' },
  valora:        { n: 'Valora Analitik',  u: 'https://www.valoraanalitik.com/feed/' },
  semanaeco:     { n: 'Semana',           u: 'https://www.semana.com/arc/outboundfeeds/rss/category/economia/?outputType=xml' },
  semanadep:     { n: 'Semana',           u: 'https://www.semana.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml' },
  genbeta:       { n: 'Genbeta',          u: 'https://www.genbeta.com/feedburner.xml' },
  tiempotec:     { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/tecnosfera_novedades-tecnologia.xml' },
  xatakaredes:   { n: 'Xataka',           u: 'https://www.xataka.com/tag/redes-sociales/rss2.xml' },
  pubentre:      { n: 'Publimetro',       u: 'https://www.publimetro.co/arc/outboundfeeds/rss/category/entretenimiento/?outputType=xml' },
  infovir:       { n: 'Infobae',          u: 'https://www.infobae.com/arc/outboundfeeds/rss/category/virales/?outputType=xml' },
  colombtend:    { n: 'El Colombiano',    u: 'https://www.elcolombiano.com/rss/tendencias.xml' },
  vanguardia:    { n: 'Vanguardia',       u: 'https://www.vanguardia.com/arc/outboundfeeds/rss/?outputType=xml' },
  pubnoti:       { n: 'Publimetro',       u: 'https://www.publimetro.co/arc/outboundfeeds/rss/category/noticias/?outputType=xml' },
  minutotreinta: { n: 'Minuto30',         u: 'https://www.minuto30.com/feed/' },
  occidente:     { n: 'Diario Occidente', u: 'https://occidente.co/feed/' },
  radional:      { n: 'Radio Nacional',   u: 'https://www.radionacional.co/rss.xml' },
  colombneg:     { n: 'El Colombiano',    u: 'https://www.elcolombiano.com/rss/negocios.xml' },
  eltmundo:      { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/mundo.xml' },
  colombmundo:   { n: 'El Colombiano',    u: 'https://www.elcolombiano.com/rss/internacional.xml' },
  eltlatam:      { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/mundo_latinoamerica.xml' },
  infobaelat:    { n: 'Infobae',          u: 'https://www.infobae.com/arc/outboundfeeds/rss/category/america/?outputType=xml' },
  lanacion:      { n: 'La Nación',        u: 'https://www.lanacion.com.ar/arc/outboundfeeds/rss/?outputType=xml' },
  clarin:        { n: 'Clarín',           u: 'https://www.clarin.com/rss/lo-ultimo/' },
  universalmx:   { n: 'El Universal',     u: 'https://www.eluniversal.com.mx/arc/outboundfeeds/rss/?outputType=xml' },
  latercera:     { n: 'La Tercera',       u: 'https://www.latercera.com/arc/outboundfeeds/rss/?outputType=xml' },
  eluniverso:    { n: 'El Universo',      u: 'https://www.eluniverso.com/arc/outboundfeeds/rss/?outputType=xml' },
  ascol:         { n: 'AS Colombia',      u: 'https://feeds.as.com/mrss-s/pages/as/site/colombia.as.com/portada' },
  heraldodep:    { n: 'El Heraldo',       u: 'https://www.elheraldo.co/arc/outboundfeeds/rss/category/deportes/?outputType=xml' },
  vanguardiadep: { n: 'Vanguardia',       u: 'https://www.vanguardia.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml' },
  pubdep:        { n: 'Publimetro',       u: 'https://www.publimetro.co/arc/outboundfeeds/rss/category/deportes/?outputType=xml' },
  astenis:       { n: 'AS',               u: 'https://feeds.as.com/mrss-s/pages/as/site/as.com/section/tenis/portada' },
  mdtenis:       { n: 'Mundo Deportivo',  u: 'https://www.mundodeportivo.com/rss/tenis.xml' },
};
const CATS = [
  { id: 'destacadas',  n: 'Destacadas' },
  { id: 'colombia',    n: 'Colombia',    f: ['eltiempo', 'semana', 'espectador', 'caracoltv', 'rcn', 'caracolradio', 'infobaecol', 'colombiano', 'heraldo', 'elpaiscali', 'silla', 'orillas', 'vanguardia', 'pubnoti', 'minutotreinta', 'occidente', 'radional'] },
  { id: 'mundo',       n: 'Mundo',       f: ['bbc', 'elpais', 'elpaisint', 'cnn', 'dw', 'francia', 'infobaeam', 'elmundo', 'europapress', 'rtve', 'eltmundo', 'colombmundo', 'eltlatam', 'infobaelat', 'lanacion', 'clarin', 'universalmx', 'latercera', 'eluniverso'] },
  { id: 'deporte',     n: 'Deporte',     f: ['eltiempodep', 'eltdepfut', 'semanadep', 'md', 'marca', 'elpdep', 'ascol', 'heraldodep', 'vanguardiadep', 'pubdep', 'astenis', 'mdtenis'] },
  { id: 'farandula',   n: 'Farándula',   f: ['semgente', 'm20gente', 'elpgente', 'elptv', 'eltentret'] },
  { id: 'cine',        n: 'Cine',        f: ['eltcine', 'espinof', 'cinemania'] },
  { id: 'tecnologia',  n: 'Tecnología',  f: ['xataka', 'elpaistec', 'tecnosfera', 'tiempotec', 'genbeta'] },
  { id: 'ia',          n: 'IA',          f: ['xatakaia', 'elpaisia', 'wwwhatia'] },
  { id: 'ciencia',     n: 'Ciencia',     f: ['elpaiscien', 'bbccien', 'nasa'] },
  { id: 'salud',       n: 'Salud',       f: ['eltiemposalud', 'bbcsalud', 'elpaissalud'] },
  { id: 'finanzas',    n: 'Finanzas',    f: ['larepublica', 'portafolio', 'valora', 'semanaeco', 'elpaiseco', 'colombneg'] },
  { id: 'geopolitica', n: 'Geopolítica', f: ['eom'] },
  { id: 'social',      n: 'Redes',       f: ['colombtend', 'infovir', 'pubentre', 'xatakaredes'], oculta: true },
];
const MONEDAS = ['usd','eur','cop','mxn','brl','ars','clp','pen','uyu','pyg','bob','crc','gtq','dop','pab','cad','gbp','chf','jpy','cny','krw','inr','aud','nzd','sek','nok','dkk','pln','try','zar','aed','sar','ils','hkd','sgd','thb'];
/*@@CIUDADES@@*/
/*@@DATOS@@*/

/* =========================================================
   UTILIDADES
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cssUrl = u => `url('${String(u).replace(/'/g, '%27').replace(/"/g, '%22').replace(/[\\\n\r]/g, '')}')`;
const nf = (n, d = 2) => new Intl.NumberFormat('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const nfAuto = n => { const a = Math.abs(n); const d = a >= 1000 ? 0 : a >= 1 ? 2 : a >= 0.01 ? 4 : 6; return nf(n, d); };
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const diaN = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const hoy0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const hoyCO = () => { try { const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number); return new Date(y, m - 1, d); } catch { return hoy0(); } };
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const MES_C = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const DIA_C = ['dom','lun','mar','mié','jue','vie','sáb'];
const fCorta = d => `${DIA_C[d.getDay()]} ${d.getDate()} ${MES_C[d.getMonth()]}`;
const fCortaA = d => `${fCorta(d)} ${d.getFullYear()}`;
const fLarga = d => d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
function hace(fecha) {
  if (!fecha || isNaN(fecha)) return '';
  const s = (fecha - Date.now()) / 1000, a = Math.abs(s);
  if (a < 3600) return rtf.format(Math.round(s / 60), 'minute');
  if (a < 86400) return rtf.format(Math.round(s / 3600), 'hour');
  return rtf.format(Math.round(s / 86400), 'day');
}
const store = {
  get(k, def) { try { const v = localStorage.getItem('portal:' + k); return v === null ? def : JSON.parse(v); } catch { return def; } },
  set(k, v) { try { localStorage.setItem('portal:' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('portal:' + k); } catch {} },
};
// Sin señal: la app sigue con lo último que guardó y lo avisa arriba (sinRed).
const RED = { caida: false, notiT: 0 };
const sinSenal = () => navigator.onLine === false || RED.caida;
async function getJSON(url, ms = 10000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
async function datos(clave, url, minutos, transformar = x => x) {
  const c = store.get('c:' + clave, null);
  if (c && Date.now() - c.t < minutos * 60e3) return c.d;
  try { const d = transformar(await getJSON(url)); store.set('c:' + clave, { t: Date.now(), d }); return d; }
  catch (e) { if (c) return c.d; throw e; }
}
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = (a, b, r = Math.random) => a + Math.floor(r() * (b - a + 1));
const shuffle = (arr, r = Math.random) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const parseMonto = s => { s = String(s || '').trim().replace(/\s/g, '').replace(/[^\d.,-]/g, ''); if (/,\d{1,6}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else if (/\.\d{3}(\.|$)/.test(s) && !/\.\d{1,2}$/.test(s)) s = s.replace(/\./g, ''); else s = s.replace(/,/g, ''); const n = parseFloat(s); return isFinite(n) ? n : 0; };
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
async function copiar(txt) { try { await navigator.clipboard.writeText(txt); toast('Copiado'); } catch { toast('No se pudo copiar'); } }
const IC = {
  atras: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  abajo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  flecha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  guardar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 4h11a1 1 0 0 1 1 1v15.2l-6.5-4.4-6.5 4.4V5a1 1 0 0 1 1-1z"/></svg>',
  guardado: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6.5 4h11a1 1 0 0 1 1 1v15.2l-6.5-4.4-6.5 4.4V5a1 1 0 0 1 1-1z"/></svg>',
  compartir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  buscar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
};

/* =========================================================
   HOJAS (pantallas superpuestas con botón atrás)
   ========================================================= */
const hojas = [];
function abrirHoja(titulo, render, alCerrar) {
  const el = document.createElement('div');
  el.className = 'hoja';
  el.innerHTML = `<div class="hoja-top"><button class="atras" aria-label="Volver">${IC.atras}</button><h2>${esc(titulo)}</h2></div><div class="hoja-c"></div>`;
  $('#app').appendChild(el);
  const cuerpo = el.querySelector('.hoja-c');
  hojas.push({ el, alCerrar });
  el.querySelector('.atras').onclick = () => history.back();
  try { history.pushState({ hoja: hojas.length }, ''); } catch {}
  render(cuerpo, el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  return cuerpo;
}
function quitarHoja() {
  const h = hojas.pop(); if (!h) return;
  try { h.alCerrar && h.alCerrar(); } catch {}
  h.el.classList.remove('on');
  setTimeout(() => h.el.remove(), 340);
}
addEventListener('popstate', () => { if (hojas.length) quitarHoja(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && hojas.length) history.back(); });

/* =========================================================
   MÉTRICAS PROPIAS (sin cookies; todo agregado en m.php)
   ========================================================= */
const MET = { id: store.get('mid', null), q: [], er: [], erVistos: new Set(), t0: performance.now() };
if (!MET.id) { MET.id = Math.random().toString(36).slice(2, 12); store.set('mid', MET.id); store.set('mid0', ymd(new Date())); }
function metrica(ev, v) { MET.q.push(v === undefined ? ev : [ev, Math.round(v)]); if (MET.q.length >= 40) enviarMet(); }
function enviarMet() {
  if ((!MET.q.length && !MET.er.length) || !location.protocol.startsWith('http')) return;
  const body = JSON.stringify({ id: MET.id, d0: store.get('mid0', ''), ev: MET.q.splice(0), er: MET.er.splice(0) });
  try { if (!navigator.sendBeacon || !navigator.sendBeacon('m.php', new Blob([body], { type: 'text/plain' }))) fetch('m.php', { method: 'POST', body, keepalive: true }).catch(() => {}); } catch {}
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') enviarMet(); });
setInterval(enviarMet, 60e3);   // v128: cada minuto (antes 30 s): la mitad de envíos al servidor, mismos datos
/* v128: cada error de la app se manda con su mensaje y su lugar (archivo:línea:columna) y la versión, para ver en el panel
   QUÉ falló y en qué versión, no solo cuántas veces. También las promesas que fallan sin que nadie las atrape.
   Máximo 10 errores distintos por visita; el mismo error se cuenta una sola vez por visita. */
function anotarError(m, s, l, c) {
  try {
    m = String(m || '').slice(0, 220); if (!m || /^Script error\.?$/.test(m)) return;
    const k = m + '|' + s + '|' + l + '|' + c; if (MET.erVistos.has(k) || MET.erVistos.size >= 10) return;
    MET.erVistos.add(k); MET.er.push({ m, s: String(s || '').slice(-80), l: l | 0, c: c | 0, v: (() => { try { return VER; } catch { return 0; } })() });   // VER se declara más abajo: antes de esa línea vale 0
    metrica('error_js');
  } catch {}
}
addEventListener('error', e => { if (e && e.message) anotarError(e.message, e.filename, e.lineno, e.colno); });
addEventListener('unhandledrejection', e => { const r = e && e.reason; if (r && r.name === 'AbortError') return; anotarError('Promesa: ' + (r && (r.message || r) || '?'), (r && r.stack || '').split('\n')[1] || '', 0, 0); });
addEventListener('appinstalled', () => metrica('instalada'));
metrica('visita'); if (matchMedia('(display-mode: standalone)').matches) metrica('modo_app');

/* =========================================================
   MENÚ Y PÁGINAS
   ========================================================= */
const scroller = $('#bloques');
document.documentElement.classList.add('tabs');
const TAB_HASH = { 'p-noticias': 'noticias', 'p-finanzas': 'finanzas', 'p-deportes': 'deportes', 'p-social': 'social', 'p-hoy': 'hoy', 'p-juegos': 'juegos' };
let tabActual = '';
function irTab(id, sub) {
  if (!TAB_HASH[id]) id = 'p-noticias';
  const cambio = id !== tabActual; tabActual = id;
  if (cambio) {
    $$('.pag').forEach(p => p.classList.toggle('vis', p.dataset.menu === id));
    $$('#menu button[data-ir]').forEach(b => b.classList.toggle('on', b.dataset.ir === id));
    scroller.scrollTop = 0;
    metrica('tab:' + TAB_HASH[id]);
    { const ruta = id === 'p-noticias' ? '/' : '/' + TAB_HASH[id] + '/';   // cada sección tiene su propia URL
      if (location.pathname !== ruta) try { history.replaceState(history.state, '', ruta + location.search); } catch {}
      const tit = { 'p-noticias': 'Hoy · Dólar TRM, noticias y festivos de Colombia', 'p-finanzas': 'Finanzas hoy: TRM, euro y conversor de monedas en Colombia · Hoy', 'p-deportes': 'Deportes hoy: partidos, resultados y tablas del fútbol · Hoy', 'p-social': 'Tendencias en redes hoy en Colombia · Hoy', 'p-hoy': 'Hoy en Colombia: festivos, clima y un día como hoy · Hoy', 'p-juegos': 'Juegos diarios gratis: Sudoku, Enredo del día y más · Hoy' }[id];
      if (tit) document.title = tit; }   // el título de la pestaña sigue a la sección
    document.dispatchEvent(new CustomEvent('tab', { detail: id }));
  }
  const p = sub && document.getElementById(sub);
  if (p && p.dataset.menu === id && p !== $('.pag.vis')) requestAnimationFrame(() => scroller.scrollTo({ top: scroller.scrollTop + p.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 6, behavior: 'smooth' }));
}
function irA(p) { irTab(p.dataset.menu, p.id); }
$('#menu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.mas) return abrirMas();
  if (b.dataset.ir === tabActual) { reiniciarSeccion(tabActual); return; }   // tocar de nuevo el ícono activo = volver al inicio de esa sección
  irTab(b.dataset.ir);
});
{ const h = location.hash.slice(1), r = location.pathname.split('/')[1] || '';   // /finanzas/ o un enlace viejo (#juegos) abren su sección
  const id = Object.keys(TAB_HASH).find(k => TAB_HASH[k] === h) || (TAB_HASH[window.HOY_TAB] && window.HOY_TAB) || Object.keys(TAB_HASH).find(k => TAB_HASH[k] === r);
  if (h) try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
  irTab(id || 'p-noticias'); }
function reiniciarSeccion(id) {
  scroller.scrollTo({ top: 0, behavior: 'smooth' });
  const pag = $(`.pag[data-menu="${id}"]`); if (pag) $$('.cats,.so-car,.tz-c', pag).forEach(c => c.scrollTo({ left: 0, behavior: 'smooth' }));
  if (id === 'p-noticias' && typeof elegirCat === 'function') elegirCat('destacadas');
  if (id === 'p-noticias') setTimeout(() => { try { feedPortada.reiniciar(); } catch {} }, 700);
  if (id === 'p-deportes' && typeof pintarDeportes === 'function') { depLiga = 'hoy'; depVista = 'prox'; pintarDeportes(); }
  metrica('reinicio:' + (TAB_HASH[id] || id));
}
// Si la app estuvo en segundo plano más de 20 minutos, al volver arranca de cero en el inicio y con datos frescos.
let _oculta = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { _oculta = Date.now(); return; }
  try { if (versiculo && versiculo.fecha !== hoyVers()) cargarVersiculo(); } catch {}   // v104: cambió el día con la app abierta
  // v127: aunque haya estado fuera poco rato, si las noticias tienen más de 10 minutos se piden de nuevo
  // (en Android los relojes de la app se congelan en segundo plano y el refresco de cada 15 min no corre).
  if (!_oculta || Date.now() - _oculta < 20 * 60e3) { if (Date.now() - RED.notiT > 10 * 60e3) try { cargarNoticias(); } catch {} return; }
  _oculta = 0;
  if (hojas.length) { const n = hojas.length; while (hojas.length) quitarHoja(); try { history.go(-n); } catch {} }
  irTab('p-noticias'); reiniciarSeccion('p-noticias');
  try { cargarNoticias(); cargarFinanzas(); cargarSocial(); cargarDeportes(); cargarClima(); cargarIndicadores(); cargarVersiculo(); } catch {}
});

/* ---------- tema / instalar ---------- */
function ponerTema(t) { document.documentElement.dataset.theme = t; store.set('tema', t); $('meta[name=theme-color]').content = t === 'dark' ? '#0e0e0c' : '#f4f2ec'; }
ponerTema(document.documentElement.dataset.theme || 'dark');
let promptInstalar = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptInstalar = e; });
/* ---------- v123: la app toma cada versión nueva sola, sin reinstalar ----------
   En Android la app instalada casi nunca arranca de cero: vuelve del fondo con el código viejo ya cargado,
   y el navegador solo revisa sw.js cuando se abre una página. Por eso aquí se pide esa revisión al volver a la app
   y cada 30 minutos con la app a la vista. Cuando el service worker nuevo toma el control:
   - si la persona acaba de volver y no ha tocado nada, se recarga sola;
   - si está en medio de algo, sale un aviso con «Actualizar», y si no lo toca, se recarga la próxima vez que vuelva. */
(() => {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  const sw = navigator.serviceWorker;
  const habiaSW = !!sw.controller;   // la primera instalación también cambia el control: esa no recarga
  let reg = null, ultRev = 0, visibleDesde = Date.now(), ocultaDesde = 0, tocado = false, pendiente = false, recargando = false, aviso = null;
  const revisar = () => { if (!reg || Date.now() - ultRev < 60e3) return; ultRev = Date.now(); reg.update().catch(() => {}); };
  const recargar = () => { if (recargando) return; recargando = true; try { metrica('actualizada'); enviarMet(); } catch {} location.reload(); };
  const avisar = () => {
    if (aviso) return;
    aviso = document.createElement('div'); aviso.className = 'falla'; aviso.setAttribute('role', 'status');
    aviso.innerHTML = '<b>Hay una versión nueva de Hoy.</b><span>Tarda un segundo y quedas en el inicio.</span><button type="button">Actualizar</button><span role="button" tabindex="0" style="cursor:pointer;padding:6px 10px">Más tarde</span>';
    const bAct = aviso.querySelector('button'), bLuego = aviso.querySelector('[role=button]');
    bAct.onclick = recargar;
    bLuego.onclick = () => { aviso.remove(); aviso = null; };   // sigue pendiente: se aplica la próxima vez que vuelva a la app
    document.body.appendChild(aviso);
  };
  sw.addEventListener('controllerchange', () => {
    if (!habiaSW) return;
    pendiente = true;
    if (document.hidden) return;                                      // se aplica al volver
    if (!tocado && !hojas.length && Date.now() - visibleDesde < 30e3) recargar();
    else avisar();
  });
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { tocado = true; }, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { ocultaDesde = Date.now(); return; }
    // con una versión nueva esperando: al volver se recarga, salvo que tenga algo abierto y solo se haya ido un momento
    if (pendiente) { if (hojas.length && Date.now() - ocultaDesde < 5 * 60e3) avisar(); else recargar(); return; }
    visibleDesde = Date.now(); tocado = false; revisar();
  });
  setInterval(() => { if (!document.hidden) revisar(); }, 30 * 60e3);
  addEventListener('load', () => sw.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(r => { reg = r; ultRev = Date.now(); }).catch(() => {}));
})();
/* ---------- globo que invita a instalar la app (v88, v90) ----------
   Sale arriba tras 40 s de uso visible, solo si la app no está instalada y el navegador permite instalarla
   (Chrome/Edge/Samsung con beforeinstallprompt; en Android sin ese evento, o en iPhone/iPad, con la instrucción del menú).
   v90: no se guarda "instalada" en el teléfono, porque en Android la app y el navegador comparten ese guardado y,
   al desinstalar, la marca se quedaba y el globo no volvía. Se mira en vivo: modo app o getInstalledRelatedApps.
   Dura 9 s. Como máximo una vez cada 3 días y 4 veces en total; si lo cierran con la X, no vuelve en 30 días; si instalan, nunca más.
   Todo va dentro de esta función para no chocar con nombres de juegos.js. ?globo=prueba lo muestra a los 3 s sin contar. */
(() => {
  const DIA = 864e5, ESPERA = 40, DURA = 9000, CADA = 3 * DIA, TRAS_CERRAR = 30 * DIA, MAX = 4;
  store.del('appInst');   // marca vieja de v88-v89
  let seg = 0, el = null, tHide = 0;
  let yaInstalada = false;   // solo para esta visita
  const enApp = () => navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches);
  const instalada = () => yaInstalada || enApp();
  addEventListener('appinstalled', () => { yaInstalada = true; quitar(); });
  if (enApp()) return;
  // Chrome en Android dice si la app ya está instalada en este teléfono (manifest: related_applications).
  try { navigator.getInstalledRelatedApps && navigator.getInstalledRelatedApps().then(l => { if (l && l.length) { yaInstalada = true; quitar(); } }).catch(() => {}); } catch {}
  const ua = navigator.userAgent, enOtraApp = /FBAN|FBAV|Instagram|Line\/|TikTok|GSA\/|; wv\)/.test(ua);   // los navegadores dentro de otras apps no permiten instalar
  const ios = (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) && !enOtraApp;
  const android = /android/i.test(ua) && !enOtraApp;
  const prueba = /[?&]globo=prueba\b/.test(location.search);
  const G = store.get('globoInst', { n: 0, ult: 0, cerro: 0 });
  if (!prueba && (G.n >= MAX || Date.now() - G.ult < CADA || Date.now() - G.cerro < TRAS_CERRAR)) return;
  const reloj = setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (++seg < (prueba ? 3 : ESPERA)) return;
    if (instalada()) { clearInterval(reloj); if (prueba) toast('La app sigue instalada en este teléfono'); return; }
    if (!promptInstalar && !ios && !android && !prueba) return;   // este navegador no ofrece instalar: seguimos esperando
    const ae = document.activeElement;
    if (hojas.length || (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) return;   // no interrumpir un juego, una nota abierta ni lo que escribe
    clearInterval(reloj); mostrar();
  }, 1000);
  function sonido() {
    // Solo si la persona ya tocó la página (si no, el navegador lo bloquea) y no apagó el sonido de los juegos.
    if (!store.get('jSonido', true) || !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ac = new AC(), T = ac.currentTime + .03;
      [[880, 0], [1318.5, .11]].forEach(([f, at]) => {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, T + at); g.gain.exponentialRampToValueAtTime(.035, T + at + .015); g.gain.exponentialRampToValueAtTime(.0001, T + at + .42);
        o.connect(g).connect(ac.destination); o.start(T + at); o.stop(T + at + .45);
      });
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      setTimeout(() => ac.close().catch(() => {}), 1200);
    } catch {}
  }
  function quitar(cerro) {
    clearTimeout(tHide); if (!el) return;
    const x = el; el = null; x.classList.remove('on'); setTimeout(() => x.remove(), 400);
    if (cerro && !prueba) { G.cerro = Date.now(); store.set('globoInst', G); }
  }
  function mostrar() {
    if (!prueba) { G.n++; G.ult = Date.now(); store.set('globoInst', G); }
    metrica('globo_inst:visto');
    el = document.createElement('div'); el.className = 'globo-inst'; el.setAttribute('role', 'status');
    el.innerHTML = `<img src="/icon-192.png" alt="" width="38" height="38"><div class="gi-t"><b>Instala Hoy. como app</b><span>${promptInstalar
      ? 'Ábrela con un toque, sin buscarla en el navegador.' : !ios ? 'Toca <b class="gi-m">⋮</b> arriba a la derecha y elige «Instalar app» o «Agregar a pantalla principal».' : 'Toca Compartir <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7h14v-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> y luego «Agregar a inicio».'}</span></div>${promptInstalar
      ? '<button class="btn pri gi-si">Instalar</button>' : ''}<button class="gi-x" aria-label="Cerrar">×</button>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el && el.classList.add('on')));
    sonido();
    tHide = setTimeout(() => quitar(), DURA);
    const si = el.querySelector('.gi-si');
    if (si) si.onclick = async () => {
      metrica('globo_inst:instalar'); const p = promptInstalar; quitar(); if (!p) return;
      try { p.prompt(); const r = await p.userChoice; promptInstalar = null; if (r && r.outcome === 'accepted') yaInstalada = true; } catch {}
    };
    el.querySelector('.gi-x').onclick = () => { metrica('globo_inst:cerrar'); quitar(true); };
    let y0 = null;   // deslizar hacia arriba también lo cierra
    el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; clearTimeout(tHide); }, { passive: true });
    el.addEventListener('touchmove', e => { if (y0 !== null && y0 - e.touches[0].clientY > 25) { y0 = null; quitar(true); } }, { passive: true });
    el.addEventListener('touchend', () => { y0 = null; if (el) tHide = setTimeout(() => quitar(), 4000); }, { passive: true });
  }
})();

/* =========================================================
   FESTIVOS DE COLOMBIA
   ========================================================= */
/*@@FESTIVOS@@*/

/* =========================================================
   RELOJ Y FECHA
   ========================================================= */
function semanaISO(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const w = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - w); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 864e5 + 1) / 7);
}
let ultimoDia = '';
function tic() {
  const now = new Date(), y = now.getFullYear(), H = now.getHours();
  const hh = `${H % 12 || 12}:${pad(now.getMinutes())}`, ap = H < 12 ? 'a. m.' : 'p. m.';
  $('#tHora').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg><span>${cap(DIA_C[now.getDay()])} ${now.getDate()}<em> · ${hh}<small> ${ap}</small></em></span>`;
  $('#hH').textContent = hh; $('#hS').textContent = pad(now.getSeconds()); $('#hAp').textContent = ap;
  if (ymd(now) !== ultimoDia) {
    const primera = !ultimoDia; ultimoDia = ymd(now);
    const total = diaN(new Date(y + 1, 0, 1)) - diaN(new Date(y, 0, 1)), doy = diaN(now) - diaN(new Date(y, 0, 1)) + 1;
    $('#hFecha').textContent = cap(now.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    $('#hDatos').innerHTML = `<span>Día <b>${doy}</b> de ${total}</span><span>Semana <b>${semanaISO(now)}</b></span><span>Faltan <b>${total - doy}</b> días para ${y + 1}</span><span><b>${Math.round(doy / total * 100)} %</b> del año</span>`;
    $('#hProg').style.width = (doy / total * 100).toFixed(1) + '%';
    pintarFestivo(); pintarCielo(); if (window.pintarJuegos && tabActual === 'p-juegos') pintarJuegos(); pintarCinta();
    if (!primera) { cargarDestacado(); pintarDato(true); }
  }
  if (now.getSeconds() % 30 === 0 && typeof relojesTick === 'function') relojesTick();
}

/* =========================================================
   HOY: PRÓXIMO FESTIVO (primero) Y PUENTE
   ========================================================= */
function pintarFestivo() {
  const hoy = hoy0(), h = diaN(hoy), f = proximosFestivos(hoy, 1)[0], p = proximoPuente(hoy);
  const falta = diaN(f.d) - h, w = f.d.getDay();
  let nota = '';
  if (falta === 0) nota = '<div class="nota-p"><b>Hoy es festivo.</b> Disfrútalo.</div>';
  else if (w === 1 || w === 5) { const ini = w === 1 ? addD(f.d, -2) : f.d, fin = w === 1 ? f.d : addD(f.d, 2); nota = `<div class="nota-p">Es <b>puente</b>: del ${fCorta(ini)} al ${fCorta(fin)}.</div>`; }
  else if (w === 2) nota = `<div class="nota-p">Cae martes: si tomas el lunes ${addD(f.d, -1).getDate()}, son <b>4 días</b> de descanso.</div>`;
  else if (w === 4) nota = `<div class="nota-p">Cae jueves: si tomas el viernes ${addD(f.d, 1).getDate()}, son <b>4 días</b> de descanso.</div>`;
  let puente = '';
  if (p && !p.fest.some(x => ymd(x.d) === ymd(f.d))) {
    const fp = diaN(p.ini) - h;
    puente = `<div class="puente-l"><span>Próximo puente: <b>${esc(p.fest.map(x => x.n).join(' y '))}</b></span><span>${fCorta(p.ini)} – ${fCorta(p.fin)} · ${fp <= 0 ? 'ahora' : 'en ' + fp + ' d'}</span></div>`;
  }
  $('#hFest').innerHTML = `<div class="lbl"><span>${falta === 0 ? 'Hoy es festivo' : 'Próximo festivo'}</span><span>${festivos(hoy.getFullYear()).lista.filter(x => diaN(x.d) >= h).length} restantes en ${hoy.getFullYear()}</span></div>
    <div class="fest-n">${esc(f.n)}</div>
    <div class="fest-d"><span class="f">${cap(fLarga(f.d))}</span><span class="e">${falta === 0 ? 'hoy' : falta === 1 ? 'mañana' : 'en ' + falta + ' días'}</span></div>
    ${nota}${puente}
    <button class="link-b" id="verCal">Calendario y todos los festivos ${IC.flecha}</button>
    <a class="link-b" href="/festivos/2027/" style="margin-left:14px">Festivos 2027 ${IC.flecha}</a>`;
  $('#verCal').onclick = abrirCalendario;
}
let calY, calM;
function abrirCalendario() {
  const h = new Date(); calY = h.getFullYear(); calM = h.getMonth();
  abrirHoja('Calendario y festivos', c => {
    c.innerHTML = `<div class="cal-head"><span class="m" id="calMes"></span><div class="cal-nav"><button id="calPrev" aria-label="Mes anterior">‹</button><button id="calHoy" style="font-family:var(--mono);font-size:11px">HOY</button><button id="calNext" aria-label="Mes siguiente">›</button></div></div>
      <div class="cal" id="cal"></div><div class="sec-t" id="calListaT"></div><div id="calLista"></div>`;
    $('#calPrev').onclick = () => { calM--; if (calM < 0) { calM = 11; calY--; } pintarCal(); };
    $('#calNext').onclick = () => { calM++; if (calM > 11) { calM = 0; calY++; } pintarCal(); };
    $('#calHoy').onclick = () => { calY = h.getFullYear(); calM = h.getMonth(); pintarCal(); };
    pintarCal();
  });
}
function pintarCal() {
  const hoy = hoy0(), ini = new Date(calY, calM, 1), off = (ini.getDay() + 6) % 7, dias = new Date(calY, calM + 1, 0).getDate();
  $('#calMes').textContent = cap(ini.toLocaleDateString('es-CO', { month: 'long' })) + ' ' + calY;
  let html = ['L','M','M','J','V','S','D'].map(d => `<span class="dw">${d}</span>`).join('');
  for (let i = 0; i < Math.ceil((off + dias) / 7) * 7; i++) {
    const d = new Date(calY, calM, 1 - off + i), f = festivoDe(d);
    html += `<span class="${['d', d.getMonth() !== calM && 'fuera', finde(d) && 'finde', f && 'fest', ymd(d) === ymd(hoy) && 'hoy'].filter(Boolean).join(' ')}"${f ? ` title="${esc(f)}"` : ''}>${d.getDate()}</span>`;
  }
  $('#cal').innerHTML = html;
  $('#calListaT').textContent = `Festivos de ${calY}`;
  const h = diaN(hoy);
  $('#calLista').innerHTML = festivos(calY).lista.map(f => `<div class="lf${diaN(f.d) < h ? ' pas' : ''}"><span>${esc(f.n)}</span><span class="d">${fCorta(f.d)}${diaN(f.d) >= h ? ' · ' + enDias(diaN(f.d) - h) : ''}</span></div>`).join('');
}

/* =========================================================
   CLIMA
   ========================================================= */
/*@@ICO@@*/
let ciudad = store.get('ciudad', null), climaUlt = null;
const CAPITALES = [['Bogotá', 4.711, -74.072], ['Medellín', 6.244, -75.581], ['Cali', 3.452, -76.532], ['Barranquilla', 10.964, -74.796], ['Cartagena', 10.391, -75.479], ['Bucaramanga', 7.119, -73.122],
  ['Cúcuta', 7.893, -72.507], ['Pereira', 4.813, -75.696], ['Manizales', 5.07, -75.513], ['Armenia', 4.534, -75.681], ['Santa Marta', 11.241, -74.199], ['Villavicencio', 4.142, -73.627]];
let capsT = null, capsI = 0;
async function climaCapitales() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${CAPITALES.map(c => c[1]).join(',')}&longitude=${CAPITALES.map(c => c[2]).join(',')}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FBogota&forecast_days=1`;
  const j = await datos('clima:capitales', url, 30);
  return (Array.isArray(j) ? j : [j]).map((r, i) => { const [d, ic0] = WMO(r.current.weather_code); return { n: CAPITALES[i][0], t: Math.round(r.current.temperature_2m), mx: Math.round(r.daily.temperature_2m_max[0]), mn: Math.round(r.daily.temperature_2m_min[0]), d, ic: !r.current.is_day && ic0 === 'sol' ? 'luna' : ic0 }; });
}
async function cargarClima() {
  const chip = $('#tClima');
  clearInterval(capsT);
  if (!ciudad) {
    let caps = null; try { caps = await climaCapitales(); } catch {}
    if (caps && !ciudad) {
      const rota = () => { const c = caps[capsI++ % caps.length]; chip.innerHTML = `${ICO[c.ic]}<span>${c.t}° · ${esc(c.n)}</span>`; chip.classList.remove('rota'); void chip.offsetWidth; chip.classList.add('rota'); };
      rota(); capsT = setInterval(rota, 4500);
      $('#hClima').innerHTML = `<div class="lbl"><span>Clima en las capitales</span><span class="faint" style="font-size:11.5px">ahora · máx/mín</span></div>
        <div class="caps">${caps.map(c => `<div class="cap" title="${esc(c.d)}">${ICO[c.ic]}<span class="n">${esc(c.n)}</span><b>${c.t}°</b><small>${c.mx}°/${c.mn}°</small></div>`).join('')}</div>
        <div class="pie" style="margin-top:14px"><button class="btn pri" id="clGeo">Agregar mi ubicación</button><button class="btn" id="clBus">Buscar mi ciudad</button></div>`;
    } else {
      chip.innerHTML = `${ICO.parcial}<span>Clima</span>`;
      $('#hClima').innerHTML = `<div class="lbl"><span>Clima</span></div><p class="muted" style="font-size:13.5px">Agrega tu ubicación para ver el clima y el pronóstico.</p>
        <div class="pie" style="margin-top:12px"><button class="btn pri" id="clGeo">Agregar mi ubicación</button><button class="btn" id="clBus">Buscar mi ciudad</button></div>`;
    }
    $('#clGeo').onclick = () => { $('#clGeo').textContent = 'Buscando tu ubicación…'; pedirUbicacion(ok => { if (!ok && $('#clGeo')) $('#clGeo').textContent = 'Agregar mi ubicación'; }); };
    $('#clBus').onclick = abrirCiudad;
    pintarCielo(); pintarCinta(); return;
  }
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${ciudad.lat}&longitude=${ciudad.lon}` +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=5';
  try {
    const j = await datos('clima:' + (+ciudad.lat).toFixed(2) + ',' + (+ciudad.lon).toFixed(2), url, 20);
    const c = j.current, [desc, ic0] = WMO(c.weather_code), ic = !c.is_day && ic0 === 'sol' ? 'luna' : ic0;
    climaUlt = { t: Math.round(c.temperature_2m), desc, ic };
    chip.innerHTML = `${ICO[ic]}<span>${climaUlt.t}° · ${esc(ciudad.nombre)}</span>`;
    $('#hClima').innerHTML = `<div class="lbl"><span>Clima · ${esc(ciudad.nombre)}</span><button class="link-b" id="clCam" style="margin:0;font-family:var(--sans);letter-spacing:0;text-transform:none">Cambiar</button></div>
      <div class="cl-hoy">${ICO[ic]}<div class="t">${climaUlt.t}°</div><div><div class="d">${desc}</div><div class="s">Máx ${Math.round(j.daily.temperature_2m_max[0])}° · Mín ${Math.round(j.daily.temperature_2m_min[0])}° · Sensación ${Math.round(c.apparent_temperature)}°<br>Humedad ${c.relative_humidity_2m} % · Viento ${Math.round(c.wind_speed_10m)} km/h</div></div></div>
      <div class="dias">${j.daily.time.slice(1, 5).map((t, k) => { const i = k + 1, [d, ico] = WMO(j.daily.weather_code[i]), f = deYmd(t);
        return `<div class="dia" title="${d}"><div class="n">${DIA_C[f.getDay()]}</div>${ICO[ico]}<div class="r">${Math.round(j.daily.temperature_2m_max[i])}° <span>${Math.round(j.daily.temperature_2m_min[i])}°</span></div></div>`; }).join('')}</div>
      <div class="cielo" id="cielo"></div>`;
    $('#clCam').onclick = abrirCiudad;
    pintarCielo(j.daily.sunrise[0].slice(11, 16), j.daily.sunset[0].slice(11, 16));
    // Tu ciudad se suma: las capitales siguen visibles debajo
    climaCapitales().then(caps => { if (!ciudad || !caps || !$('#hClima')) return; const box = document.createElement('div'); box.className = 'caps-otras';
      box.innerHTML = `<div class="lbl" style="margin-top:14px"><span>Otras ciudades</span><span class="faint" style="font-size:11.5px">ahora · máx/mín</span></div>
        <div class="caps">${caps.filter(c => c.n.toLowerCase() !== String(ciudad.nombre).toLowerCase()).map(c => `<div class="cap" title="${esc(c.d)}">${ICO[c.ic]}<span class="n">${esc(c.n)}</span><b>${c.t}°</b><small>${c.mx}°/${c.mn}°</small></div>`).join('')}</div>`;
      $('#hClima').querySelector('.caps-otras')?.remove(); $('#hClima').appendChild(box); }).catch(() => {});
  } catch {
    chip.innerHTML = `${ICO.nube}<span>${esc(ciudad.nombre)}</span>`;
    $('#hClima').innerHTML = `<div class="lbl"><span>Clima · ${esc(ciudad.nombre)}</span></div><p class="err">Sin datos del clima por ahora.</p>`;
  }
  pintarCinta();
}
$('#tClima').onclick = () => { irTab('p-hoy'); requestAnimationFrame(() => $('#hClima').scrollIntoView({ block: 'center', behavior: 'smooth' })); };
const h12 = s => { if (!s) return '—'; const [H, M] = s.split(':').map(Number); return `${H % 12 || 12}:${pad(M)} ${H < 12 ? 'a. m.' : 'p. m.'}`; };
function faseLunar(d = new Date()) {
  const SIN = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
  let p = ((d - ref) / 864e5 / SIN) % 1; if (p < 0) p += 1;
  const nombres = ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'];
  return { p, ilum: (1 - Math.cos(2 * Math.PI * p)) / 2, nombre: nombres[Math.floor(p * 8 + 0.5) % 8] };
}
function svgLuna(p) {
  const r = 11, k = Math.cos(2 * Math.PI * p), rx = Math.abs(k) * r, crec = p < 0.5;
  const s1 = crec ? 1 : 0, s2 = crec ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
  return `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="${r}" fill="var(--card2)" stroke="var(--line)"/><path d="M12,1 A${r},${r} 0 0,${s1} 12,23 A${rx.toFixed(2)},${r} 0 0,${s2} 12,1Z" fill="var(--text)" opacity=".88"/></svg>`;
}
let solUlt = null;
function pintarCielo(sale, pone) {
  if (sale) solUlt = [sale, pone];
  const el = $('#cielo'); if (!el) return;
  const l = faseLunar();
  el.innerHTML = `${svgLuna(l.p)}<div><b>${l.nombre}</b> · ${Math.round(l.ilum * 100)} %${solUlt ? `<br>Sol: sale ${h12(solUlt[0])} · se oculta ${h12(solUlt[1])}` : ''}</div>`;
}
function elegirCiudad(c) { ciudad = c; if (c) store.set('ciudad', c); else store.del('ciudad'); metrica(c ? 'clima_ciudad' : 'clima_capitales'); cargarClima(); }
function pedirUbicacion(alTerminar) {
  if (!navigator.geolocation) { toast('Tu navegador no permite ubicación'); alTerminar && alTerminar(false); return; }
  navigator.geolocation.getCurrentPosition(async pos => {
    const lat = +pos.coords.latitude.toFixed(4), lon = +pos.coords.longitude.toFixed(4);
    let nombre = 'Tu ubicación';
    try { const j = await getJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=es`, 6000); nombre = j.city || j.locality || j.principalSubdivision || nombre; } catch {}
    elegirCiudad({ nombre, lat, lon, geo: true }); alTerminar && alTerminar(true);
  }, () => { toast('No se pudo obtener la ubicación'); alTerminar && alTerminar(false); }, { timeout: 12000, maximumAge: 1800e3 });
}
function abrirCiudad() {
  abrirHoja('Tu ciudad', c => {
    c.innerHTML = `<input class="campo" id="ciuIn" placeholder="Escribe tu ciudad…" autocomplete="off" style="width:100%">
      <button class="btn-lg" id="ciuGeo" style="margin-top:10px">Usar mi ubicación</button>${ciudad ? '<button class="sec" id="ciuCaps" style="margin-top:6px;width:100%">Quitar mi ciudad</button>' : ''}<div id="ciuRes" style="margin-top:8px"></div>`;
    if ($('#ciuCaps')) $('#ciuCaps').onclick = () => { elegirCiudad(null); history.back(); };
    let t, lista = [];
    const inp = $('#ciuIn'); setTimeout(() => inp.focus(), 350);
    inp.oninput = () => { clearTimeout(t); const q = inp.value.trim(); if (q.length < 2) { $('#ciuRes').innerHTML = ''; return; }
      t = setTimeout(async () => { try {
        const j = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=es`);
        lista = (j.results || []).map(r => ({ nombre: r.name, region: [r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude }));
        $('#ciuRes').innerHTML = lista.length ? lista.map((r, i) => `<button class="res-c" data-i="${i}">${esc(r.nombre)} <small>${esc(r.region)}</small></button>`).join('') : '<p class="err" style="padding:10px 4px">Sin resultados.</p>';
      } catch { $('#ciuRes').innerHTML = '<p class="err" style="padding:10px 4px">No se pudo buscar ahora.</p>'; } }, 280); };
    $('#ciuRes').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { elegirCiudad(lista[+b.dataset.i]); history.back(); } };
    $('#ciuGeo').onclick = () => { $('#ciuGeo').textContent = 'Buscando…'; pedirUbicacion(ok => { if (ok) history.back(); else $('#ciuGeo').textContent = 'Usar mi ubicación'; }); };
  });
}

/* =========================================================
   NOTICIAS
   ========================================================= */
let noti = null;            // { feed: [items] }
let catActual = 'destacadas';   // la app siempre abre en el inicio
let vistas = store.get('vistas', {}), guardadas = store.get('guardadas', []);
(() => { const lim = Date.now() - 4 * 864e5; for (const k in vistas) if (vistas[k] < lim) delete vistas[k]; store.set('vistas', vistas); })();
const catDeFeed = {}; CATS.forEach(c => (c.f || []).forEach(f => { if (!catDeFeed[f]) catDeFeed[f] = c.id; }));
const nomCat = id => (CATS.find(c => c.id === id) || {}).n || '';
const primeraImg = html => { const m = /<img[^>]+src=["']([^"']+)["']/i.exec(html || ''); return m ? m[1] : ''; };
const limpiaTxt = html => { const d = document.createElement('div'); d.innerHTML = String(html || '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ''); return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
const recorta = (s, n) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
function normaliza(feed, x) {
  const fecha = x.date ? new Date(x.date) : null;
  return { title: x.title, link: x.link, image: /^https?:/.test(x.image || '') ? x.image : '', summary: x.summary || '', date: fecha && !isNaN(fecha) ? fecha : null, src: FEEDS[feed].n, feed, cat: catDeFeed[feed] };
}
const conCats = (feed, x) => { const c = clasificar(feed, x); x.cats = c; x.cat = c[0]; x.pais = c.includes('deporte') || (c.includes('colombia') && MEDIOS_COL.has(feed)) ? null : paisDe(x); return x; };
const deFeeds = feeds => { const out = {}, lim = Date.now() - 30 * 864e5, fut = Date.now() + 30 * 60e3; for (const k in feeds) if (FEEDS[k]) out[k] = feeds[k].map(x => conCats(k, normaliza(k, x))).filter(x => !x.date || (x.date >= lim && x.date <= fut)); return out; };   // nunca notas de más de un mes, ni con fecha futura (v124)
function guardarCacheNoti(feeds) {
  // Copia local para abrir al instante y para no quedar en blanco si el servidor no responde. Si no cabe, se achica.
  for (const [n, r] of [[12, 220], [7, 140], [4, 0]]) {
    const c = {}; for (const k in feeds) c[k] = feeds[k].slice(0, n).map(x => ({ title: x.title, link: x.link, date: x.date, image: x.image, summary: String(x.summary || '').slice(0, r) }));
    try { const t = Date.now(); localStorage.setItem('portal:cacheNoti', JSON.stringify({ t, f: c })); RED.notiT = t; return; } catch {}
  }
  metrica('noti_cache_lleno');
}
let notiFallas = 0;
async function cargarNoticias() {
  let porFeed = null;
  if (location.protocol.startsWith('http')) {
    // Dos intentos al servidor; si falla, se conserva lo que ya se ve (nunca se reemplaza por vacío).
    // v129: primero el archivo estático (datos/noticias.json, lo reparte la CDN sin gastar PHP). Si no está o tiene más de
    // 40 minutos (la tarea programada falló), se pide a noticias.php, que además pone a renovar las noticias en el servidor.
    try {
      const j = await getJSON('/datos/noticias.json?b=' + Math.floor(Date.now() / 120e3), 15000);
      if (j.feeds && Object.keys(j.feeds).length && Date.now() - Date.parse(j.updated) < 40 * 60e3) { porFeed = deFeeds(j.feeds); guardarCacheNoti(j.feeds); }
      else metrica('noti_estatico_viejo');
    } catch (e) { if (navigator.onLine !== false) metrica('noti_estatico_falla'); }
    for (let k = 0; k < 2 && !porFeed; k++) {
      try { const j = await getJSON('noticias.php?todo=1' + (k ? '&r=' + Date.now() : ''), k ? 30000 : 20000); if (j.feeds && Object.keys(j.feeds).length) { porFeed = deFeeds(j.feeds); guardarCacheNoti(j.feeds); } }
      catch (e) { if (navigator.onLine !== false) metrica('noti_falla:' + (e && e.name === 'AbortError' ? 'tiempo' : /HTTP/.test(e && e.message) ? e.message.replace(/\D/g, '') : 'formato')); }
    }
    if (!porFeed) { notiFallas++; RED.caida = true; pintarSinRed(); setTimeout(cargarNoticias, Math.min(notiFallas, 4) * 30e3); if (!noti) { noti = {}; armarCola(); } return; }
    notiFallas = 0; RED.caida = false; RED.notiT = Date.now(); pintarSinRed();
  } else {   // abierto como archivo local: rss2json
    porFeed = {};
    await Promise.allSettled(Object.keys(FEEDS).map(async k => {
      if (FEEDS[k].u === 'gn') return;
      const j = await getJSON('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(FEEDS[k].u), 10000);
      if (j.status !== 'ok') return;
      porFeed[k] = j.items.map(x => conCats(k, normaliza(k, { title: limpiaTxt(x.title), link: x.link, date: x.pubDate ? x.pubDate.replace(' ', 'T') + 'Z' : null,
        image: x.thumbnail || (x.enclosure && x.enclosure.link && !/audio|video/.test(x.enclosure.type || '') ? x.enclosure.link : '') || primeraImg(x.description) || primeraImg(x.content),
        summary: recorta(limpiaTxt(x.description || x.content), 320) }))).filter(x => !x.date || x.date >= Date.now() - 30 * 864e5);
    }));
    if (!Object.keys(porFeed).length && noti) return;
  }
  aplicarNoti(porFeed);
}
function aplicarNoti(porFeed) {
  noti = porFeed; todasNotas = Object.values(noti).flat();
  try { agrupar(); pintarMasContado(); } catch {}
  try { feedPortada.datos(); } catch {}
  try { if (social) pintarPorQue(); } catch {}
  try { probarFotos(); } catch {}
  if (!MET.ttfc && todasNotas.length) { MET.ttfc = 1; metrica('ttfc', performance.now() - MET.t0); }
  armarCola(); try { pintarSocial(); } catch {} if (mazoDep) mazoDep.cargar(); if (typeof pintarDepNoticias === 'function') pintarDepNoticias(); pintarFinNotis(); pintarCinta(); if (abrirTitulares.repinta) abrirTitulares.repinta();
}
let todasNotas = [];
function itemsCat(id) {
  if (!noti) return [];
  const vist = new Set(), out = [];
  const gVis = new Set();
  const add = x => { if (!x.title || !x.link || vist.has(x.link)) return; const g = grupoDe.get(x.link); if (g && gVis.has(g)) return; if (g) gVis.add(g); vist.add(x.link); out.push(x); };
  const deCat = c => todasNotas.filter(x => x.cats && x.cats.includes(c)).sort((a, b) => (b.date || 0) - (a.date || 0));
  if (id === 'destacadas') {
    // Se intercalan: lo que más medios cuentan (con castigo por antigüedad) y lo más reciente.
    const peso = x => { const g = grupoDe.get(x.link), h = Math.max(0, (Date.now() - (x.date || 0)) / 36e5); return (g ? g.src.size : 1) * 3 - Math.min(h, 48) / 3; };
    const vis = CATS.filter(c => c.f && !c.oculta && c.id !== 'geopolitica'), porCat = {};
    const base = vis.flatMap(c => deCat(c.id).filter(x => x.image && x.cat === c.id).map(x => ({ ...x, cat: c.id })));
    const imp = base.slice().sort((a, b) => peso(b) - peso(a)).filter(x => { const k = x.cat; porCat[k] = (porCat[k] || 0) + 1; return porCat[k] <= (k === 'colombia' || k === 'mundo' ? 5 : 2); });
    const rec = base.slice().sort((a, b) => (b.date || 0) - (a.date || 0));
    // Ningún medio acapara la portada: máximo 2 tarjetas por medio (v104), y en las 10 primeras, un medio distinto cada una (v124)
    const porSrc = {}, cupo = x => (porSrc[x.src] || 0) < (out.length < 10 ? 1 : 2), suma = x => { porSrc[x.src] = (porSrc[x.src] || 0) + 1; };
    let ia = 0, ib = 0;
    while (out.length < 30 && (ia < imp.length || ib < rec.length)) {
      while (ia < imp.length && !cupo(imp[ia])) ia++;
      const a = imp[ia++]; if (a) { const n0 = out.length, g = grupoDe.get(a.link); add({ ...a, _tag: g && g.src.size >= 3 ? `En ${g.src.size} medios` : '' }); if (out.length > n0) suma(a); }
      while (ib < rec.length && !cupo(rec[ib])) ib++;
      const b = rec[ib++]; if (b && out.length < 30) { const n0 = out.length; add({ ...b, _tag: Date.now() - (b.date || 0) < 3 * 36e5 ? 'Lo último' : '' }); if (out.length > n0) suma(b); }
    }
    return mezclaMedios(out);
  } else deCat(id).forEach(x => add({ ...x, cat: id }));
  return mezclaMedios(out.sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, 40));
}
// v104: el mismo medio nunca sale dos veces seguidas; si toca, sube la siguiente nota de otro medio
function mezclaMedios(l) {
  const r = [], pend = l.slice();
  while (pend.length) {
    const prev = r.length ? r[r.length - 1].src : null;
    let i = pend.findIndex(x => x.src !== prev);
    if (i < 0) i = 0;
    r.push(pend.splice(i, 1)[0]);
  }
  return r;
}
function pintarCats() {
  $('#cats').innerHTML = CATS.filter(c => !c.oculta).map(c => `<button data-c="${c.id}" class="${c.id === catActual ? 'on' : ''}"${COLCAT[c.id] ? ` style="--c:${COLCAT[c.id]}"` : ''}>${c.n}<i class="nv" aria-hidden="true"></i></button>`).join('');
  marcarNuevas();
}
/* ---------- Vitrina de categorías (v17) ----------
   · Punto de color en las categorías con notas que aún no has visto.
   · Por turnos (cada ~9 s y solo si no estás tocando nada), una categoría con novedades
     se trae a la vista con un desplazamiento suave y recibe un destello. Nunca en movimiento continuo:
     se pausa al tocar, se detiene cuando ya exploraste y respeta "reducir movimiento". */
const vistoCat = store.get('vistoCat', {});
function nuevasDe(id) {
  if (id === 'destacadas' || id === catActual) return 0;
  const desde = vistoCat[id] || Date.now() - 6 * 36e5;
  return todasNotas.filter(x => x.cats && x.cats.includes(id) && (x.date || 0) > desde).length;
}
function verCat(id) { vistoCat[id] = Date.now(); store.set('vistoCat', vistoCat); }
function marcarNuevas() {
  $$('#cats button').forEach(b => { const n = nuevasDe(b.dataset.c); b.classList.toggle('nuevo', n > 1); b.title = n > 1 ? `${n} nuevas` : ''; });
}
const vitrina = (() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ultToque = Date.now(), tocoFila = 0, turnos = 0, i = 0;
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(t => addEventListener(t, () => { ultToque = Date.now(); }, { passive: true, capture: true }));
  const fila = $('#cats');
  ['pointerdown', 'touchstart', 'wheel'].forEach(t => fila.addEventListener(t, () => { tocoFila = 1; }, { passive: true }));
  const visible = () => { if (document.hidden) return false; const r = fila.getBoundingClientRect(); if (r.width < 50 || r.bottom < 0 || r.top > innerHeight) return false;
    const el = document.elementFromPoint(Math.min(r.left + r.width / 2, innerWidth - 2), r.top + r.height / 2); return !!(el && fila.contains(el)); };
  function turno() {
    if (quieto || turnos >= 10 || Date.now() - ultToque < 5000 || !visible()) return;
    const c = $$('#cats button.nuevo'); if (!c.length) return;
    const b = c[i++ % c.length]; turnos++;
    if (!tocoFila) { const fr = fila.getBoundingClientRect(), br = b.getBoundingClientRect();
      if (br.left < fr.left + 8 || br.right > fr.right - 8) fila.scrollTo({ left: fila.scrollLeft + br.left - fr.left - fr.width / 2 + br.width / 2, behavior: 'smooth' }); }
    setTimeout(() => { b.classList.remove('brilla'); void b.offsetWidth; b.classList.add('brilla'); }, 450);
    setTimeout(() => b.classList.remove('brilla'), 2400);
    // Al terminar la ronda, la fila vuelve a dejar a la vista la categoría en la que estás
    if (!tocoFila && turnos % c.length === 0) setTimeout(() => { const a = $('#cats button.on'); if (a && Date.now() - ultToque > 3000) a.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, 3200);
  }
  setInterval(turno, 9000);
  return { reiniciar() { turnos = 0; } };
})();
$('#cats').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.c === catActual) return;
  elegirCat(b.dataset.c);
});
/* ---------- Clasificador de temas: evita que se cuelen noticias de otra categoría ---------- */
const GENERALES = new Set(['eltiempo', 'semana', 'bbc', 'elpais', 'elpaisint', 'larepublica', 'eltentret', 'espectador', 'caracoltv', 'rcn', 'caracolradio', 'colombiano', 'heraldo', 'elpaiscali', 'infobaecol', 'silla', 'orillas', 'infobaeam', 'cnn', 'dw', 'francia', 'elmundo', 'europapress', 'rtve', 'vanguardia', 'pubnoti', 'minutotreinta', 'occidente', 'radional', 'eltmundo', 'colombmundo', 'eltlatam', 'infobaelat', 'lanacion', 'clarin', 'universalmx', 'latercera', 'eluniverso']);
const TEMAS = {
  deporte: ['futbol', 'futbolista', 'gol', 'goles', 'golazo', 'liga betplay', 'dimayor', 'seleccion colombia', 'champions', 'libertadores', 'sudamericana', 'premier league', 'laliga', 'la liga', 'bundesliga', 'serie a de italia', 'tenis', 'tenista', 'ciclismo', 'ciclista', 'tour de francia', 'giro de italia', 'nba', 'formula 1', 'f1', 'gran premio', 'mundial de clubes', 'eliminatorias', 'millonarios', 'atletico nacional', 'america de cali', 'junior de barranquilla', 'independiente santa fe', 'deportivo cali', 'real madrid', 'fc barcelona', 'barca', 'atletico de madrid', 'manchester', 'liverpool', 'chelsea', 'arsenal', 'juventus', 'psg', 'bayern', 'messi', 'cristiano ronaldo', 'mbappe', 'james rodriguez', 'luis diaz', 'egan bernal', 'entrenador', 'director tecnico', 'fichaje', 'delantero', 'arquero', 'portero', 'mediocampista', 'estadio', 'hinchas', 'medalla de oro', 'juegos olimpicos', 'boxeo', 'ufc', 'beisbol', 'mlb', 'nfl', 'atletismo', 'patinaje'],
  farandula: ['farandula', 'actriz', 'cantante', 'reality', 'influencer', 'influenciadora', 'celebridad', 'famosa', 'famoso', 'presentadora', 'presentador', 'boda', 'divorcio', 'romance', 'shakira', 'karol g', 'j balvin', 'maluma', 'feid', 'bad bunny', 'kardashian', 'taylor swift', 'princesa', 'reina letizia', 'familia real', 'alfombra roja', 'telenovela', 'protagonista', 'concierto', 'gira', 'grammy', 'latin grammy', 'videoclip', 'rapero', 'reggaeton', 'miss universo', 'la casa de los famosos'],
  cine: ['pelicula', 'peliculas', 'cine', 'cineasta', 'estreno', 'estrenos', 'taquilla', 'netflix', 'hbo', 'disney+', 'prime video', 'apple tv', 'trailer', 'oscar', 'premios oscar', 'globos de oro', 'cannes', 'festival de cine', 'director de cine', 'saga', 'secuela', 'marvel', 'star wars', 'documental', 'episodio', 'showrunner', 'anime', 'serie de television', 'miniserie', 'reparto', 'guion'],
  tecnologia: ['tecnologia', 'tecnologica', 'iphone', 'android', 'smartphone', 'apple', 'samsung', 'xiaomi', 'microsoft', 'windows', 'software', 'ciberseguridad', 'hacker', 'hackers', 'ciberataque', 'videojuego', 'videojuegos', 'consola', 'playstation', 'xbox', 'nintendo', 'redes sociales', 'whatsapp', 'tiktok', 'instagram', 'chip', 'chips', 'semiconductores', 'gadget', 'portatil', 'robot', 'startup', 'elon musk', 'spacex', 'tesla'],
  ia: ['inteligencia artificial', 'ia', 'chatgpt', 'openai', 'gemini', 'claude', 'anthropic', 'copilot', 'llm', 'modelo de lenguaje', 'modelos de lenguaje', 'ia generativa', 'deepseek', 'nvidia', 'aprendizaje automatico', 'machine learning', 'agentes de ia', 'agente de ia', 'sam altman', 'ias', 'chatbot', 'chatbots', 'deepmind', 'grok', 'mistral', 'algoritmo', 'algoritmos', 'automatizacion', 'robots humanoides', 'deepfake', 'deepfakes'],
  ciencia: ['cientificos', 'cientifico', 'investigadores', 'estudio revela', 'nasa', 'telescopio', 'astronomia', 'astronomos', 'planeta', 'galaxia', 'asteroide', 'fosil', 'fosiles', 'especie', 'especies', 'dinosaurio', 'evolucion', 'genetica', 'adn', 'fisica', 'quimica', 'biologia', 'oceano', 'glaciar', 'cambio climatico', 'volcan', 'arqueologos', 'arqueologia'],
  salud: ['salud', 'medico', 'medicos', 'medica', 'medicas', 'medicina', 'hospital', 'hospitales', 'clinica', 'clinicas', 'enfermedad', 'enfermedades', 'cancer', 'tumor', 'quimioterapia', 'vacuna', 'vacunas', 'vacunacion', 'eps', 'nueva eps', 'supersalud', 'minsalud', 'oms', 'ops', 'paciente', 'pacientes', 'diabetes', 'virus', 'dengue', 'sarampion', 'influenza', 'vih', 'nutricion', 'alimentacion', 'dieta', 'obesidad', 'cardiaco', 'cardiaca', 'corazon', 'infarto', 'hipertension', 'presion arterial', 'colesterol', 'cerebro', 'alzheimer', 'demencia', 'ansiedad', 'depresion', 'estres', 'salud mental', 'psicologo', 'psicologa', 'psicologos', 'psiquiatra', 'terapia', 'sintoma', 'sintomas', 'tratamiento', 'medicamento', 'medicamentos', 'farmaco', 'farmacos', 'cirugia', 'trasplante', 'embarazo', 'lupus', 'psoriasis', 'endometriosis', 'eutanasia', 'dispensario', 'pandemia'],
  finanzas: ['dolar', 'peso colombiano', 'inflacion', 'banco de la republica', 'tasas de interes', 'tasa de interes', 'bolsa de valores', 'economia', 'economico', 'economica', 'pib', 'impuestos', 'reforma tributaria', 'petroleo', 'ecopetrol', 'mercados', 'inversion', 'inversionistas', 'credito', 'bancos', 'banca', 'empresas', 'exportaciones', 'aranceles', 'desempleo', 'salario minimo', 'presupuesto', 'deuda', 'bitcoin', 'criptomonedas'],
  geopolitica: ['otan', 'guerra', 'ucrania', 'rusia', 'putin', 'zelenski', 'china', 'xi jinping', 'taiwan', 'aranceles', 'sanciones', 'diplomacia', 'diplomatico', 'onu', 'consejo de seguridad', 'gaza', 'israel', 'hamas', 'iran', 'corea del norte', 'cumbre', 'trump', 'casa blanca', 'union europea', 'bruselas', 'migrantes', 'tratado'],
};
// Palabras de política, crimen y diplomacia: no forman sección, solo frenan que una nota de ese mundo
// caiga en Salud porque usa "cáncer" o "vacuna" como figura ("el comunismo es un cáncer").
const POLITICA = ['presidente', 'presidenta', 'expresidente', 'candidato', 'candidata', 'candidatos', 'elecciones', 'electoral', 'campana presidencial', 'congreso', 'senado', 'senador', 'senadora', 'partido', 'canciller', 'cancilleria', 'diplomaticos', 'diplomatica', 'relaciones diplomaticas', 'ruptura de relaciones', 'rompe relaciones', 'embajada', 'embajador', 'indulto', 'presos', 'comunismo', 'comunista', 'democracia', 'dictadura', 'oposicion', 'petro', 'de la espriella', 'uribe', 'maduro', 'delcy rodriguez', 'trump', 'homicidio', 'asesinato', 'fiscalia', 'capturado', 'ejecucion', 'patrulla fronteriza', 'inmigracion', 'gaza', 'guerra'];
const _norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const _esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const _reTema = l => new RegExp('(^|[^a-z0-9])(' + l.map(_esc).join('|') + ')(?=$|[^a-z0-9])', 'g');
const TEMAS_RE = Object.fromEntries(Object.entries(TEMAS).map(([k, l]) => [k, _reTema(l)]));
const POLITICA_RE = _reTema(POLITICA);
function puntajes(x) {
  const t = _norm(x.title), s = _norm(x.summary), out = {};
  for (const k in TEMAS_RE) out[k] = ((t.match(TEMAS_RE[k]) || []).length * 2) + (s.match(TEMAS_RE[k]) || []).length;
  out._pol = ((t.match(POLITICA_RE) || []).length * 2) + (s.match(POLITICA_RE) || []).length;
  return out;
}
function clasificar(feed, x) {
  const def = catDeFeed[feed]; if (def === 'social') return ['social'];
  const p = puntajes(x), cats = new Set();
  // Salud solo si la nota habla de salud y no es, sobre todo, política o crimen
  const esSalud = p.salud > 0 && !(p._pol >= 2 && p._pol >= p.salud);
  let best = null; for (const k in p) if (k !== def && k !== '_pol' && (k !== 'salud' || esSalud) && (!best || p[k] > p[best])) best = k;
  if (def === 'salud' && !esSalud) {
    // Los feeds de salud (sobre todo el de BBC) cuelan política y sucesos: van a donde sí encajan, o a ninguna sección.
    return best && p[best] >= 2 ? [best] : [];
  }
  if (def === 'ia' && !(p.ia > 0)) {
    // Los feeds de IA cuelan notas que no tocan el tema: van a donde sí encajan, o a ninguna sección.
    return best && p[best] >= 2 ? [best] : [];
  }
  if (GENERALES.has(feed)) {
    // Un medio general: la nota va al tema que claramente trata; si no, se queda en su sección.
    if (best && p[best] >= 3 && p[best] > (p[def] || 0) && best !== 'geopolitica') cats.add(best);
    else cats.add(def);
  } else {
    // Un feed especializado se respeta, salvo que la nota sea claramente de otro mundo (deportes, farándula, cine).
    if (!(p[def] > 0) && best && p[best] >= 4 && ['deporte', 'farandula', 'cine'].includes(best)) cats.add(best);
    else cats.add(def);
  }
  if (p.ia >= 2 && ['tecnologia', 'ciencia', 'finanzas', 'mundo', 'colombia'].includes(def)) cats.add('ia');
  if (p.geopolitica >= 4 && ['mundo', 'colombia', 'finanzas'].includes(def) && cats.has(def)) cats.add('geopolitica');
  return [...cats];
}

/* ---------- País de la noticia (v36) ----------
   En notas internacionales cuyo título no dice de dónde son, se muestra el país (bandera + nombre).
   Se deduce del texto (nombres de país, ciudades, regiones, gentilicios, algunos líderes e instituciones),
   de la sección del enlace en medios que la traen (Infobae, El País, El Mundo, Europa Press) y del
   encabezado de agencia "Ciudad (País), 12 dic (EFE)". Si hay duda, no se pone nada:
   · nada si la nota tiene que ver con Colombia,
   · nada si el título ya nombra ese país,
   · nada si dos países pesan parecido.
   Pesos: país/ciudad/región 2, gentilicio/persona/institución 1, el doble en el título; sección del enlace 3; agencia 4. */
const PAIS_LISTA = [
  // código, nombre, [nombres del país], [gentilicios], [ciudades y regiones], [personas e instituciones]
  ['CO', 'Colombia', ['colombia'], ['colombian*'], ['bogota', 'medellin', 'cali', 'barranquilla', 'cartagena', 'bucaramanga', 'cucuta', 'pereira', 'manizales', 'santa marta', 'ibague', 'villavicencio', 'monteria', 'neiva', 'sincelejo', 'valledupar', 'popayan', 'tunja', 'riohacha', 'quibdo', 'yopal', 'caucasia', 'antioquia', 'cundinamarca', 'valle del cauca', 'narino', 'boyaca', 'la guajira', 'caqueta', 'putumayo', 'huila', 'tolima', 'quindio', 'risaralda', 'caldas', 'eje cafetero', 'catatumbo'], ['petro', 'de la espriella', 'francia marquez', 'registraduria', 'ecopetrol', 'eln', 'farc', 'clan del golfo', 'casa de narino', 'transmilenio', 'jep', 'invima', 'mindefensa', 'minminas', 'claudia lopez', 'barranquillero', 'barranquillera', 'paisa', 'paisas', 'caleno', 'calena']],
  ['VE', 'Venezuela', ['venezuela'], ['venezolan*'], ['caracas', 'maracaibo', 'barquisimeto', 'zulia', 'tachira'], ['maduro', 'delcy rodriguez', 'maria corina machado', 'edmundo gonzalez', 'chavismo', 'chavista', 'chavistas', 'pdvsa']],
  ['EC', 'Ecuador', ['ecuador'], ['ecuatorian*'], ['quito', 'guayaquil'], ['noboa']],
  ['PE', 'Perú', ['peru'], ['peruan*'], ['lima', 'arequipa', 'cusco', 'cuzco', 'callao'], []],
  ['BR', 'Brasil', ['brasil'], ['brasilen*'], ['sao paulo', 'rio de janeiro', 'brasilia'], ['lula', 'bolsonaro']],
  ['AR', 'Argentina', ['argentina'], ['argentin*'], ['buenos aires', 'mar del plata'], ['milei', 'kicillof', 'kirchner', 'casa rosada']],
  ['CL', 'Chile', ['chile'], ['chilen*'], ['valparaiso', 'antofagasta'], []],
  ['BO', 'Bolivia', ['bolivia'], ['bolivian*'], [], []],
  ['UY', 'Uruguay', ['uruguay'], ['uruguay*'], ['montevideo'], []],
  ['PY', 'Paraguay', ['paraguay'], ['paraguay*'], [], []],
  ['MX', 'México', ['mexico'], ['mexican*'], ['cdmx', 'ciudad de mexico', 'valle de mexico', 'monterrey', 'tijuana', 'cancun', 'acapulco', 'jalisco', 'sinaloa', 'nuevo leon', 'oaxaca', 'chiapas', 'michoacan', 'tamaulipas', 'veracruz', 'baja california', 'quintana roo', 'culiacan'], ['sheinbaum', 'lopez obrador', 'amlo', 'pemex']],
  ['US', 'Estados Unidos', ['estados unidos', 'ee. uu.', 'ee.uu.', 'eeuu', 'ee uu'], ['estadounidense', 'estadounidenses', 'norteamerican*'], ['washington', 'nueva york', 'new york', 'miami', 'los angeles', 'california', 'texas', 'florida', 'chicago', 'las vegas', 'nueva jersey', 'boston', 'filadelfia', 'atlanta', 'houston', 'arizona', 'luisiana', 'ohio', 'michigan', 'wall street', 'silicon valley'], ['trump', 'casa blanca', 'pentagono', 'fbi']],
  ['CA', 'Canadá', ['canada'], ['canadiense', 'canadienses'], ['toronto', 'ottawa', 'montreal', 'vancouver', 'quebec'], []],
  ['CU', 'Cuba', ['cuba'], ['cuban*'], ['la habana'], []],
  ['DO', 'República Dominicana', ['republica dominicana'], ['dominican*'], ['santo domingo', 'punta cana'], []],
  ['PR', 'Puerto Rico', ['puerto rico'], ['puertorriquen*'], [], []],
  ['PA', 'Panamá', ['panama'], ['panamen*'], [], []],
  ['CR', 'Costa Rica', ['costa rica'], ['costarricense', 'costarricenses'], [], []],
  ['NI', 'Nicaragua', ['nicaragua'], ['nicaraguense', 'nicaraguenses'], ['managua'], []],
  ['SV', 'El Salvador', ['el salvador'], ['salvadoren*'], ['san salvador'], ['bukele']],
  ['HN', 'Honduras', ['honduras'], ['honduren*'], ['tegucigalpa', 'san pedro sula'], []],
  ['GT', 'Guatemala', ['guatemala'], ['guatemaltec*'], [], []],
  ['HT', 'Haití', ['haiti'], ['haitian*'], ['puerto principe'], []],
  ['ES', 'España', ['espana'], ['espanola', 'espanolas', 'espanoles'], ['madrid', 'barcelona', 'sevilla', 'malaga', 'bilbao', 'zaragoza', 'alicante', 'valladolid', 'cadiz', 'murcia', 'cataluna', 'catalunya', 'andalucia', 'galicia', 'pais vasco', 'euskadi', 'extremadura', 'asturias', 'cantabria', 'navarra', 'aragon', 'canarias', 'tenerife', 'gran canaria', 'baleares', 'mallorca', 'ibiza', 'castilla y leon', 'castilla-la mancha', 'comunidad valenciana', 'comunitat valenciana', 'ceuta', 'melilla'], ['catalana', 'catalanes', 'catalanas', 'puigdemont', 'feijoo', 'pedro sanchez', 'psoe', 'pp', 'vox', 'abascal', 'ayuso', 'moncloa', 'generalitat', 'parlament', 'govern', 'congreso de los diputados', 'junta electoral central', 'guardia civil', 'mossos', 'felipe vi']],
  ['PT', 'Portugal', ['portugal'], ['portuguesa', 'portuguesas', 'portugueses'], ['lisboa', 'oporto'], []],
  ['FR', 'Francia', ['francia'], ['francesa', 'francesas', 'franceses'], ['paris', 'marsella', 'lyon', 'niza', 'burdeos', 'toulouse'], ['macron']],
  ['DE', 'Alemania', ['alemania'], ['alemana', 'alemanas', 'alemanes'], ['berlin', 'munich', 'hamburgo', 'frankfurt', 'francfort'], ['merz', 'bundestag']],
  ['IT', 'Italia', ['italia'], ['italiana', 'italianas', 'italianos'], ['roma', 'milan', 'napoles', 'venecia', 'turin', 'sicilia'], ['meloni']],
  ['GB', 'Reino Unido', ['reino unido', 'gran bretana', 'inglaterra', 'escocia', 'gales', 'irlanda del norte'], ['britanic*', 'ingleses', 'escoces', 'escocesa', 'escoceses'], ['londres', 'manchester', 'birmingham', 'edimburgo'], ['starmer', 'downing street']],
  ['IE', 'Irlanda', ['irlanda'], ['irlandesa', 'irlandeses'], ['dublin'], []],
  ['NL', 'Países Bajos', ['paises bajos', 'holanda'], ['neerlandesa', 'neerlandeses', 'holandesa', 'holandeses'], ['amsterdam', 'rotterdam'], []],
  ['BE', 'Bélgica', ['belgica'], ['belga', 'belgas'], ['amberes'], []],
  ['CH', 'Suiza', ['suiza'], ['suizo', 'suizos', 'suizas'], ['ginebra', 'zurich', 'berna', 'davos'], []],
  ['AT', 'Austria', ['austria'], ['austriac*'], ['viena'], []],
  ['SE', 'Suecia', ['suecia'], ['suec*'], ['estocolmo'], []],
  ['NO', 'Noruega', ['noruega'], ['noruego', 'noruegos', 'noruegas'], ['oslo'], []],
  ['DK', 'Dinamarca', ['dinamarca'], ['danesa', 'daneses'], ['copenhague'], []],
  ['FI', 'Finlandia', ['finlandia'], ['finlandesa', 'finlandeses'], ['helsinki'], []],
  ['PL', 'Polonia', ['polonia'], ['polac*'], ['varsovia', 'cracovia'], []],
  ['UA', 'Ucrania', ['ucrania'], ['ucranian*'], ['kiev', 'kyiv', 'jarkov', 'odesa', 'zaporiyia', 'donbas', 'donetsk', 'lugansk', 'leopolis'], ['zelenski', 'zelensky']],
  ['RU', 'Rusia', ['rusia'], ['rus*'], ['moscu', 'san petersburgo', 'siberia'], ['putin', 'kremlin', 'lavrov']],
  ['BY', 'Bielorrusia', ['bielorrusia'], ['bielorrus*'], ['minsk'], ['lukashenko']],
  ['GR', 'Grecia', ['grecia'], ['grieg*'], ['atenas'], []],
  ['TR', 'Turquía', ['turquia'], ['turc*'], ['estambul', 'ankara'], ['erdogan']],
  ['RS', 'Serbia', ['serbia'], ['serbi*'], ['belgrado'], []],
  ['HU', 'Hungría', ['hungria'], ['hungar*'], ['budapest'], ['orban']],
  ['RO', 'Rumania', ['rumania'], ['rumana', 'rumanos', 'rumanas'], ['bucarest'], []],
  ['CZ', 'Chequia', ['chequia', 'republica checa'], [], ['praga'], []],
  ['IL', 'Israel', ['israel'], ['israeli', 'israelies'], ['tel aviv', 'haifa'], ['netanyahu']],
  ['PS', 'Palestina', ['palestina'], ['palestin*'], ['gaza', 'franja de gaza', 'cisjordania', 'ramala'], []],
  ['LB', 'Líbano', ['libano'], ['libanesa', 'libaneses'], ['beirut'], ['hezbola']],
  ['SY', 'Siria', ['siria'], ['siri*'], ['damasco', 'alepo'], []],
  ['IQ', 'Irak', ['irak'], ['iraqui', 'iraquies'], ['bagdad'], []],
  ['IR', 'Irán', ['iran'], ['irani', 'iranies'], ['teheran'], ['jamenei']],
  ['SA', 'Arabia Saudita', ['arabia saudita', 'arabia saudi'], ['saudi', 'saudies'], ['riad', 'la meca'], ['bin salman']],
  ['AE', 'Emiratos Árabes', ['emiratos arabes unidos', 'emiratos arabes', 'emiratos'], ['emirati', 'emiraties'], ['dubai', 'abu dabi'], []],
  ['QA', 'Catar', ['catar', 'qatar'], ['catari', 'cataries'], ['doha'], []],
  ['YE', 'Yemen', ['yemen'], ['yemeni', 'yemenies'], [], ['huties']],
  ['EG', 'Egipto', ['egipto'], ['egipci*'], ['el cairo'], []],
  ['AF', 'Afganistán', ['afganistan'], ['afgan*'], ['kabul'], ['talibanes']],
  ['PK', 'Pakistán', ['pakistan'], ['pakistani', 'paquistani', 'pakistanies', 'paquistanies'], ['islamabad', 'karachi'], []],
  ['IN', 'India', ['india'], [], ['nueva delhi', 'bombay', 'mumbai', 'bangalore'], ['modi']],
  ['CN', 'China', ['china'], ['chinos', 'chinas', 'chino'], ['pekin', 'beijing', 'shanghai', 'shenzhen', 'hong kong', 'wuhan'], ['xi jinping']],
  ['TW', 'Taiwán', ['taiwan'], ['taiwanesa', 'taiwaneses'], ['taipei'], []],
  ['JP', 'Japón', ['japon'], ['japones', 'japonesa', 'japoneses', 'japonesas'], ['tokio', 'osaka', 'kioto', 'hiroshima'], []],
  ['KR', 'Corea del Sur', ['corea del sur'], ['surcorean*'], ['seul'], []],
  ['KP', 'Corea del Norte', ['corea del norte'], ['norcorean*'], ['pionyang'], ['kim jong un', 'kim jong-un']],
  ['VN', 'Vietnam', ['vietnam'], ['vietnamita', 'vietnamitas'], ['hanoi'], []],
  ['TH', 'Tailandia', ['tailandia'], ['tailandesa', 'tailandeses'], ['bangkok'], []],
  ['PH', 'Filipinas', ['filipinas'], ['filipin*'], ['manila'], []],
  ['ID', 'Indonesia', ['indonesia'], ['indonesi*'], ['yakarta', 'bali'], []],
  ['AU', 'Australia', ['australia'], ['australian*'], ['melbourne', 'canberra'], []],
  ['NZ', 'Nueva Zelanda', ['nueva zelanda'], ['neozelandesa', 'neozelandeses'], [], []],
  ['ZA', 'Sudáfrica', ['sudafrica'], ['sudafrican*'], ['johannesburgo', 'ciudad del cabo', 'pretoria'], []],
  ['NG', 'Nigeria', ['nigeria'], ['nigerian*'], [], []],
  ['KE', 'Kenia', ['kenia'], ['kenian*'], ['nairobi'], []],
  ['MA', 'Marruecos', ['marruecos'], ['marroqui', 'marroquies'], ['rabat', 'casablanca'], []],
  ['DZ', 'Argelia', ['argelia'], ['argelin*'], ['argel'], []],
  ['ET', 'Etiopía', ['etiopia'], ['etiope', 'etiopes'], ['adis abeba'], []],
  ['SS', 'Sudán del Sur', ['sudan del sur'], [], ['juba'], []],
  ['SD', 'Sudán', ['sudan'], [], ['jartum'], []],
  ['VA', 'Vaticano', ['vaticano', 'ciudad del vaticano'], [], [], ['papa leon', 'santa sede']],
];
// Secciones del enlace que dicen el país (medios con ediciones por país)
const PAIS_URL = [
  [/\/\/(www\.)?infobae\.com\/(america\/)?colombia\//, 'CO'], [/\/\/(www\.)?infobae\.com\/(america\/)?mexico\//, 'MX'], [/\/\/(www\.)?infobae\.com\/(america\/)?peru\//, 'PE'],
  [/\/\/(www\.)?infobae\.com\/(america\/)?venezuela\//, 'VE'], [/\/\/(www\.)?infobae\.com\/estados-unidos\//, 'US'], [/\/\/(www\.)?infobae\.com\/espana\//, 'ES'],
  [/\/\/(www\.)?infobae\.com\/(politica|sociedad|economia|teleshow)\//, 'AR'],
  [/\/\/elpais\.com\/espana\//, 'ES'], [/\/\/elpais\.com\/mexico\//, 'MX'], [/\/\/elpais\.com\/argentina\//, 'AR'], [/\/\/elpais\.com\/chile\//, 'CL'], [/\/\/elpais\.com\/(america-)?colombia\//, 'CO'],
  [/\/\/(www\.)?elmundo\.es\/(espana|madrid|cataluna|andalucia|comunidad-valenciana|baleares|castilla-leon|pais-vasco|galicia)\//, 'ES'],
  [/\/\/(www\.)?europapress\.es\/(nacional|catalunya|andalucia|madrid|comunitat-valenciana|galicia|euskadi|aragon|asturias|cantabria|castilla-lamancha|castilla-y-leon|extremadura|islas-canarias|illes-balears|murcia|navarra|la-rioja|ceuta|melilla)\//, 'ES'],
];
const PAIS_INFO = {}, PAIS_TERM = {};
(() => {
  const forms = t => t.endsWith('*') ? ['o', 'a', 'os', 'as'].map(s => t.slice(0, -1) + s) : [t];
  for (const [c, n, nm, dm, lu, pe] of PAIS_LISTA) {
    PAIS_INFO[c] = n;
    // [país, peso, ¿nombra el país?] — si el término ya existe (por ejemplo, "china" como país), gana el primero
    const pon = (l, w, nombra) => l.flatMap(forms).forEach(t => { const k = _norm(t); if (!PAIS_TERM[k]) PAIS_TERM[k] = [c, w, nombra]; });
    pon(nm, 2, 1); pon(dm, 1, 1); pon(lu, 2, 0); pon(pe, 1, 0);
  }
})();
const PAIS_RE = new RegExp('(^|[^a-z0-9])(' + Object.keys(PAIS_TERM).sort((a, b) => b.length - a.length).map(_esc).join('|') + ')(?=$|[^a-z0-9])', 'g');
const PAIS_AGENCIA = /\(([a-z .-]{3,30})\),? \d{1,2} (ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z.]* \((efe|afp|ap|europa press|reuters|xinhua|dpa|ansa|sputnik|prensa latina|anadolu)\)/;
// Banderas con emoji; Windows no las dibuja (salen dos letras), allá va solo el nombre
const PAIS_BANDERA = !/Windows/.test(navigator.userAgent);
const banderaDe = c => String.fromCodePoint(...[...c].map(l => 0x1F1E6 + l.charCodeAt(0) - 65));
function paisDe(x) {
  const t = _norm(x.title), s = _norm(x.summary), sc = {};
  const suma = (c, w) => { sc[c] = (sc[c] || 0) + w; };
  const enTitulo = new Set();   // países que el título ya nombra (por nombre o gentilicio)
  for (const m of t.matchAll(PAIS_RE)) { const [c, w, nombra] = PAIS_TERM[m[2]]; suma(c, w * 2); if (nombra) enTitulo.add(c); }
  for (const m of s.matchAll(PAIS_RE)) { const [c, w] = PAIS_TERM[m[2]]; suma(c, w); }
  const ag = PAIS_AGENCIA.exec(s); if (ag) { const e = PAIS_TERM[ag[1].trim()]; if (e && e[2]) suma(e[0], 4); }
  for (const [re, c] of PAIS_URL) if (re.test(x.link || '')) { suma(c, 3); break; }
  if ((sc.CO || 0) >= 2) return null;   // tiene que ver con Colombia: no hace falta
  const orden = Object.entries(sc).sort((a, b) => b[1] - a[1]);
  if (!orden.length || orden[0][1] < 2 || (orden[1] && orden[1][1] * 2 > orden[0][1])) return null;
  return enTitulo.has(orden[0][0]) ? null : orden[0][0];   // si el título ya lo dice, no se repite
}
const paisHtml = (x, sep) => {
  const c = x.pais; if (!c || !PAIS_INFO[c]) return '';
  return `<span class="pais" title="País de la noticia">${PAIS_BANDERA ? `<i aria-hidden="true">${banderaDe(c)}</i>` : ''}${esc(PAIS_INFO[c])}</span>${sep || ''}`;
};

/* ---------- Mazo de tarjetas reutilizable (inicio y deportes) ----------
   Deslizar a la izquierda → siguiente noticia. Deslizar a la derecha → la anterior. */
// Fotos que no cargan: algunos medios bloquean que sus imágenes se vean en otros sitios. Se respeta: esas notas no van en tarjetas.
const FOTO_MAL = (() => { const d = store.get('fotoMal2', {}), lim = Date.now() - 2 * 864e5; for (const h in d) if (d[h] < lim) delete d[h]; return d; })();
const FOTO_ERR = {};
const hostDe = u => { try { return new URL(u).host; } catch { return ''; } };
const fotoOk = u => !!u && !FOTO_MAL[hostDe(u)];
function fotoFalla(u) {
  const h = hostDe(u); if (!h || FOTO_MAL[h] || sinSenal()) return;
  const f = FOTO_ERR[h] || (FOTO_ERR[h] = new Set()); f.add(u); if (f.size < 2) return;   // un fallo suelto (señal débil) no marca al medio
  FOTO_MAL[h] = Date.now(); store.set('fotoMal2', FOTO_MAL); metrica('foto_mal:' + h.replace(/^www\./, '').slice(0, 30));
  try { if (mazoIni.pos < 3) mazoIni.cargar(); } catch {}   // si la tarjeta visible quedó sin foto, se rearma el mazo
}
function probarFotos() {   // una foto de prueba por medio, apenas llegan las noticias
  const por = {}; todasNotas.forEach(x => { const h = hostDe(x.image); if (h && !FOTO_MAL[h] && !por[h]) por[h] = x.image; });
  Object.values(por).forEach(u => { const i = new Image(); i.onerror = () => fotoFalla(u); i.src = u; });
}
// Respaldo de foto de una noticia (mazo, titulares, portada): logo del medio, o su sigla, y su nombre sobre el color de la sección.
function siglaMedio(t) { const w = String(t || '').replace(/['’]s\b/gi, '').replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(p => p && !/^(en|de|del|y)$/i.test(p)); if (!w.length) return '·'; if (/^[\p{Lu}\p{N}]{2,4}$/u.test(w[0])) return w[0]; return (w[0][0] + (w[1] ? w[1][0] : w[0][1] || '')).toUpperCase(); }
function capaMedio(x, c, mini) {
  const d = dominio(x.link), fav = d && d !== 'news.google.com' ? favUrl(x.link) : '';
  return `<span class="fd-capa${mini ? ' mini' : ''}" style="--c:${c || '#2dd4bf'}"><i class="fd-marca"><b class="fd-sig">${esc(siglaMedio(x.src))}${fav ? `<img src="${esc(fav)}" alt="" loading="lazy" referrerpolicy="no-referrer" onload="if(this.naturalWidth>16)this.classList.add('ok');else this.remove()" onerror="this.remove()">` : ''}</b>${mini ? '' : `<em>${esc(x.src || '')}</em>`}</i></span>`;
}
const _prec = new Set();
function precargar(u) { if (!u || _prec.has(u) || _prec.size > 300) return; _prec.add(u); const i = new Image(); i.decoding = 'async'; i.onerror = () => fotoFalla(u); i.src = u; }
function crearMazo({ el, cont, bPrev, bNext, bGuar, bAbrir, lista, nombre, clave, siguiente }) {
  const M = { items: [], pos: 0 };
  let volando = false, tocado = false;
  const tarj = (x, k) => {
    const tag = x._tag ? `<span class="tarj-tag${x._tag === 'Lo último' ? ' ult' : ''}">${esc(x._tag)}</span>` : '';
    // v122: debajo de la foto siempre va la marca del medio (logo y nombre); si no hay foto o no carga, queda esa capa limpia.
    const img = `<div class="tarj-img">${capaMedio(x, COLCAT[x.cat])}${fotoOk(x.image) ? `<img class="tarj-foto" src="${esc(x.image)}" alt="" decoding="async" fetchpriority="${k === 0 ? 'high' : 'low'}" onerror="this.remove();fotoFalla('${esc(x.image).replace(/'/g, '%27')}')">` : ''}<span class="tarj-cat">${esc(nomCat(x.cat))}</span>${tag}</div>`;
    return `<article class="tarj" data-k="${k}">${img}<div class="tarj-txt"><div class="tarj-meta">${paisHtml(x, ' · ')}${esc(x.src)}${x.date ? ` · <span class="hace">${esc(hace(x.date))}</span>` : ''}</div><h3>${esc(x.title)}</h3>${x.summary ? `<p>${esc(x.summary)}</p>` : ''}</div>
      <span class="sello s-ant">‹ ANTERIOR</span><span class="sello s-sig">SIGUIENTE ›</span></article>`;
  };
  const marcaGuar = () => {
    const x = M.items[M.pos], on = !!(x && esGuardada(x));
    if (bGuar) { bGuar.classList.toggle('on', on); bGuar.innerHTML = on ? IC.guardado : IC.guardar; bGuar.setAttribute('aria-label', on ? 'Quitar de guardadas' : 'Guardar para después'); }
    if (bPrev) bPrev.disabled = M.pos <= 0;
  };
  const contador = () => { if (cont) cont.textContent = M.items.length ? `${Math.min(M.pos + 1, M.items.length)} / ${M.items.length}` : '—'; marcaGuar(); };
  M.pintar = (entra) => {
    if (!noti) { el.innerHTML = '<div class="skel" style="position:absolute;inset:0;border-radius:22px"></div>'; if (cont) cont.textContent = '—'; return; }
    const rest = M.items.slice(M.pos, M.pos + 3);
    if (!rest.length) {
      const sg = M.items.length && siguiente ? siguiente() : null;
      el.innerHTML = `<div class="mazo-vacio"><h3>${M.items.length ? 'Estás al día' : noti ? 'Sin noticias por ahora' : 'Cargando noticias…'}</h3><p>${M.items.length ? `Ya pasaste todas las noticias de ${esc(nombre())}.` : noti ? 'Estamos reintentando solos. En un momento aparecen.' : 'Un momento.'}</p>
        ${sg ? `<button class="btn pri mv-sig" data-sig>Seguir con ${esc(sg.n)} <span aria-hidden="true">→</span></button><small class="mv-ay">o desliza hacia la izquierda</small>` : ''}
        ${M.items.length ? '<button class="link-b" data-rever>Volver a la primera noticia</button>' : ''}</div>`;
      const r = el.querySelector('[data-rever]'); if (r) r.onclick = () => { M.pos = 0; M.pintar(); };
      const b = el.querySelector('[data-sig]'); if (b) b.onclick = () => sg.ir();
      if (sg) { const v = el.querySelector('.mazo-vacio'); let x0 = null;
        v.addEventListener('pointerdown', e => { x0 = e.clientX; });
        v.addEventListener('pointerup', e => { if (x0 != null && e.clientX - x0 < -60) sg.ir(); x0 = null; }); }
      contador(); return;
    }
    el.innerHTML = rest.map((x, i) => tarj(x, i)).reverse().join('');
    M.items.slice(M.pos, M.pos + 5).forEach(x => precargar(x.image));
    const top = el.querySelector('.tarj[data-k="0"]');
    if (entra) { top.classList.add('entra'); requestAnimationFrame(() => requestAnimationFrame(() => top.classList.remove('entra'))); }
    activar(top); contador(); pista();
  };
  M.cargar = () => {
    const todos = lista(), conFoto = todos.filter(x => fotoOk(x.image)), items = conFoto.length >= 4 ? conFoto : todos;   // las tarjetas van con foto que sí carga
    const nuevas = items.filter(x => !vistas[x.link]), viejas = items.filter(x => vistas[x.link]);
    M.items = [...nuevas, ...viejas]; M.pos = 0; M.pintar();
  };
  M.sig = (dy = 0) => {
    const top = el.querySelector('.tarj[data-k="0"]'); if (!top || volando) return;
    volando = true; tocado = true;
    const x = M.items[M.pos]; vistas[x.link] = Date.now(); store.set('vistas', vistas);
    top.style.transition = 'transform .4s cubic-bezier(.4,0,1,1), opacity .4s';
    top.style.transform = `translate(${-(top.offsetWidth * 1.4 + 60)}px, ${dy * 0.3 - 20}px) rotate(-22deg)`; top.style.opacity = '0';
    setTimeout(() => {
      top.remove(); M.pos++;
      $$('.tarj', el).forEach(t => { t.dataset.k = +t.dataset.k - 1; });
      const nueva = M.items[M.pos + 2]; precargar((M.items[M.pos + 4] || {}).image);
      if (nueva) { el.insertAdjacentHTML('afterbegin', tarj(nueva, 2)); const t = el.querySelector('.tarj[data-k="2"]'); t.style.opacity = '0'; requestAnimationFrame(() => { t.style.opacity = ''; }); }
      volando = false;
      if (M.pos >= M.items.length) M.pintar(); else { activar(el.querySelector('.tarj[data-k="0"]')); contador(); }
    }, 280);
  };
  M.ant = () => {
    if (volando) return;
    tocado = true;
    if (M.pos <= 0) { const top = el.querySelector('.tarj[data-k="0"]'); if (top) { top.classList.add('tope'); setTimeout(() => top.classList.remove('tope'), 420); } toast('Esta es la primera noticia'); return; }
    M.pos--; M.pintar(true);
  };
  function activar(top) {
    if (!top) return;
    const sA = top.querySelector('.sello.s-ant'), sS = top.querySelector('.sello.s-sig');
    let x0 = null, y0, dx = 0, dy = 0, modo = null, t0, pid;
    top.addEventListener('pointerdown', e => { if (e.button > 0) return; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; modo = null; t0 = Date.now(); pid = e.pointerId; top.classList.remove('pista'); });
    top.addEventListener('pointermove', e => {
      if (x0 === null || e.pointerId !== pid) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      if (!modo) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.1) { modo = 'h'; try { top.setPointerCapture(pid); } catch {} top.classList.add('arrastre'); }
        else if (Math.abs(dy) > 10) modo = 'v';
      }
      if (modo === 'h') {
        const lim = dx > 0 && M.pos === 0 ? dx * 0.35 : dx;   // resistencia si no hay anterior
        top.style.transform = `translate(${lim}px, ${dy * 0.12}px) rotate(${lim / 20}deg)`;
        sS.style.opacity = Math.max(0, Math.min(1, -dx / 90)); sA.style.opacity = M.pos > 0 ? Math.max(0, Math.min(1, dx / 90)) : 0;
      }
    });
    const fin = e => {
      if (x0 === null) return;
      const dt = Date.now() - t0, w = top.offsetWidth;
      if (modo === 'h') {
        top.classList.remove('arrastre');
        const pasa = Math.abs(dx) > w * 0.26 || Math.abs(dx) / dt > 0.55;
        if (pasa && dx < 0) M.sig(dy);
        else { top.style.transform = ''; sA.style.opacity = sS.style.opacity = 0; if (pasa && dx > 0) M.ant(); }
      } else if (!modo && e.type === 'pointerup' && dt < 400) abrirLector(M.items[M.pos], M.items, M.pos);
      x0 = null; modo = null;
    };
    top.addEventListener('pointerup', fin);
    top.addEventListener('pointercancel', () => { if (modo === 'h') { top.classList.remove('arrastre'); top.style.transform = ''; sA.style.opacity = sS.style.opacity = 0; } x0 = null; modo = null; });
  }
  // Pista animada: la tarjeta "se asoma" hacia la izquierda para enseñar el gesto (una vez por sesión, y otra si no se ha tocado)
  let pistas = 0, tPista;
  function pista() {
    clearTimeout(tPista);
    let yaSesion = false; try { yaSesion = sessionStorage.getItem('portal:pista:' + clave) === '2'; } catch {}
    if (tocado || yaSesion || pistas >= 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    tPista = setTimeout(() => {
      const top = el.querySelector('.tarj[data-k="0"]'); if (!top || tocado) return;
      const r = el.getBoundingClientRect(), bv = document.getElementById('bienv'); if (r.bottom < 60 || r.top > innerHeight - 60 || (bv && !bv.hidden) || document.querySelector('.hoja.on')) { tPista = setTimeout(pista, 1500); return; }
      pistas++; try { sessionStorage.setItem('portal:pista:' + clave, String(pistas)); } catch {}
      top.classList.remove('pista'); void top.offsetWidth; top.classList.add('pista');
      setTimeout(() => top.classList.remove('pista'), 2000);
      if (pistas < 2) pista();
    }, pistas ? 9000 : 1400);
  }
  if (bNext) bNext.onclick = () => { if (M.pos >= M.items.length && siguiente) { const sg = siguiente(); if (sg) return sg.ir(); } M.sig(); };
  if (bPrev) bPrev.onclick = () => M.ant();
  if (bAbrir) bAbrir.onclick = () => { const x = M.items[M.pos]; if (x) abrirLector(x, M.items, M.pos); };
  if (bGuar) bGuar.onclick = () => { const x = M.items[M.pos]; if (!x) return; alternarGuardada(x); tocado = true; marcaGuar(); };
  return M;
}

let mazoDep = null;
const mazoIni = crearMazo({ el: $('#mazo'), cont: $('#nCont'), bPrev: $('#nPrev'), bNext: $('#nNext'), bGuar: $('#nGuar'), bAbrir: $('#nAbrir'),
  lista: () => itemsCat(catActual), nombre: () => nomCat(catActual), clave: 'ini',
  siguiente: () => { const v = CATS.filter(c => !c.oculta && itemsCat(c.id).length), i = v.findIndex(c => c.id === catActual), c = v[(i + 1) % v.length];
    return c && c.id !== catActual ? { n: c.n, ir: () => { metrica('cat_siguiente'); elegirCat(c.id); } } : null; } });
function elegirCat(id) {
  if (catActual !== 'destacadas') verCat(catActual);
  catActual = id; store.set('cat', id); verCat(id);
  $$('#cats button').forEach(x => x.classList.toggle('on', x.dataset.c === id));
  const b = $(`#cats button[data-c="${id}"]`); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  armarCola(); marcarNuevas();
}
function armarCola() { mazoIni.cargar(); try { marcarNuevas(); } catch {} }
function pintarMazo() { mazoIni.pintar(); }
$('#nTodos').onclick = () => abrirTitulares(catActual === 'destacadas' ? 'todas' : catActual);
// ---------- Guardadas: por tema y por fecha en que las guardaste ----------
function pintarBtnGuardadas() { const b = $('#nGuardadas'); if (b) { b.querySelector('b').textContent = guardadas.length || ''; b.hidden = !guardadas.length; } }
function abrirGuardadas() {
  metrica('guardadas');
  abrirHoja('Guardadas', c => {
    let sel = 'todas';
    const pinta = () => {
      const lst = guardadas.map(g => ({ ...g, date: g.date ? new Date(g.date) : null, cat: g.cat || 'otra' }));
      const cats = [...lst.reduce((m, x) => m.set(x.cat, (m.get(x.cat) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
      const ver = lst.filter(x => sel === 'todas' || x.cat === sel);
      const cuando = x => { const d = Date.now() - (x.g || 0); return !x.g ? 'Antes' : d < 864e5 ? 'Hoy' : d < 7 * 864e5 ? 'Esta semana' : d < 31 * 864e5 ? 'Este mes' : 'Antes'; };
      let grupo = '', html = '';
      for (const x of ver) { const gq = cuando(x); if (gq !== grupo) { grupo = gq; html += `<div class="tl-sec"><h4>${gq}</h4></div>`; }
        html += `<article class="gu" data-l="${esc(x.link)}">${imgNota(x, 'gu-i')}<div class="gu-t"><span class="cat" style="--c:${COLCAT[x.cat] || 'var(--accent)'}">${esc(nomCat(x.cat) || 'Otras')}</span><b>${esc(x.title)}</b><small>${esc(x.src)}${x.date ? ' · ' + esc(hace(x.date)) : ''}</small></div><button class="gu-x" aria-label="Quitar de guardadas">×</button></article>`; }
      c.innerHTML = !lst.length ? `<div class="tl-vacio">${IC.guardar}<b>Aún no guardas nada</b><span>Toca el marcador en cualquier noticia (o desliza la tarjeta a la derecha) y aparecerá aquí, ordenada por tema.</span></div>`
        : `<div class="cats gu-cats"><button data-c="todas" class="${sel === 'todas' ? 'on' : ''}">Todas <b>${lst.length}</b></button>${cats.map(([k, n]) => `<button data-c="${k}" class="${sel === k ? 'on' : ''}" style="--c:${COLCAT[k] || 'var(--accent)'}">${esc(nomCat(k) || 'Otras')} <b>${n}</b></button>`).join('')}</div>
          <div class="gu-l">${html}</div><p class="leyenda-c">Se guardan en este navegador (hasta 150). Las más viejas pueden dejar de abrir si el medio retira la nota.</p>`;
      c.querySelectorAll('.gu-cats [data-c]').forEach(b => b.onclick = () => { sel = b.dataset.c; pinta(); });
      c.querySelectorAll('.gu').forEach(a => a.onclick = e => {
        const x = guardadas.find(g => g.link === a.dataset.l); if (!x) return;
        if (e.target.closest('.gu-x')) { alternarGuardada(x); if (sel !== 'todas' && !guardadas.some(g => (g.cat || 'otra') === sel)) sel = 'todas'; pinta(); pintarBtnGuardadas(); return; }
        const lista = ver.map(v => guardadas.find(g => g.link === v.link)).filter(Boolean).map(g => ({ ...g, date: g.date ? new Date(g.date) : null }));
        abrirLector(lista.find(g => g.link === x.link), lista, lista.findIndex(g => g.link === x.link));
      });
    };
    pinta();
  });
}
$('#nGuardadas').onclick = abrirGuardadas; pintarBtnGuardadas();
/* ---------- Lector y lista de titulares (v4) ---------- */
let leidas = store.get('leidas', {});
(() => { const lim = Date.now() - 10 * 864e5; for (const k in leidas) if (leidas[k] < lim) delete leidas[k]; store.set('leidas', leidas); })();
const marcarLeida = x => { leidas[x.link] = Date.now(); store.set('leidas', leidas); };
const esGuardada = x => guardadas.some(z => z.link === x.link);
function alternarGuardada(x) {
  const ya = esGuardada(x);
  guardadas = ya ? guardadas.filter(z => z.link !== x.link) : [{ ...x, g: Date.now() }, ...guardadas].slice(0, 150);
  store.set('guardadas', guardadas); toast(ya ? 'Quitada de guardadas' : 'Guardada · la encuentras en "Guardadas"'); try { pintarBtnGuardadas(); } catch {}
  return !ya;
}
const COLCAT = { colombia: '#ff9a5c', mundo: '#5cc8ff', deporte: '#ff4757', farandula: '#ff7eb6', cine: '#b89cff', tecnologia: '#9aa8ff', ia: '#34e0b4', ciencia: '#22d3ee', salud: '#7be495', finanzas: '#2dd4bf', geopolitica: '#a3aec2' };
const dominio = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const favUrl = u => { const d = dominio(u); return d ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=64` : ''; };
const normTxt = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function imgNota(x, clase) {
  const ph = capaMedio(x, COLCAT[x.cat], !/^(th|tg)-img$/.test(clase));   // v122: marca del medio en vez de dos letras de la sección
  if (!fotoOk(x.image)) return `<div class="${clase} sin">${ph}</div>`;
  return `<div class="${clase}">${ph}<img loading="lazy" decoding="async" alt="" src="${esc(x.image)}" onload="this.classList.add('ok')" onerror="this.remove()"></div>`;
}
const metaNota = (x, nuevo) => `${paisHtml(x, '<span>·</span>')}<span class="fuente"><img alt="" src="${esc(favUrl(x.link))}" onerror="this.remove()">${esc(x.src)}</span>${x.date ? `<span>·</span><span class="hace">${esc(hace(x.date))}</span>` : ''}${nuevo ? '<i class="nuevo">Nuevo</i>' : ''}`;

function otrosMedios(x) {
  const g = grupoDe.get(x.link); if (!g) return '';
  const vistos = new Set([x.src]), otros = g.items.filter(y => y.link !== x.link && !vistos.has(y.src) && vistos.add(y.src)).slice(0, 5);
  if (!otros.length) return '';
  otrosMedios.l = otros;
  return `<div class="om"><div class="lbl"><span>Cómo lo cuentan otros medios</span><span class="faint">${plural(otros.length, 'medio')}</span></div>
    ${otros.map((y, i) => `<button class="om-i" data-om="${i}"><span class="fuente"><img alt="" src="${esc(favUrl(y.link))}" onerror="this.remove()">${esc(y.src)}</span><b>${esc(y.title)}</b>${y.summary ? `<small>${esc(recorta(y.summary, 170))}</small>` : ''}</button>`).join('')}</div>`;
}
// "Lo clave": 2–3 frases tomadas de los resúmenes que publican los medios sobre la misma noticia,
// priorizando las que repiten los datos del titular y las que aportan algo nuevo. Sin IA ni costo; cita la fuente de cada frase.
function loClave(x) {
  const g = grupoDe.get(x.link), fuentes = [x, ...((g && g.items) || []).filter(y => y.link !== x.link)];
  const vistos = new Set(), frases = [];
  for (const y of fuentes) {
    if (vistos.has(y.src) || !y.summary) continue; vistos.add(y.src);
    String(y.summary).replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡"“])/).forEach(f => { f = f.trim(); if (f.length > 50 && f.length < 260 && !/^(lea|lee|siga|suscr|haga clic|vea|mira)\b/i.test(f)) frases.push({ f, src: y.src }); });
  }
  if (frases.length < 2 || vistos.size < 2) return '';
  const tit = fichas(x.title), cuenta = new Map();
  frases.forEach(o => { o.k = fichas(o.f); o.k.forEach(w => cuenta.set(w, (cuenta.get(w) || 0) + 1)); });
  frases.forEach((o, i) => { let p = 0; o.k.forEach(w => { if (tit.has(w)) p += 2; if (cuenta.get(w) > 1) p += 1; if (/^\d/.test(w)) p += 1; }); o.p = p / Math.sqrt(o.k.size || 1) - i * 0.01; });
  const elegidas = [];
  for (const o of frases.sort((a, b) => b.p - a.p)) {
    if (elegidas.length >= 3) break;
    if (elegidas.some(e => { let c = 0; o.k.forEach(w => { if (e.k.has(w)) c++; }); return c / Math.min(o.k.size, e.k.size || 1) > 0.5; })) continue;
    elegidas.push(o);
  }
  if (elegidas.length < 2) return '';
  return `<div class="clave"><div class="lbl"><span>Lo clave</span><span class="faint">de ${plural(vistos.size, 'medio')}</span></div><ul>${elegidas.map(o => `<li>${esc(o.f)} <small>${esc(o.src)}</small></li>`).join('')}</ul></div>`;
}
// Texto más largo de la nota. v129: el servidor da hasta 1.500 caracteres (la entrada) de lo que el medio publica en su feed
// (noticias.php?ext=medio), con subtítulos ("## ") y viñetas ("• "). Si el feed del medio solo trae dos líneas, pide la
// entrada de la nota a noticias.php?nota=enlace (el servidor la lee una vez de la página y la guarda para todos).
// Lo leído queda en el teléfono para verlo sin señal.
const extLector = (() => {
  store.del('extNotas');   // v129: copias viejas con el texto largo (hasta 3.500); las nuevas van en extNotas2
  let mem = store.get('extNotas2', {}); const pedidos = new Map();
  const guardar = (link, t) => { mem[link] = [Date.now(), t]; const ks = Object.keys(mem); if (ks.length > 60) ks.sort((a, b) => mem[a][0] - mem[b][0]).slice(0, ks.length - 60).forEach(k => delete mem[k]); try { store.set('extNotas2', mem); } catch {} };
  const yaEsta = x => (mem[x.link] || [])[1] || '';
  const puede = x => x.feed && FEEDS[x.feed] && location.protocol.startsWith('http');
  async function pedir(x) {
    if (yaEsta(x)) return yaEsta(x);
    if (!puede(x)) return '';
    let p = pedidos.get(x.feed);
    if (!p || Date.now() - p.t > 5 * 60e3) { p = { t: Date.now(), pr: getJSON('noticias.php?ext=' + encodeURIComponent(x.feed), 8000).then(j => (j && j.x) || {}).catch(() => { pedidos.delete(x.feed); return {}; }) }; pedidos.set(x.feed, p); }
    const t = (await p.pr)[x.link] || ''; if (t) guardar(x.link, t); return t;
  }
  // Entrada de la nota desde su página (solo medios con feed corto; no los que llegan vía Google Noticias).
  async function pagina(x) {
    if (!puede(x) || FEEDS[x.feed].u === 'gn') return '';
    try { const j = await getJSON('noticias.php?nota=' + encodeURIComponent(x.link) + '&f=' + encodeURIComponent(x.feed), 14000); const t = (j && j.t) || ''; if (t) guardar(x.link, t); return t; } catch { return ''; }
  }
  // Párrafos muy largos (copias viejas) se parten en frases para que se lean mejor.
  const partir = q => { q = q.replace(/([a-záéíóúñ]{2}[.!?])(?=[A-ZÁÉÍÓÚÑ][a-záéíóúñ])/g, '$1 ').replace(/(?<=[.!?…»”"])\s*\((?:[^().]{35,220})\)\s*(?=[A-ZÁÉÍÓÚÑ¿¡«"“])/g, ' '); if (q.length <= 650) return [q]; const out = []; let cur = ''; for (const f of q.split(/(?<=[.!?…»”"])\s+(?=[«"“¿¡A-ZÁÉÍÓÚÑ0-9])/)) { if (cur && cur.length >= 280 && (cur + ' ' + f).length > 460) { out.push(cur); cur = f; } else cur = cur ? cur + ' ' + f : f; } if (cur) { if (out.length && cur.length < 120) out[out.length - 1] += ' ' + cur; else out.push(cur); } return out; };
  const html = t => {
    const bl = String(t).split(/\n{2,}/).map(q => q.trim()).filter(Boolean); let h = '', ul = [];
    const cerrar = () => { if (ul.length) { h += `<ul class="l-lista">${ul.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`; ul = []; } };
    for (const q of bl) {
      if (q.startsWith('• ')) { ul.push(q.slice(2)); continue; }
      cerrar();
      if (q.startsWith('## ')) h += `<h3 class="l-sub">${esc(q.slice(3))}</h3>`;
      else h += partir(q).map(r => `<p>${esc(r)}</p>`).join('');
    }
    cerrar(); return h;
  };
  return { yaEsta, puede, pedir, pagina, html };
})();
// Palabras de un texto, para el tiempo de lectura y para no repetir la entrada si ya está en el cuerpo.
const lxPalabras = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-zñ0-9]{4,}/g) || [];
function lxEntrada(resumen, cuerpo) {
  const r = String(resumen || '').trim(); if (r.length < 60) return '';
  const pr = lxPalabras(r), pc = new Set(lxPalabras(String(cuerpo).slice(0, 1200))); if (!pr.length) return '';
  return pr.filter(w => pc.has(w)).length / pr.length > 0.55 ? '' : r;
}
// Cuerpo del lector: la entrada (el resumen del medio, si no se repite en el texto) y el texto en párrafos.
// Sin texto aún, el resumen y unas líneas de carga mientras llega lo demás.
function lxCuerpo(x, t, carga) {
  const r = String(x.summary || '').trim();
  if (!t) return (r ? `<p class="l-ent">${esc(r)}</p>` : '') + (carga && extLector.puede(x) ? '<div class="l-carga" aria-label="Cargando la nota"><i></i><i></i><i></i></div>' : '');
  const e = lxEntrada(r, t);
  return (e ? `<p class="l-ent">${esc(e)}</p>` : '') + extLector.html(t);
}
function abrirLector(x, lista, idx) {
  metrica('leer:' + (x.cat || 'otra'));
  abrirHoja(x.src, (c, el) => {
    const pinta = (x, i) => {
      marcarLeida(x);
      el.querySelector('.hoja-top h2').textContent = x.src;
      const sig = lista && lista[i + 1];
      c.innerHTML = `<article class="lector">
        ${x.image ? `<div class="img"><img alt="" src="${esc(x.image)}" onload="this.classList.add('ok')" onerror="this.parentNode.remove()"></div>` : ''}
        <div class="meta">${x.cat ? `<span class="cat" style="--c:${COLCAT[x.cat] || 'var(--accent)'}">${esc(nomCat(x.cat))}</span>` : ''}${metaNota(x)}</div>
        <h1>${esc(x.title)}</h1>
        <div class="l-txt">${lxCuerpo(x, extLector.yaEsta(x), true)}</div>
        <div class="acc2"><a class="btn-lg pri" href="${esc(x.link)}" target="_blank" rel="noopener">Leer completa ${IC.flecha}</a>
          <button class="btn-lg ico" id="lGuar" aria-label="Guardar">${esGuardada(x) ? IC.guardado : IC.guardar}</button>
          <button class="btn-lg ico wa" id="lWa" aria-label="Compartir por WhatsApp">${IC_WA}</button>
          <button class="btn-lg ico" id="lComp" aria-label="Compartir en otras apps">${IC.compartir}</button></div>
        <button class="link-b l-hist" id="lHist">Compartir como historia ↗ Instagram, Estados</button>
        <div class="aviso">Resumen publicado por ${esc(x.src)}. La nota completa abre en su sitio.</div>
        ${loClave(x)}
        ${otrosMedios(x)}
        ${sig ? `<button class="sig" id="lSig"><span class="lbl">Siguiente · ${(i + 2)} de ${lista.length}</span>
          <span class="sig-c">${imgNota(sig, 'sig-i')}<span class="sig-t">${esc(sig.title)}</span></span></button>` : ''}
      </article>`;
      $('#lGuar').onclick = () => { $('#lGuar').innerHTML = alternarGuardada(x) ? IC.guardado : IC.guardar; };
      $('#lWa').onclick = () => porWhatsApp(`${x.title}\n${x.link}`);
      $('#lComp').onclick = () => compartirTodo({ titulo: x.title, texto: x.title, url: x.link, origen: 'noticia' });
      $('#lHist').onclick = async () => { const f = await imagenHistoria({ etiqueta: nomCat(x.cat) || 'Noticias', titulo: x.title, pie: x.src, sub: x.date ? hace(x.date) : '' }); compartirTodo({ titulo: x.title, texto: `${x.title}\n${x.link}`, archivo: f, origen: 'historia' }); };
      if (sig) $('#lSig').onclick = () => { pinta(sig, i + 1); c.scrollTop = 0; };
      // Pide el texto largo; si el feed del medio no trae más, la entrada de la nota desde su página; y si aun así es
      // corto, suma el texto más completo de otro medio que cuenta la misma historia, con su crédito.
      pinta.vez = (pinta.vez || 0) + 1; const vez = pinta.vez, txt = c.querySelector('.l-txt'), av = c.querySelector('.lector .aviso');
      (async () => {
        let t = await extLector.pedir(x); const corto = String(x.summary || '').trim();
        if (!t && vez === pinta.vez) t = await extLector.pagina(x);
        const propio = t || corto;
        let mas = '', de = null;
        if (propio.length < 500) {
          const g = grupoDe.get(x.link), cands = ((g && g.items) || []).filter(y => y.link !== x.link && y.src !== x.src);
          for (const y of cands) { const ty = await extLector.pedir(y) || String(y.summary || ''); if (ty.length > Math.max(propio.length + 150, mas.length)) { mas = ty; de = y; } if (mas.length > 900) break; }
        }
        if (vez !== pinta.vez || !txt.isConnected) return;
        if (!t && !mas) { txt.innerHTML = lxCuerpo(x, ''); return; }
        const norm = q => q.toLowerCase().replace(/\W+/g, ' ').trim().slice(0, 60);
        const yaDicho = new Set(String(propio).split(/\n{2,}/).map(norm));
        const masT = mas ? mas.split(/\n{2,}/).filter(q => !yaDicho.has(norm(q))).join('\n\n') : '';
        txt.innerHTML = lxCuerpo(x, t) + (masT ? `<small class="l-de">${propio ? 'Más contexto, según' : 'Así lo cuenta'} ${esc(de.src)}</small>${extLector.html(masT)}` : '');
        const min = Math.max(1, Math.round(lxPalabras(propio + ' ' + masT).length / 150));
        if (av) av.textContent = (masT ? `${propio ? `Resumen de ${x.src}; contexto publicado por ${de.src}` : `Texto publicado por ${de.src}`}. La nota de ${x.src} abre en su sitio.` : `Fragmento publicado por ${x.src}. La nota completa abre en su sitio.`) + (min > 1 ? ` · ${min} min de lectura` : '');
      })();
      const om = otrosMedios.l || []; c.querySelectorAll('.om-i').forEach(b => b.onclick = () => { metrica('otros_medios'); const y = om[+b.dataset.om], k = lista ? lista.indexOf(y) : -1; pinta(y, k >= 0 ? k : i); c.scrollTop = 0; });
    };
    pinta(x, idx || 0);
  });
}

function abrirTitulares(ini) {
  let sel = ini || 'todas', q = '';
  const vistoAntes = store.get('titVisto', 0);
  abrirHoja('Titulares', c => {
    const chips = () => [{ id: 'todas', n: 'Todo' }, { id: 'guardadas', n: 'Guardadas', k: guardadas.length }, ...CATS.filter(x => x.f && !x.oculta)];
    c.innerHTML = `<div class="tl-top"><label class="tl-bus">${IC.buscar}<input type="search" id="tBus" placeholder="Buscar en titulares" autocomplete="off" enterkeyhint="search"></label>
      <div class="tit-cats" id="tcats"></div></div><div id="tlista"></div>`;
    const lista = $('#tlista');
    let actual = [], obs = null;
    const nuevo = x => vistoAntes && x.date && x.date > vistoAntes && !leidas[x.link];
    const fila = (x, i) => `<article class="tr${leidas[x.link] ? ' leida' : ''}" data-i="${i}">
        <div class="tr-tx"><div class="tr-m">${metaNota(x, nuevo(x))}</div><h3>${esc(x.title)}</h3></div>
        ${imgNota(x, 'tr-img')}
        <button class="tr-g${esGuardada(x) ? ' on' : ''}" aria-label="Guardar">${esGuardada(x) ? IC.guardado : IC.guardar}</button></article>`;
    const grande = (x, i) => `<article class="tg${leidas[x.link] ? ' leida' : ''}" data-i="${i}">${imgNota(x, 'tg-img')}
        <div class="tg-tx"><div class="tr-m">${metaNota(x, nuevo(x))}</div><h3>${esc(x.title)}</h3>${x.summary ? `<p>${esc(x.summary)}</p>` : ''}</div></article>`;
    const hero = (x, i) => `<article class="th" data-i="${i}">${imgNota(x, 'th-img')}<div class="th-tx">
        ${x.cat ? `<span class="cat" style="--c:${COLCAT[x.cat] || 'var(--accent)'}">${esc(nomCat(x.cat))}</span>` : ''}
        <h3>${esc(x.title)}</h3><div class="tr-m">${metaNota(x, nuevo(x))}</div></div></article>`;
    const tarjeta = (x, i) => `<article class="tc${leidas[x.link] ? ' leida' : ''}" data-i="${i}">${imgNota(x, 'tc-img')}<h3>${esc(x.title)}</h3><div class="tr-m">${metaNota(x)}</div></article>`;

    const todas = () => { const v = new Set(); return CATS.filter(x => x.f && !x.oculta).flatMap(x => itemsCat(x.id)).filter(x => !v.has(x.link) && v.add(x.link)).sort((a, b) => (b.date || 0) - (a.date || 0)); };
    const base = () => sel === 'guardadas' ? guardadas.map(g => ({ ...g, date: g.date ? new Date(g.date) : null })) : (sel === 'todas' || sel === '__lista') ? todas() : itemsCat(sel);

    const pintaChips = () => {
      $('#tcats').innerHTML = chips().map(x => `<button data-c="${x.id}" class="${x.id === (sel === '__lista' ? 'todas' : sel) ? 'on' : ''}"${x.id !== 'todas' && x.id !== 'guardadas' ? ` style="--c:${COLCAT[x.id]}"` : ''}>${esc(x.n)}${x.k ? ` <b>${x.k}</b>` : ''}</button>`).join('');
    };

    const pinta = () => {
      pintaChips();
      if (obs) { obs.disconnect(); obs = null; }
      lista.scrollTop = 0; c.scrollTop = 0;
      if (!noti && sel !== 'guardadas') { lista.innerHTML = Array.from({ length: 6 }, () => '<div class="tr"><span class="skel" style="height:62px;grid-column:1/-1"></span></div>').join(''); return; }
      let items = base();
      if (q) { const n = normTxt(q); items = items.filter(x => normTxt(x.title + ' ' + x.summary + ' ' + x.src).includes(n)); }
      actual = items;
      if (!items.length) {
        lista.innerHTML = `<div class="tl-vacio">${sel === 'guardadas' && !q ? `${IC.guardar}<b>Aún no guardas nada</b><span>Desliza una tarjeta a la derecha o toca el marcador de cualquier titular.</span>` : `<b>Sin resultados</b><span>${q ? 'Prueba con otra palabra o cambia de categoría.' : 'No hay titulares por ahora.'}</span>`}</div>`;
        return;
      }
      // Portada "Todo": destacado + lo último + carruseles por categoría
      if (sel === 'todas' && !q) {
        const conImg = items.findIndex(x => x.image); const h = conImg < 0 ? 0 : conImg;
        let html = hero(items[h], h) + '<div class="tl-sec"><h4>Lo último</h4></div>';
        let n = 0;
        for (let i = 0; i < items.length && n < 6; i++) if (i !== h) { html += fila(items[i], i); n++; }
        CATS.filter(x => x.f && !x.oculta).forEach(cat => {
          const idx = []; items.forEach((x, i) => { if (x.cat === cat.id && idx.length < 8) idx.push(i); });
          if (idx.length < 3) return;
          html += `<div class="tl-sec"><h4><i style="background:${COLCAT[cat.id]}"></i>${esc(cat.n)}</h4><button data-ver="${cat.id}">Ver todo ${IC.flecha}</button></div>
            <div class="tl-carru">${idx.map(i => tarjeta(items[i], i)).join('')}</div>`;
        });
        html += `<button class="tl-todo" data-ver="__lista">Ver los ${items.length} titulares en orden ${IC.flecha}</button>`;
        lista.innerHTML = html;
        return;
      }
      // Lista por categoría / guardadas / búsqueda, en bloques
      const hoyN = diaN(hoy0());
      let hecho = 0, grupo = '';
      const conHero = !q && sel !== 'guardadas' && sel !== '__lista';
      lista.innerHTML = '';
      const tanda = () => {
        let html = '';
        const fin = Math.min(items.length, hecho + 24);
        for (let i = hecho; i < fin; i++) {
          const x = items[i];
          if (i === 0 && conHero && x.image) { html += hero(x, i); continue; }
          const g = !x.date ? 'Sin fecha' : diaN(x.date) === hoyN ? 'Hoy' : diaN(x.date) === hoyN - 1 ? 'Ayer' : cap(fCorta(x.date));
          if (g !== grupo && sel !== 'guardadas') { grupo = g; html += `<div class="tl-sec"><h4>${g}</h4></div>`; }
          html += (i % 7 === 4 && x.image && !q) ? grande(x, i) : fila(x, i);
        }
        hecho = fin;
        lista.insertAdjacentHTML('beforeend', html);
        if (hecho < items.length) {
          const s = document.createElement('div'); s.className = 'tl-mas'; s.textContent = 'Cargando más…'; lista.appendChild(s);
          obs = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { obs.disconnect(); s.remove(); tanda(); } }, { root: c, rootMargin: '600px' });
          obs.observe(s);
        } else if (items.length > 8) lista.insertAdjacentHTML('beforeend', `<div class="tl-fin">Estás al día · ${items.length} titulares</div>`);
      };
      tanda();
    };

    lista.onclick = e => {
      const ver = e.target.closest('[data-ver]');
      if (ver) { sel = ver.dataset.ver; pinta(); centra(); return; }
      const art = e.target.closest('[data-i]'); if (!art) return;
      const x = actual[+art.dataset.i];
      const g = e.target.closest('.tr-g');
      if (g) { const on = alternarGuardada(x); g.classList.toggle('on', on); g.innerHTML = on ? IC.guardado : IC.guardar; pintaChips(); return; }
      art.classList.add('leida');
      abrirLector(x, actual, +art.dataset.i);
    };
    const centra = () => setTimeout(() => { const b = $(`#tcats [data-c="${sel === '__lista' ? 'todas' : sel}"]`); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 30);
    $('#tcats').onclick = e => { const b = e.target.closest('button'); if (b) { sel = b.dataset.c; pinta(); centra(); } };
    let tq; $('#tBus').oninput = e => { clearTimeout(tq); tq = setTimeout(() => { q = e.target.value.trim(); pinta(); }, 160); };
    $('#tBus').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
    pinta(); centra();
    abrirTitulares.repinta = () => { if (!q) pinta(); };
  }, () => { store.set('titVisto', Date.now()); abrirTitulares.repinta = null; });
}

function pintarFinNotis() {
  const it = itemsCat('finanzas').slice(0, 5);
  $('#fNotis').innerHTML = it.length ? it.map((x, i) => `<button class="lm" data-i="${i}"><div><div class="t">${esc(x.title)}</div><div class="m">${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</div></div>${x.image ? `<div class="i" style="background-image:${cssUrl(x.image)}"></div>` : '<div></div>'}</button>`).join('')
    : '<p class="err" style="padding:16px">Sin noticias de finanzas por ahora.</p>';
  $('#fNotis').onclick = e => { const b = e.target.closest('.lm'); if (b) abrirLector(it[+b.dataset.i], it, +b.dataset.i); };
}
$('#fMas').onclick = () => abrirTitulares('finanzas');

/* =========================================================
   FINANZAS: TRM, EURO, CONVERSOR, GRÁFICO
   ========================================================= */
let trm = null, eurusd = null;   // trm: [{v,de,a}] desc ; eurusd: [{d,v}] asc
let oroD = null;                  // oro (oro.php): {v: US$ por onza troy, t, d, ant: {d, v}, h: [[fecha, US$], ...] asc}
const OZ_GR = 31.1034768;         // gramos en una onza troy
function oroHoy() {               // onza en US$ y en pesos (con la TRM), gramo en pesos y variación frente al cierre anterior
  if (!oroD || !oroD.v) return null;
  const t = trmEn(oroD.d) || (trm && trm[0].v), ta = oroD.ant ? trmEn(oroD.ant.d) || t : null;
  return { usd: oroD.v, p: oroD.ant ? (oroD.v / oroD.ant.v - 1) * 100 : null, cop: t ? oroD.v * t : null, gr: t ? oroD.v * t / OZ_GR : null,
    pCop: t && ta && oroD.ant ? (oroD.v * t / (oroD.ant.v * ta) - 1) * 100 : null };
}
function trmEn(fecha) { if (!trm) return null; const r = trm.find(x => x.de <= fecha && x.a >= fecha) || trm.find(x => x.de <= fecha); return r ? r.v : null; }
function euEn(fecha) { if (!eurusd) return null; let v = null; for (const p of eurusd) { if (p.d <= fecha) v = p.v; else break; } return v; }
async function cargarFinanzas() {
  const desde = ymd(addD(hoy0(), -372));
  const pT = datos('trm1a', `https://www.datos.gov.co/resource/32sa-8pi3.json?$select=valor,vigenciadesde,vigenciahasta&$where=vigenciadesde%3E%27${desde}%27&$order=vigenciadesde%20DESC&$limit=420`, 60,
    j => j.map(r => ({ v: +r.valor, de: r.vigenciadesde.slice(0, 10), a: r.vigenciahasta.slice(0, 10) })));
  const pE = datos('eurusd1a', `https://api.frankfurter.dev/v1/${desde}..?from=EUR&to=USD`, 360, j => Object.entries(j.rates).map(([d, r]) => ({ d, v: r.USD })).sort((a, b) => a.d < b.d ? -1 : 1));
  const pO = datos('oro1', 'oro.php', 10, j => { if (!j || !(j.v > 0) || !Array.isArray(j.h)) throw new Error('oro'); return { v: j.v, t: j.t, d: j.d, ab: j.ab, ant: j.ant, h: j.h }; });
  const [rT, rE, rO] = await Promise.allSettled([pT, pE, pO]);
  if (rT.status === 'fulfilled') trm = rT.value;
  if (rE.status === 'fulfilled') eurusd = rE.value;
  if (rO.status === 'fulfilled') oroD = rO.value;
  pintarFinanzas(); pintarCinta();
}
let fx = null; // tasas por USD: {usd, eur, cop}
// v97: valores del día compartidos por la sección y las hojas de detalle
function finHoy() {
  if (!trm) return null;
  const hoy = ymd(new Date());
  let i = trm.findIndex(r => r.de <= hoy && r.a >= hoy); if (i < 0) i = trm.findIndex(r => r.de <= hoy); if (i < 0) i = 0;
  const act = trm[i], ant = trm[i + 1], man = i > 0 && trm[i - 1].de > hoy ? trm[i - 1] : null;
  const euHoy = eurusd ? eurusd[eurusd.length - 1] : null, euAnt = eurusd ? eurusd[eurusd.length - 2] : null;
  return { act, ant, man, euHoy, euAnt, eurCop: euHoy ? act.v * euHoy.v : null, eurCopAnt: euAnt && ant ? ant.v * euAnt.v : null };
}
const finPct = (a, b) => b ? (a / b - 1) * 100 : 0;
const finVar = (p, inv) => { const cls = p > 0.005 ? (inv ? 'neg' : 'pos') : p < -0.005 ? (inv ? 'pos' : 'neg') : 'muted'; return `<span class="${cls}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${nf(Math.abs(p))} %</span>`; };
const finDia = s => { const [, M, D] = s.split('-'); return `${+D} ${MES_C[M - 1]}`; };
function pintarFinanzas() {
  if (!trm) { $('#tasas').innerHTML = '<p class="err" style="grid-column:1/-1">No se pudo cargar la TRM. Se reintenta en unos minutos.</p>'; return; }
  const { act, ant, man, euHoy, euAnt, eurCop, eurCopAnt } = finHoy();
  fx = { usd: 1, cop: act.v, eur: euHoy ? 1 / euHoy.v : null };
  $('#fFecha').textContent = `TRM vigente ${finDia(act.de)}${act.a !== act.de ? ' – ' + finDia(act.a) : ''}`;
  $('#tasas').innerHTML = `
    <button class="tasa" type="button" data-par="usd"><span class="k">Dólar · TRM</span><span class="v">$${nf(act.v)}</span><span class="d">${ant ? finVar(finPct(act.v, ant.v), true) : ''}${man ? ` <span class="faint">mañana ${nf(man.v, 0)}</span>` : ''}</span></button>
    <button class="tasa" type="button" data-par="eur"><span class="k">Euro · con TRM</span><span class="v">${eurCop ? '$' + nf(eurCop) : '—'}</span><span class="d">${eurCop && eurCopAnt ? finVar(finPct(eurCop, eurCopAnt), true) : ''}</span></button>
    <button class="tasa" type="button" data-par="eurusd"><span class="k">Euro / dólar</span><span class="v">${euHoy ? nf(euHoy.v, 4) : '—'}</span><span class="d">${euHoy && euAnt ? finVar(finPct(euHoy.v, euAnt.v)) : ''}</span></button>
    ${tasaOro()}`;
  $('#convNota').textContent = `TRM oficial: 1 USD = $${nf(act.v)}${eurCop ? ` · 1 EUR = $${nf(eurCop)}` : ''} COP. Escribe en cualquier moneda.`;
  { const v0 = store.get('convV', 1); if (v0 === null) $$('#conv .fm input').forEach(i => { i.value = ''; i.placeholder = '0'; }); else convDesde(store.get('convM', 'usd'), v0, true); }
  if (tasaAbierta) { pintarDetTasa(); pintarGrafico(); }
  if (abrirCalculadora.repinta) abrirCalculadora.repinta();
}
// Fila del oro bajo las tasas: onza en dólares y en pesos, gramo en pesos. Toca para ver su gráfica.
function tasaOro() {
  const o = oroHoy(); if (!o) return '';
  const vD = p => p == null ? '' : `<span class="${p > 0.005 ? 'pos' : p < -0.005 ? 'neg' : 'muted'}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${nf(Math.abs(p))} %</span>`;
  // Entre semana: la hora del precio. Fin de semana (mercado cerrado) o dato viejo: el día de cierre.
  const hora = oroD.t ? new Date(oroD.t) : null, abierto = hora && ('ab' in oroD ? oroD.ab : hora.toISOString().slice(0, 10) === oroD.d) && Date.now() - hora < 3 * 36e5;
  const cuando = abierto ? `a las ${hora.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })}` : `cierre del ${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][new Date(oroD.d + 'T12:00').getDay()]} ${+oroD.d.slice(8)}`;
  return `<button class="tasa oro" type="button" data-par="oro">
    <span class="oro-c"><span class="k">Oro · onza troy</span><span class="v">US$${nf(o.usd)}</span><span class="d">${vD(o.p)} <span class="faint">${esc(cuando)}</span></span></span>
    <span class="oro-c"><span class="k">En pesos (TRM)</span><span class="v">${o.cop ? '$' + nf(o.cop, 0) : '—'}</span><span class="d">${o.gr ? `gramo $${nf(o.gr, 0)}` : ''}</span></span></button>`;
}
$('#tasas').addEventListener('click', e => { const b = e.target.closest('[data-par]'); if (b) abrirTasa(b.dataset.par); });
// --- Calculadora (v82, v85 sin oro): cuentas + equivalencia en vivo en pesos, dólares y euros ---
function calcEvaluar(ex) {
  // Analizador propio (sin eval): números, + − × ÷ y paréntesis implícitos por precedencia; % = dividir entre 100
  const t = ex.replace(/,/g, '.').match(/\d*\.?\d+%?|[+\-×÷]/g) || []; let i = 0;
  const num = () => { let s = t[i++]; if (s === '-') return -num(); if (s == null) throw 0; const p = s.endsWith('%'); let v = parseFloat(p ? s.slice(0, -1) : s); if (isNaN(v)) throw 0; return p ? v / 100 : v; };
  const term = () => { let v = num(); while (t[i] === '×' || t[i] === '÷') { const o = t[i++], w = num(); v = o === '×' ? v * w : v / w; } return v; };
  let v = term(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], w = term(); v = o === '+' ? v + w : v - w; }
  if (i < t.length) throw 0; return v;
}
// Unidades por cada dólar, con las tasas que ya tiene la app (también sin señal, de lo guardado).
function tasasCalc() {
  if (!fx || !fx.cop) return null;
  const r = { cop: fx.cop, usd: 1 }; if (fx.eur) r.eur = fx.eur;
  return r;
}
const CALC_MON = { cop: ['COP', 'Pesos', '$'], usd: ['USD', 'Dólares', 'US$'], eur: ['EUR', 'Euros', '€'] };
function calcMonto(k, v) {   // cifra con su símbolo: $ 12.500 · US$ 3,20 · € 2,75
  if (!isFinite(v)) return '—';
  const a = Math.abs(v), n = a && a < 0.01 ? nfAuto(v) : nf(v, k === 'cop' && (a >= 100 || !(a % 1)) ? 0 : 2);
  return CALC_MON[k][2] + ' ' + n;
}
function calcBonito(ex) {    // 1234567.5×3 → 1.234.567,5 × 3
  return ex.replace(/\d+(\.\d*)?%?/g, m => { const p = m.endsWith('%'), [e, d] = (p ? m.slice(0, -1) : m).split('.'); return e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d !== undefined ? ',' + d : '') + (p ? '%' : ''); })
    .replace(/[+\-×÷]/g, o => ` ${o === '-' ? '−' : o} `).trim();
}
function abrirCalculadora() {
  metrica('calculadora');
  let ex = '', ultimo = null, mon = 'cop', salto = false;   // v87: siempre abre en pesos; el cambio de moneda dura mientras esté abierta
  abrirHoja('Calculadora', c => {
    const fmt = v => {   // dinero con 2 decimales (o ninguno si es entero); cifras pequeñas con más
      if (!isFinite(v)) return 'Error'; const a = Math.abs(v); if (a >= 1e15) return v.toExponential(6);
      const max = a && a < 1 ? 6 : 2, min = a < 1 || !(a % 1) || Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2;
      return new Intl.NumberFormat('es-CO', { minimumFractionDigits: Math.min(min, max), maximumFractionDigits: max }).format(v);
    };
    const valor = () => { try { return ex ? calcEvaluar(ex.replace(/[+\-×÷]$/, '')) : 0; } catch { return null; } };
    const base = () => ultimo !== null && !ex ? ultimo : valor();
    const hist = () => { const h = store.get('calcHist', []); return Array.isArray(h) ? h.filter(x => x && typeof x.e === 'string' && isFinite(x.r) && (!x.m || x.m in CALC_MON)) : []; };
    c.innerHTML = `<div class="calc">
      <div class="calc-mon" role="tablist" aria-label="Moneda de la cuenta"></div>
      <div class="calc-pan">
        <div class="calc-pt"><span class="calc-chip"></span><button class="calc-cop" type="button" data-copiar aria-label="Copiar resultado"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg></button></div>
        <div class="calc-exp" aria-live="polite"></div>
        <div class="calc-res" data-copiar></div>
      </div>
      <div class="calc-eqs"></div>
      <div class="calc-t">${[['C', 'fn'], ['⌫', 'fn'], ['%', 'fn'], ['÷', 'op'], ['7'], ['8'], ['9'], ['×', 'op'], ['4'], ['5'], ['6'], ['-', 'op'], ['1'], ['2'], ['3'], ['+', 'op'], ['000', 'mil'], ['0'], [','], ['=', 'ig']]
        .map(([k, cl]) => `<button type="button" data-k="${k}" class="${cl || ''}"${k === '⌫' ? ' aria-label="Borrar"' : ''}>${k === '-' ? '−' : k === '⌫' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>' : k}</button>`).join('')}</div>
      <div class="calc-his"></div>
    </div>`;
    const $c = s => c.querySelector(s);
    const pinta = () => {
      const T = tasasCalc();
      const ks = Object.keys(CALC_MON).filter(k => k === 'cop' || (T && T[k]));
      $c('.calc-mon').innerHTML = ks.map(k => `<button type="button" role="tab" data-m="${k}" class="calc-m-${k}${k === mon ? ' on' : ''}" aria-selected="${k === mon}"><b>${CALC_MON[k][0]}</b><small>${CALC_MON[k][1]}</small></button>`).join('');
      const v = valor(), b = base(), fin = ultimo !== null && !ex;
      $c('.calc-chip').innerHTML = `<i class="calc-m-${mon}"></i>${CALC_MON[mon][1]}`;
      $c('.calc-exp').textContent = fin ? (c._ultEx ? calcBonito(c._ultEx) + ' =' : '') : calcBonito(ex);
      const txt = v === null && !fin ? '…' : !isFinite(b) ? 'No se puede dividir entre 0' : CALC_MON[mon][2] + ' ' + fmt(b), r = $c('.calc-res');
      r.textContent = txt; r.style.setProperty('--fs', txt.length > 19 ? '22px' : txt.length > 15 ? '27px' : txt.length > 11 ? '33px' : '42px');
      if (salto) { r.classList.remove('salta'); void r.offsetWidth; r.classList.add('salta'); salto = false; }
      c.querySelectorAll('.calc-t .op').forEach(x => x.classList.toggle('on', ex.endsWith(x.dataset.k)));
      // Equivalencias en vivo: un toque lleva la cifra a esa moneda
      const eq = $c('.calc-eqs');
      if (!T) eq.innerHTML = '<p class="calc-nota">Las equivalencias aparecen cuando carguen las tasas del día.</p>';
      else {
        const usd = (b !== null && isFinite(b) ? b : 0) / T[mon];
        eq.innerHTML = `<div class="calc-eq-f">${ks.filter(k => k !== mon).map(k => `<button type="button" class="calc-eqv calc-m-${k}" data-eq="${k}" data-v="${usd * T[k]}"><small>${CALC_MON[k][1]}</small><b>${calcMonto(k, usd * T[k])}</b></button>`).join('')}</div>
          <p class="calc-nota">TRM $ ${nf(T.cop)}${T.eur ? ` · euro ${calcMonto('cop', T.cop / T.eur)}` : ''}. Toca una cifra para seguir la cuenta en esa moneda.</p>`;
      }
      const h = hist();
      $c('.calc-his').innerHTML = h.length ? `<div class="calc-his-h"><span>Cuentas recientes</span><button type="button" data-hborrar>Borrar</button></div>`
        + h.slice(0, 5).map((x, i) => `<button type="button" class="calc-hi" data-h="${i}"><span>${esc(calcBonito(x.e))}</span><b>${esc(calcMonto(x.m in CALC_MON ? x.m : 'cop', x.r))}</b></button>`).join('') : '';
    };
    const guarda = (e, r) => { const h = hist().filter(x => !(x.e === e && x.m === mon)); h.unshift({ e, r, m: mon }); store.set('calcHist', h.slice(0, 8)); };
    const tecla = k => {
      const op = /[+\-×÷]$/.test(ex);
      if (k === 'C') { ex = ''; ultimo = null; c._ultEx = ''; }
      else if (k === '⌫') { if (!ex && ultimo !== null) { ultimo = null; c._ultEx = ''; } else ex = ex.slice(0, -1); }
      else if (k === '=') { const v = valor(); if (v !== null && ex) { if (/[+\-×÷%]/.test(ex.slice(1)) && isFinite(v)) guarda(ex.replace(/[+\-×÷]$/, ''), v); c._ultEx = ex.replace(/[+\-×÷]$/, ''); ultimo = v; ex = ''; salto = true; metrica('calc_igual'); } }
      else if ('+-×÷'.includes(k)) { if (!ex && ultimo !== null) ex = String(+ultimo.toPrecision(15)); if (!ex && k !== '-') return; if (ex === '-') { if (k !== '-') ex = ''; return pinta(); } ex = op ? ex.slice(0, -1) + k : ex + k; }
      else if (k === '%') { if (ex && /\d$/.test(ex)) ex += '%'; }
      else if (k === ',') { if (!ex && ultimo !== null) { ultimo = null; c._ultEx = ''; } if (/%$/.test(ex)) ex += '×'; const t2 = ex.split(/[+\-×÷]/).pop(); if (!t2) ex += '0.'; else if (!t2.includes('.')) ex += '.'; }
      else {   // dígitos y 000
        if (!ex && ultimo !== null) { ultimo = null; c._ultEx = ''; }
        if (/%$/.test(ex)) ex += '×';
        const t2 = ex.split(/[+\-×÷]/).pop();
        if (k === '000' && !/[1-9]/.test(t2) && !t2.includes('.')) return pinta();
        if (t2.replace('.', '').length >= 15) return;
        if (t2 === '0') ex = ex.slice(0, -1);
        ex += k;
      }
      pinta();
    };
    c.onclick = e => {
      const b = e.target.closest('[data-k]'); if (b) { b.classList.remove('toca'); void b.offsetWidth; b.classList.add('toca'); return tecla(b.dataset.k); }
      const m = e.target.closest('[data-m]'); if (m) { mon = m.dataset.m; return pinta(); }
      const q = e.target.closest('[data-eq]');
      if (q) { const v = +q.dataset.v; if (!isFinite(v)) return; mon = q.dataset.eq; const a = Math.abs(v), d = mon === 'cop' && a >= 100 ? 0 : 2; ultimo = a && a < 0.01 && mon !== 'cop' ? +v.toPrecision(3) : Math.round(v * 10 ** d) / 10 ** d; c._ultEx = ''; ex = ''; salto = true; metrica('calc_convertir'); return pinta(); }
      const h = e.target.closest('[data-h]');
      if (h) { const x = hist()[+h.dataset.h]; if (!x) return; mon = x.m in CALC_MON ? x.m : 'cop'; ultimo = x.r; c._ultEx = x.e; ex = ''; salto = true; return pinta(); }
      if (e.target.closest('[data-hborrar]')) { store.set('calcHist', []); return pinta(); }
      if (e.target.closest('[data-copiar]')) {
        const v = base(); if (v === null || !isFinite(v)) return;
        const t = String(+v.toPrecision(12)).replace('.', ',');
        try { navigator.clipboard.writeText(t).then(() => toast('Resultado copiado: ' + t), () => toast(t)); } catch { toast(t); }
      }
    };
    const teclado = e => {
      if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      const m = { Enter: '=', '=': '=', Backspace: '⌫', Delete: 'C', '*': '×', x: '×', '/': '÷', '.': ',', ',': ',' }; const k = m[e.key] || (/^[\d+\-%]$/.test(e.key) ? e.key : null);
      if (!k) return; e.preventDefault(); const b = c.querySelector(`[data-k="${k}"]`); if (b) { b.classList.remove('toca'); void b.offsetWidth; b.classList.add('toca'); } tecla(k);
    };
    document.addEventListener('keydown', teclado);
    abrirCalculadora.soltar = () => { document.removeEventListener('keydown', teclado); abrirCalculadora.repinta = null; };
    abrirCalculadora.repinta = pinta;   // si las tasas llegan con la hoja abierta
    pinta();
  }, () => { if (abrirCalculadora.soltar) abrirCalculadora.soltar(); });
}
$('#calcAbrir').addEventListener('click', abrirCalculadora);
// --- Conversor (como el de Google) ---
const fmtConv = (m, v) => !isFinite(v) ? '' : nf(v, m === 'cop' && Math.abs(v) >= 100 ? 0 : 2);
function convDesde(m, v, init) {
  if (!fx || !fx[m]) return;
  const usd = v / fx[m];
  $$('#conv .fm').forEach(f => { const k = f.dataset.m, inp = f.querySelector('input'); if (k === m && !init && document.activeElement === inp) return; inp.value = fx[k] ? fmtConv(k, usd * fx[k]) : '—'; });
  store.set('convM', m); store.set('convV', v);
}
$$('#conv .fm-x').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  $$('#conv .fm input').forEach(i => { i.value = ''; }); store.set('convV', null);
  b.closest('.fm').querySelector('input').focus();
}));
$$('#conv .fm input').forEach(inp => {
  inp.addEventListener('focus', () => setTimeout(() => { try { inp.select(); } catch {} }, 0));
  inp.addEventListener('input', () => convDesde(inp.closest('.fm').dataset.m, parseMonto(inp.value)));
  inp.addEventListener('focus', () => setTimeout(() => inp.select(), 0));
  inp.addEventListener('blur', () => { if (!inp.value.trim()) return; const m = inp.closest('.fm').dataset.m; inp.value = fmtConv(m, parseMonto(inp.value)); });
});
$('#convLimpiar').onclick = () => {
  $$('#conv .fm input').forEach(i => { i.value = ''; }); store.set('convV', null);
  const u = $('#conv .fm[data-m="usd"] input'); if (u) u.focus();
};
// --- Gráfico ---
let gPar = 'usd', gRango = 30;
function serieGraf() {
  if (gPar === 'usd') return trm ? trm.slice().reverse().map(r => ({ d: r.de, v: r.v })) : [];
  if (gPar === 'eurusd') return eurusd || [];
  if (gPar === 'oro') return oroD ? oroD.h.map(([d, v]) => ({ d, v })) : [];
  if (!eurusd || !trm) return [];
  return eurusd.map(p => { const t = trmEn(p.d); return t ? { d: p.d, v: t * p.v } : null; }).filter(Boolean);
}
function pintarGrafico() {
  const lim = ymd(addD(hoy0(), -gRango));
  const s = serieGraf().filter(p => p.d >= lim && p.d <= ymd(new Date()));
  const box = $('#gSvg'); if (!box) return;
  if (s.length < 2) { box.innerHTML = '<p class="err" style="padding-top:30px">Sin datos suficientes para este rango.</p>'; $('#gInfo').innerHTML = ''; $('#gEj').innerHTML = ''; return; }
  const W = 600, H = 200, vs = s.map(p => p.v), mn = Math.min(...vs), mx = Math.max(...vs), rg = (mx - mn) || 1;
  const X = i => i / (s.length - 1) * W, Y = v => H - 8 - (v - mn) / rg * (H - 20);
  const line = s.map((p, i) => `${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
  const dec = gPar === 'eurusd' ? 4 : 2, pre = gPar === 'eurusd' ? '' : gPar === 'oro' ? 'US$' : '$';
  const ch = (vs[vs.length - 1] / vs[0] - 1) * 100;
  const fd = d => { const [y, m, dd] = d.split('-'); return `${+dd} ${MES_C[m - 1]}${gRango > 200 ? ' ' + y.slice(2) : ''}`; };
  const info = (i, fijo) => { const p = s[i]; $('#gInfo').innerHTML = `<span class="v">${pre}${nf(p.v, dec)}</span>${fijo ? `<span class="c ${ch >= 0 ? 'pos' : 'neg'}">${ch >= 0 ? '+' : '−'}${nf(Math.abs(ch))} % en el periodo</span>` : ''}<span class="f">${fijo ? 'último · ' : ''}${fd(p.d)}</span>`; };
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="gg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".25"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
    <polygon points="0,${H} ${line} ${W},${H}" fill="url(#gg)"/><polyline points="${line}" fill="none" stroke="var(--accent)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    <line id="gx" x1="0" x2="0" y1="0" y2="${H}" stroke="var(--muted)" stroke-width="1" vector-effect="non-scaling-stroke" stroke-dasharray="3 3" opacity="0"/>
    <circle id="gp" r="4" fill="var(--accent)" stroke="var(--bg)" stroke-width="2" vector-effect="non-scaling-stroke" cx="${X(s.length - 1)}" cy="${Y(vs[vs.length - 1])}"/></svg>`;
  $('#gEj').innerHTML = `<span>${fd(s[0].d)}</span><span>mín ${pre}${nf(mn, gPar === 'eurusd' ? 4 : 0)} · máx ${pre}${nf(mx, gPar === 'eurusd' ? 4 : 0)}</span><span>${fd(s[s.length - 1].d)}</span>`;
  info(s.length - 1, true);
  const svg = box.querySelector('svg'), gx = svg.querySelector('#gx'), gp = svg.querySelector('#gp');
  const mover = e => { const r = svg.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), i = Math.round(f * (s.length - 1));
    gx.setAttribute('x1', X(i)); gx.setAttribute('x2', X(i)); gx.setAttribute('opacity', 1); gp.setAttribute('cx', X(i)); gp.setAttribute('cy', Y(s[i].v)); info(i, false); };
  const salir = () => { gx.setAttribute('opacity', 0); gp.setAttribute('cx', X(s.length - 1)); gp.setAttribute('cy', Y(vs[vs.length - 1])); info(s.length - 1, true); };
  box.onpointermove = mover; box.onpointerdown = mover; box.onpointerleave = salir; box.onpointerup = e => { if (e.pointerType !== 'mouse') salir(); };
}
$('#gRango').onclick = e => { const b = e.target.closest('button'); if (!b) return; gRango = +b.dataset.r; $$('#gRango button').forEach(x => x.classList.toggle('on', x === b)); pintarGrafico(); };

// --- v97: cada valor abre su hoja con gráfica, detalle, equivalencias y fuentes ---
let tasaAbierta = null;
const grafEl = $('#graf');   // la gráfica se mueve entre la hoja abierta y #gHold; se guarda la referencia por si la hoja ya se quitó
const TASA_INFO = {
  usd: { t: 'Dólar · TRM', c: '#2dd4bf', ic: '<path d="M12 3v18M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.6 0-4.5 1.3-4.5 3.2 0 4.3 9 2.3 9 6.6 0 2-2 3.2-4.5 3.2-2.2 0-3.9-.8-4.7-2.2"/>' },
  eur: { t: 'Euro en pesos', c: '#4cc3ff', ic: '<path d="M17.5 6.5a6.5 6.5 0 1 0 0 11M4 10.5h9M4 13.5h9"/>' },
  eurusd: { t: 'Euro / dólar', c: '#b89cff', ic: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>' },
  oro: { t: 'Oro · onza troy', c: '#e0a526', ic: '<path d="M3 18l3.2-7h11.6L21 18zM8 11l1.8-4h4.4L16 11"/>' },
};
const FUENTE_TRM = 'TRM certificada por la <a href="https://www.superfinanciera.gov.co/publicaciones/60819/trm/" target="_blank" rel="noopener">Superintendencia Financiera</a> (verifícala también en el <a href="https://suameca.banrep.gov.co/estadisticas-economicas/informacionSerie/1/tasa_cambio_peso_colombiano_trm_dolar_usd" target="_blank" rel="noopener">Banco de la República</a>).';
const FUENTE_BCE = 'EUR/USD de referencia del <a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" target="_blank" rel="noopener">Banco Central Europeo</a>.';
function abrirTasa(par) {
  if (!TASA_INFO[par]) return;
  metrica('tasa:' + par);
  gPar = par; gRango = 30; $$('#gRango button').forEach(x => x.classList.toggle('on', x.dataset.r === '30'));
  tasaAbierta = par;
  abrirHoja(TASA_INFO[par].t, c => {
    c.innerHTML = '<div class="td-g" id="tdCab"></div><div id="tdGraf"></div><div id="tdDet"></div>';
    if (grafEl) c.querySelector('#tdGraf').appendChild(grafEl);
    pintarDetTasa(); pintarGrafico();
    c.onclick = e => { if (e.target.closest('[data-tdcalc]')) abrirCalculadora(); };
  }, () => { tasaAbierta = null; setTimeout(() => { const h = $('#gHold'); if (!tasaAbierta && grafEl && h) h.appendChild(grafEl); }, 280); });   // antes de que la hoja se borre (340 ms)
  try { marcaHojaHx(TASA_INFO[par]); } catch {}
}
function pintarDetTasa() {
  const cab = $('#tdCab'), det = $('#tdDet'); if (!cab || !det) return;
  const f = finHoy(), par = tasaAbierta;
  const celda = (k, v, d = '') => `<div><small>${k}</small><b>${v}</b>${d ? `<em>${d}</em>` : ''}</div>`;
  const tabla = (filas, cabe) => `<div class="cardx td-t"><div class="lbl">${cabe}</div>${filas.map(([a, b]) => `<div class="td-f"><span>${a}</span><b class="mono">${b}</b></div>`).join('')}</div>`;
  const links = l => `<div class="td-l">${l}</div>`;
  const btnCalc = '<button type="button" data-tdcalc="1">Hacer cuentas en la calculadora ›</button>';
  if (!f && par !== 'oro') { cab.innerHTML = ''; det.innerHTML = '<p class="err">No se pudo cargar la TRM. Se reintenta en unos minutos.</p>'; return; }
  if (par === 'usd') {
    const { act, ant, man } = f;
    cab.innerHTML = celda('Hoy', '$' + nf(act.v), ant ? finVar(finPct(act.v, ant.v), true) : '') + celda('Anterior', ant ? '$' + nf(ant.v) : '—', ant ? finDia(ant.de) : '') + celda('Mañana', man ? '$' + nf(man.v) : '—', man ? finDia(man.de) : 'sin publicar');
    det.innerHTML = tabla([1, 10, 100, 1000].map(n => [`US$${nf(n, 0)}`, '$' + nf(n * act.v, 0)]), 'Dólares a pesos') + tabla([10000, 100000, 1000000].map(n => [`$${nf(n, 0)}`, 'US$' + nf(n / act.v)]), 'Pesos a dólares')
      + links(`${btnCalc}<a href="/dolar-hoy/">Más sobre el dólar hoy ›</a>`) + `<div class="fuente-of">Vigente ${finDia(act.de)}${act.a !== act.de ? ' – ' + finDia(act.a) : ''}. ${FUENTE_TRM} Es la tasa oficial; en bancos y casas de cambio compran y venden con un margen.</div>`;
  } else if (par === 'eur') {
    const { eurCop, eurCopAnt, euHoy } = f;
    cab.innerHTML = celda('Hoy', eurCop ? '$' + nf(eurCop) : '—', eurCop && eurCopAnt ? finVar(finPct(eurCop, eurCopAnt), true) : '') + celda('Anterior', eurCopAnt ? '$' + nf(eurCopAnt) : '—') + celda('Euro / dólar', euHoy ? nf(euHoy.v, 4) : '—');
    det.innerHTML = (eurCop ? tabla([1, 10, 100, 1000].map(n => [`€${nf(n, 0)}`, '$' + nf(n * eurCop, 0)]), 'Euros a pesos') + tabla([10000, 100000, 1000000].map(n => [`$${nf(n, 0)}`, '€' + nf(n / eurCop)]), 'Pesos a euros') : '')
      + links(btnCalc) + `<div class="fuente-of">El euro en pesos se calcula con la TRM del día por el cambio euro/dólar. ${FUENTE_TRM} ${FUENTE_BCE}</div>`;
  } else if (par === 'eurusd') {
    const { euHoy, euAnt } = f;
    cab.innerHTML = celda('1 euro', euHoy ? 'US$' + nf(euHoy.v, 4) : '—', euHoy && euAnt ? finVar(finPct(euHoy.v, euAnt.v)) : '') + celda('1 dólar', euHoy ? '€' + nf(1 / euHoy.v, 4) : '—') + celda('Anterior', euAnt ? nf(euAnt.v, 4) : '—', euAnt ? finDia(euAnt.d) : '');
    det.innerHTML = (euHoy ? tabla([1, 10, 100, 1000].map(n => [`€${nf(n, 0)}`, 'US$' + nf(n * euHoy.v)]), 'Euros a dólares') : '') + links(btnCalc) + `<div class="fuente-of">${FUENTE_BCE} Se publica en días hábiles europeos.</div>`;
  } else if (par === 'oro') {
    const o = oroHoy(); if (!o) { cab.innerHTML = ''; det.innerHTML = '<p class="err">No se pudo cargar el precio del oro.</p>'; return; }
    const vD = p => p == null ? '' : finVar(p);
    cab.innerHTML = celda('Onza', 'US$' + nf(o.usd), vD(o.p)) + celda('Onza en pesos', o.cop ? '$' + nf(o.cop, 0) : '—', vD(o.pCop)) + celda('Gramo', o.gr ? '$' + nf(o.gr, 0) : '—', 'en pesos');
    det.innerHTML = (o.gr ? tabla([['24 quilates (oro puro)', 1], ['18 quilates (75 %)', 0.75], ['14 quilates (58,5 %)', 0.585]].map(([k, x]) => [k, '$' + nf(o.gr * x, 0)]), 'Gramo según la pureza') : '')
      + `<div class="fuente-of">Precio internacional de referencia de la onza troy (31,1 gramos) de <a href="https://gold-api.com/" target="_blank" rel="noopener">gold-api.com</a>, pasado a pesos con la TRM. Es el valor del metal: en compraventa y joyerías pagan menos.</div>`;
  }
}

/* =========================================================
   CINTA INFORMATIVA
   ========================================================= */
let cintaT;
const cintaOn = () => store.get('cinta', matchMedia('(min-width:820px)').matches);
function aplicarCinta() { $('#cinta').hidden = !cintaOn(); }
aplicarCinta();
function pintarCinta() {
  try { pintarResumen(); } catch {}
  clearTimeout(cintaT);
  cintaT = setTimeout(() => {
    const it = [];
    if (trm) {
      const hoy = ymd(new Date()); let i = trm.findIndex(r => r.de <= hoy && r.a >= hoy); if (i < 0) i = 0;
      const a = trm[i], b = trm[i + 1], p = b ? (a.v / b.v - 1) * 100 : 0;
      it.push(`Dólar TRM <b>$${nf(a.v)}</b>${b ? ` <span class="${p > 0 ? 'up' : 'dn'}">${p > 0 ? '▲' : '▼'} ${nf(Math.abs(p))} %</span>` : ''}`);
      const eu = eurusd ? eurusd[eurusd.length - 1].v : null; if (eu) it.push(`Euro <b>$${nf(a.v * eu)}</b>`);
    }
    { const o = oroHoy(); if (o) it.push(`Oro <b>US$${nf(o.usd)}</b> la onza${o.p != null ? ` <span class="${o.p > 0 ? 'up' : 'dn'}">${o.p > 0 ? '▲' : '▼'} ${nf(Math.abs(o.p))} %</span>` : ''}`); }
    if (climaUlt && ciudad) it.push(`${esc(ciudad.nombre)} <b>${climaUlt.t}°</b> ${climaUlt.desc.toLowerCase()}`);
    const hoy = hoy0(), f = proximosFestivos(hoy, 1)[0], fa = diaN(f.d) - diaN(hoy);
    it.push(`Próximo festivo: <b>${esc(f.n)}</b> · ${fCorta(f.d)} (${enDias(fa)})`);
    it.push(`Juegos: <b>Sudoku y Enredo del día #${nJuego()}</b>`);
    const y = hoy.getFullYear(), doy = diaN(hoy) - diaN(new Date(y, 0, 1)) + 1; it.push(`Día <b>${doy}</b> del año`);
    if (noti) itemsCat('destacadas').slice(0, 4).forEach(x => it.push(`${esc(x.src)}: <b>${esc(recorta(x.title, 90))}</b>`));
    const html = it.map(x => `<span class="ci">${x}</span>`).join('');
    const ci = $('#cintaIn'); ci.innerHTML = html + html;
    requestAnimationFrame(() => { ci.style.setProperty('--dur', Math.max(25, ci.scrollWidth / 2 / 45) + 's'); });
  }, 120);
}
$('#cinta').onclick = () => $('#cinta').classList.toggle('pausa');

/* =========================================================
   HOY: EFEMÉRIDES, DATO CURIOSO, FOTO DEL DÍA
   ========================================================= */

// Días internacionales (ONU y otras fechas mundiales) y conmemoraciones de Colombia de fecha fija
const DIAS_FIJOS = {
  '01-01': ['Año Nuevo', 'Jornada Mundial de la Paz'], '01-04': ['Día Mundial del Braille'], '01-24': ['Día Internacional de la Educación'],
  '01-27': ['Día Internacional en Memoria de las Víctimas del Holocausto'], '02-02': ['Día Mundial de los Humedales'],
  '02-04': ['Día Mundial contra el Cáncer', 'Día Internacional de la Fraternidad Humana'], '02-06': ['Día Internacional de Tolerancia Cero con la Mutilación Genital Femenina'],
  '02-10': ['Día Mundial de las Legumbres'], '02-11': ['Día Internacional de la Mujer y la Niña en la Ciencia'], '02-13': ['Día Mundial de la Radio'],
  '02-20': ['Día Mundial de la Justicia Social'], '02-21': ['Día Internacional de la Lengua Materna'], '03-03': ['Día Mundial de la Vida Silvestre'],
  '03-08': ['Día Internacional de la Mujer'], '03-15': ['Día Mundial de los Derechos del Consumidor'], '03-20': ['Día Internacional de la Felicidad'],
  '03-21': ['Día Internacional de la Eliminación de la Discriminación Racial', 'Día Internacional de los Bosques', 'Día Mundial de la Poesía', 'Día Mundial del Síndrome de Down'],
  '03-22': ['Día Mundial del Agua'], '03-23': ['Día Meteorológico Mundial'], '03-24': ['Día Mundial de la Tuberculosis'],
  '03-25': ['Día Internacional de Recuerdo de las Víctimas de la Esclavitud y la Trata Transatlántica'], '04-02': ['Día Mundial de Concienciación sobre el Autismo'],
  '04-06': ['Día Internacional del Deporte para el Desarrollo y la Paz'], '04-07': ['Día Mundial de la Salud'],
  '04-09': ['Día Nacional de la Memoria y Solidaridad con las Víctimas del Conflicto (Colombia)'], '04-12': ['Día Internacional de los Vuelos Espaciales Tripulados'],
  '04-22': ['Día Internacional de la Madre Tierra'], '04-23': ['Día Internacional del Libro', 'Día del Idioma'], '04-25': ['Día Mundial del Paludismo'],
  '04-26': ['Día Mundial de la Propiedad Intelectual'], '04-28': ['Día Mundial de la Seguridad y la Salud en el Trabajo'], '04-30': ['Día Internacional del Jazz'],
  '05-01': ['Día Internacional del Trabajo'], '05-03': ['Día Mundial de la Libertad de Prensa'], '05-15': ['Día Internacional de las Familias', 'Día del Maestro (Colombia)'],
  '05-17': ['Día Mundial de las Telecomunicaciones y de la Sociedad de la Información'], '05-18': ['Día Internacional de los Museos'], '05-20': ['Día Mundial de las Abejas'],
  '05-21': ['Día de la Afrocolombianidad', 'Día Mundial de la Diversidad Cultural para el Diálogo y el Desarrollo'], '05-22': ['Día Internacional de la Diversidad Biológica'],
  '05-31': ['Día Mundial Sin Tabaco'], '06-01': ['Día Mundial de las Madres y los Padres'], '06-03': ['Día Mundial de la Bicicleta'], '06-05': ['Día Mundial del Medio Ambiente'],
  '06-08': ['Día Mundial de los Océanos'], '06-12': ['Día Mundial contra el Trabajo Infantil'], '06-14': ['Día Mundial del Donante de Sangre'],
  '06-20': ['Día Mundial de los Refugiados'], '06-21': ['Día Internacional del Yoga', 'Día de la Música'],
  '06-26': ['Día Internacional contra el Uso Indebido y el Tráfico Ilícito de Drogas', 'Día Internacional en Apoyo de las Víctimas de la Tortura'],
  '07-11': ['Día Mundial de la Población'], '07-18': ['Día Internacional de Nelson Mandela'], '07-20': ['Día de la Independencia de Colombia'],
  '07-30': ['Día Internacional de la Amistad', 'Día Mundial contra la Trata de Personas'], '08-07': ['Batalla de Boyacá (Colombia)'],
  '08-09': ['Día Internacional de los Pueblos Indígenas'], '08-12': ['Día Internacional de la Juventud'], '08-19': ['Día Mundial de la Asistencia Humanitaria'],
  '08-23': ['Día Internacional del Recuerdo de la Trata de Esclavos y de su Abolición'], '08-30': ['Día Internacional de las Víctimas de Desapariciones Forzadas'],
  '09-08': ['Día Internacional de la Alfabetización'], '09-09': ['Día Nacional de los Derechos Humanos (Colombia)'], '09-15': ['Día Internacional de la Democracia'],
  '09-16': ['Día Internacional de la Preservación de la Capa de Ozono'], '09-21': ['Día Internacional de la Paz'], '09-27': ['Día Mundial del Turismo'],
  '09-29': ['Día Internacional de Concienciación sobre la Pérdida y el Desperdicio de Alimentos'], '10-01': ['Día Internacional de las Personas de Edad'],
  '10-02': ['Día Internacional de la No Violencia'], '10-05': ['Día Mundial de los Docentes'], '10-10': ['Día Mundial de la Salud Mental'],
  '10-11': ['Día Internacional de la Niña'], '10-12': ['Día de la Diversidad Étnica y Cultural (Colombia)'], '10-16': ['Día Mundial de la Alimentación'],
  '10-17': ['Día Internacional para la Erradicación de la Pobreza'], '10-24': ['Día de las Naciones Unidas'], '10-31': ['Día Mundial de las Ciudades', 'Día de los niños (Halloween)'],
  '11-02': ['Día Internacional para Poner Fin a la Impunidad de los Crímenes contra Periodistas'], '11-10': ['Día Mundial de la Ciencia para la Paz y el Desarrollo'],
  '11-11': ['Independencia de Cartagena'], '11-14': ['Día Mundial de la Diabetes'], '11-16': ['Día Internacional para la Tolerancia'], '11-19': ['Día Mundial del Retrete (saneamiento)'],
  '11-20': ['Día Mundial de la Infancia'], '11-25': ['Día Internacional de la Eliminación de la Violencia contra la Mujer'], '12-01': ['Día Mundial del Sida'],
  '12-02': ['Día Internacional para la Abolición de la Esclavitud'], '12-03': ['Día Internacional de las Personas con Discapacidad'],
  '12-05': ['Día Internacional de los Voluntarios', 'Día Mundial del Suelo'], '12-07': ['Noche de las Velitas (Colombia)', 'Día Internacional de la Aviación Civil'],
  '12-09': ['Día Internacional contra la Corrupción'], '12-10': ['Día de los Derechos Humanos'], '12-11': ['Día Internacional de las Montañas'],
  '12-18': ['Día Internacional del Migrante'], '12-20': ['Día Internacional de la Solidaridad Humana'], '12-24': ['Nochebuena'], '12-25': ['Navidad'], '12-31': ['Fin de año'],
};
// Fechas que cambian cada año en Colombia: n-ésimo día de la semana del mes (n = -1 → el último)
const DIAS_MOVILES = [[3, 6, -1, 'Día del Niño (Colombia)'], [4, 0, 2, 'Día de la Madre'], [5, 0, 3, 'Día del Padre'], [8, 6, 3, 'Día del Amor y la Amistad (Colombia)']];
function diasDe(d) {
  const k = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, out = [...(DIAS_FIJOS[k] || [])];
  for (const [m, dow, n, nom] of DIAS_MOVILES) {
    if (d.getMonth() !== m || d.getDay() !== dow) continue;
    const sem = Math.ceil(d.getDate() / 7), ult = d.getDate() + 7 > new Date(d.getFullYear(), m + 1, 0).getDate();
    if (n === sem || (n === -1 && ult)) out.unshift(nom);
  }
  return out;
}
let destacado = null;
async function cargarDestacado() {
  const intentar = d => datos('feat-' + ymd(d), `https://api.wikimedia.org/feed/v1/wikipedia/es/featured/${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`, 180, j => {
    const i = j.image;
    return {
      img: i && i.thumbnail ? { th: i.thumbnail.source, w: i.image?.width || 0, desc: (i.description?.text || '').replace(/\s+/g, ' ').trim(), autor: (i.artist?.text || '').replace(/\s+/g, ' ').trim(), lic: i.license?.type || '', url: i.file_page || '' } : null,
      efes: (j.onthisday || []).map(e => ({ y: e.year, t: e.text, u: e.pages?.[0]?.content_urls?.desktop?.page || '', th: e.pages?.[0]?.thumbnail?.source || '' })),
    };
  });
  // Efemérides con Colombia primero: las arma el servidor (efemerides.php, una consulta a Wikipedia por fecha cada 7 días
  // para todos los usuarios) y el teléfono las guarda 6 horas. Si falla, quedan las del mundo que trae el feed del día.
  const d0 = hoy0(), efes = datos('efes2-' + ymd(d0), `/efemerides.php?d=${d0.getDate()}&m=${d0.getMonth() + 1}`, 360).catch(() => null);
  try { destacado = await intentar(hoy0()); if (!destacado.img) throw 0; }
  catch { try { destacado = await intentar(addD(hoy0(), -1)); } catch {} }
  const j = await efes, E = j ? [...(j.col || []), ...(j.mundo || [])].filter(e => e && e.t) : [];
  if (E.length) { if (!destacado) destacado = { img: null, efes: [] }; destacado.efes = E; }
  pintarEfes(); pintarFoto();
}
function pintarEfes() {
  const E = destacado?.efes || [], h = new Date();
  $('#efeFecha').textContent = `${h.getDate()} de ${h.toLocaleDateString('es-CO', { month: 'long' })}`;
  const dd = diasDe(h);
  $('#diasM').innerHTML = dd.length ? `<div class="dias-m"><div class="dm-t">Hoy se conmemora</div>${dd.map(n => `<a class="dm" href="https://es.wikipedia.org/w/index.php?search=${encodeURIComponent(n.replace(/\s*\(.*?\)/g, ''))}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>` : '';
  $('#efes').innerHTML = (E.length ? E.map(e => `<a class="efe" href="${esc(e.u || '#')}" target="_blank" rel="noopener">${e.th ? `<div class="img" style="background-image:${cssUrl(e.th)}"></div>` : ''}
      <div class="tx"><div class="y">${e.c ? '<span class="efe-co">Colombia</span>' : ''}${e.y} · hace ${plural(h.getFullYear() - e.y, 'año')}</div><p>${esc(cap(e.t))}</p></div></a>`).join('')
    : '<p class="err">Sin efemérides por ahora.</p>');
}
function pintarFoto() {
  const i = destacado?.img; if (!i) return;
  const fondo = $('#fondo'), im = new Image();
  im.onload = () => { fondo.style.backgroundImage = cssUrl(im.src); fondo.classList.add('on'); }; im.src = i.th;
  const box = $('#fotoDia'); box.hidden = false;
  box.innerHTML = `<div class="lbl"><span>Foto del día</span><span>Wikimedia Commons</span></div><a class="foto-d" href="${esc(i.url || '#')}" target="_blank" rel="noopener"><div class="img" style="background-image:${cssUrl(i.th)}"></div>
    <div><p>${esc(i.desc)}</p><small>${esc(i.autor)}${i.lic ? ' · ' + esc(i.lic) : ''}</small></div></a>`;
}
let datoIdx = 0, datoModo = 'lista';
function pintarDato(reset) {
  if (reset || !datoIdx) datoIdx = (diaN(hoy0()) * 7) % DATOS.length;
  datoModo = 'lista';
  $('#datoC').innerHTML = `<p class="dato">${esc(DATOS[datoIdx])}</p>`;
}
async function datoWiki() {
  $('#datoC').innerHTML = '<span class="skel" style="height:70px"></span>';
  for (let i = 0; i < 4; i++) {
    try {
      const j = await getJSON('https://es.wikipedia.org/api/rest_v1/page/random/summary');
      if (!j.extract || j.extract.length < 140 || j.type === 'disambiguation') continue;
      $('#datoC').innerHTML = `<a href="${esc(j.content_urls?.desktop?.page || '#')}" target="_blank" rel="noopener"><p class="dato" style="font-size:18px"><b style="font-weight:500">${esc(j.title)}.</b> ${esc(recorta(j.extract, 240))}</p></a>`;
      return;
    } catch { break; }
  }
  pintarDato();
}
$('#datoOtro').onclick = () => { if (Math.random() < 0.3) { datoModo = 'wiki'; datoWiki(); } else { datoIdx = (datoIdx + 1) % DATOS.length; pintarDato(); } };

/* =========================================================
   JUEGOS (módulo aparte, se carga al abrir la pestaña)
   ========================================================= */
const VER = 130;
const nJuego = () => diaN(hoy0()) - diaN(new Date(2026, 10, 30)) + 1;
let juegosCarg = null;
function cargarJuegos() {
  if (!juegosCarg) juegosCarg = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = '/juegos.js?v=' + VER; sc.onload = ok; sc.onerror = () => { juegosCarg = null; sc.remove(); no(); }; document.head.appendChild(sc); });
  return juegosCarg;
}
function abrirJuegosTab() { cargarJuegos().then(() => pintarJuegos()).catch(() => { $('#jx').innerHTML = '<p class="err">No cargaron los juegos. Revisa la conexión e inténtalo de nuevo.</p>'; }); }
document.addEventListener('tab', e => { if (e.detail === 'p-juegos') abrirJuegosTab(); });

/* =========================================================
   MÁS: HERRAMIENTAS, MONEDAS, AJUSTES
   ========================================================= */
const H = {};
/*@@HERR@@*/
function pintarAjustes() {
  const t = document.documentElement.dataset.theme;
  $('#masC').innerHTML = `
    <div class="sec-t" style="margin-top:4px">Apariencia</div>
    <div class="seg" id="ajTema"><button data-t="dark" class="${t === 'dark' ? 'on' : ''}">Oscuro</button><button data-t="light" class="${t === 'light' ? 'on' : ''}">Claro</button></div>
    <div class="sec-t">Pantalla</div>
    <label class="chk res" style="padding:12px 14px"><input type="checkbox" id="ajCinta" ${cintaOn() ? 'checked' : ''}> Mostrar la cinta de datos en la parte de abajo</label>
    <div class="sec-t">Ubicación del clima</div>
    <div class="res"><div class="det" style="margin:0">${ciudad ? `Ciudad actual: <b>${esc(ciudad.nombre)}</b>` : 'Aún no eliges ciudad.'}</div><div class="pie" style="margin-top:12px"><button class="btn" id="ajCiu">Cambiar ciudad</button><button class="btn" id="ajGeo">Usar mi ubicación</button></div></div>
    <div class="sec-t">App</div>
    <div class="res"><div class="det" style="margin:0">Instálala en tu celular o computador para abrirla como una app.</div><div class="pie" style="margin-top:12px"><button class="btn pri" id="ajInst">Instalar</button></div><div class="leyenda-c" id="ajInstN" style="margin-top:8px"></div></div>
    <div class="sec-t">Datos</div>
    <div class="res"><div class="det" style="margin:0">Tus guardadas, récords y preferencias se guardan solo en este navegador.</div><div class="pie" style="margin-top:12px"><button class="btn" id="ajBorrar">Borrar mis datos</button></div></div>`;
  $('#ajTema').onclick = e => { const b = e.target.closest('button'); if (!b) return; ponerTema(b.dataset.t); $$('#ajTema button').forEach(x => x.classList.toggle('on', x === b)); pintarGrafico(); };
  $('#ajCinta').onchange = e => { store.set('cinta', e.target.checked); aplicarCinta(); pintarCinta(); };
  $('#ajCiu').onclick = abrirCiudad;
  $('#ajGeo').onclick = () => pedirUbicacion(ok => { if (ok) { toast('Ubicación actualizada'); pintarAjustes(); } });
  $('#ajInst').onclick = async () => {
    if (promptInstalar) { promptInstalar.prompt(); await promptInstalar.userChoice; promptInstalar = null; return; }
    $('#ajInstN').textContent = /iphone|ipad/i.test(navigator.userAgent) ? 'En iPhone: toca Compartir y luego «Agregar a inicio».' : 'Usa el menú del navegador: «Instalar app» o «Agregar a pantalla de inicio».';
  };
  let armado = false;
  $('#ajBorrar').onclick = e => {
    if (!armado) { armado = true; e.target.textContent = 'Toca otra vez para confirmar'; setTimeout(() => { armado = false; if (e.target.isConnected) e.target.textContent = 'Borrar mis datos'; }, 4000); return; }
    try { Object.keys(localStorage).filter(k => k.startsWith('portal:')).forEach(k => localStorage.removeItem(k)); } catch {}
    toast('Datos borrados'); setTimeout(() => location.reload(), 600);
  };
}
// --- Monedas (calculadora multi-moneda con análisis) ---
const nomMoneda = (() => { let dn = null; try { dn = new Intl.DisplayNames(['es'], { type: 'currency' }); } catch {} return c => { const u = c.toUpperCase(); try { const n = dn && dn.of(u); return n && n !== u ? n : u; } catch { return u; } }; })();
const calc = { monto: store.get('cMonto', '100'), base: store.get('cBase', 'usd'), destinos: store.get('cDest', ['cop', 'eur', 'mxn', 'gbp', 'brl']) };
const FX_DIAS = [30, 26, 22, 18, 14, 10, 7, 4, 1];
let fxm = null;
const fxRecorte = j => { const m = {}; MONEDAS.forEach(c => { if (j.usd && j.usd[c]) m[c] = j.usd[c]; }); return { fecha: j.date, m }; };
async function fxDia(tag) {
  for (const u of [`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${tag}/v1/currencies/usd.json`, `https://${tag}.currency-api.pages.dev/v1/currencies/usd.json`]) { try { return fxRecorte(await getJSON(u, 8000)); } catch {} }
  throw new Error('fx');
}
async function cargarFXM() {
  const hoy = hoy0();
  let ultimo = store.get('fx:latest', null);
  if (!ultimo || Date.now() - ultimo.t > 3 * 3600e3) { try { ultimo = { t: Date.now(), d: await fxDia('latest') }; store.set('fx:latest', ultimo); } catch {} }
  const hist = await Promise.all(FX_DIAS.map(async k => { const tag = ymd(addD(hoy, -k)), c = store.get('fx:' + tag, null); if (c) return c; try { const d = await fxDia(tag); store.set('fx:' + tag, d); return d; } catch { return null; } }));
  try { Object.keys(localStorage).filter(k => /^portal:fx:\d{4}-/.test(k) && k.slice(10) < ymd(addD(hoy, -40))).forEach(k => localStorage.removeItem(k)); } catch {}
  fxm = { ultimo: ultimo && ultimo.d, hist: hist.filter(Boolean) };
}
function tasaM(code, snap) { if (code === 'usd') return 1; if (code === 'cop' && trm) { const t = trmEn(snap.fecha); if (t) return t; } return snap.m[code]; }
async function pintarMonedas() {
  $('#masC').innerHTML = `<div class="fila"><input class="campo mono" id="cMonto" inputmode="decimal" style="width:150px;font-size:18px"><select class="campo" id="cBase" style="flex:1;min-width:180px"></select></div>
    <div class="chipsm" id="cChips"></div><div id="cTabla"><span class="skel" style="height:160px;margin-top:14px"></span></div><div class="analisis" id="cAnalisis"></div><div class="leyenda-c" id="cLeyenda" style="margin-top:8px"></div>`;
  const ctrl = () => {
    $('#cBase').innerHTML = MONEDAS.map(c => `<option value="${c}"${c === calc.base ? ' selected' : ''}>${c.toUpperCase()} · ${esc(nomMoneda(c))}</option>`).join('');
    $('#cMonto').value = calc.monto;
    const libres = MONEDAS.filter(c => c !== calc.base && !calc.destinos.includes(c));
    $('#cChips').innerHTML = calc.destinos.filter(c => c !== calc.base).map(c => `<span class="chm">${c.toUpperCase()}<button type="button" data-q="${c}" aria-label="Quitar">×</button></span>`).join('') +
      `<select class="campo" id="cAdd" style="font-size:12px;padding:6px 8px;border-radius:99px"><option value="">+ Añadir moneda</option>${libres.map(c => `<option value="${c}">${c.toUpperCase()} · ${esc(nomMoneda(c))}</option>`).join('')}</select>`;
    $('#cAdd').onchange = e => { if (e.target.value) { calc.destinos.push(e.target.value); store.set('cDest', calc.destinos); ctrl(); render(); } };
  };
  $('#cChips').onclick = e => { const b = e.target.closest('button[data-q]'); if (!b) return; calc.destinos = calc.destinos.filter(c => c !== b.dataset.q); store.set('cDest', calc.destinos); ctrl(); render(); };
  $('#cMonto').oninput = e => { calc.monto = e.target.value; store.set('cMonto', calc.monto); render(); };
  $('#cBase').onchange = e => { calc.base = e.target.value; store.set('cBase', calc.base); ctrl(); render(); };
  const render = () => {
    if (!$('#cTabla')) return;
    if (!fxm || !fxm.ultimo) { $('#cTabla').innerHTML = fxm ? '<p class="err" style="margin-top:14px">No se pudieron cargar las tasas.</p>' : '<span class="skel" style="height:160px;margin-top:14px"></span>'; return; }
    const B = calc.base, monto = parseMonto(calc.monto), U = fxm.ultimo;
    const cross = (snap, c) => { const tb = tasaM(B, snap), tc = tasaM(c, snap); return tb && tc ? tc / tb : NaN; };
    const hist = fxm.hist.slice().sort((a, b) => a.fecha < b.fecha ? -1 : 1);
    const haceK = k => { const f = ymd(addD(hoy0(), -k)); return hist.filter(s => s.fecha <= f).pop() || hist[0]; };
    const filas = calc.destinos.filter(c => c !== B).map(c => { const now = cross(U, c), h7 = haceK(7), h30 = haceK(30);
      return { c, now, eq: monto * now, v7: h7 ? (now / cross(h7, c) - 1) * 100 : NaN, v30: h30 ? (now / cross(h30, c) - 1) * 100 : NaN }; });
    const pv = v => isFinite(v) ? `<span class="${v > 0.005 ? 'pos' : v < -0.005 ? 'neg' : ''}">${v > 0 ? '+' : v < 0 ? '−' : ''}${nf(Math.abs(v))} %</span>` : '<span class="faint">—</span>';
    $('#cTabla').innerHTML = filas.length ? `<table class="tabla"><thead><tr><th>Moneda</th><th>Equivale</th><th>7 días</th><th>30 días</th></tr></thead><tbody>${filas.map(f =>
      `<tr><td><b>${f.c.toUpperCase()}</b><small>${esc(nomMoneda(f.c))}</small></td><td>${nfAuto(f.eq)}</td><td>${pv(f.v7)}</td><td>${pv(f.v30)}</td></tr>`).join('')}</tbody></table>` : '<p class="err" style="margin-top:14px">Añade al menos una moneda.</p>';
    const ok = filas.filter(f => isFinite(f.v30)); let txt = '';
    if (ok.length === 1) txt = `En 30 días, 1 ${B.toUpperCase()} pasó de <b>${nfAuto(ok[0].now / (1 + ok[0].v30 / 100))}</b> a <b>${nfAuto(ok[0].now)} ${ok[0].c.toUpperCase()}</b> (${pv(ok[0].v30)}).`;
    else if (ok.length > 1) { const s = ok.slice().sort((a, b) => b.v30 - a.v30), mx = s[0], mn = s[s.length - 1];
      txt = mn.v30 > 0 ? `En 30 días, el <b>${B.toUpperCase()}</b> se fortaleció frente a todas; más frente al <b>${mx.c.toUpperCase()}</b> (${pv(mx.v30)}).`
        : mx.v30 < 0 ? `En 30 días, el <b>${B.toUpperCase()}</b> se debilitó frente a todas; más frente al <b>${mn.c.toUpperCase()}</b> (${pv(mn.v30)}).`
        : `En 30 días, el <b>${B.toUpperCase()}</b> ganó más frente al <b>${mx.c.toUpperCase()}</b> (${pv(mx.v30)}) y perdió más frente al <b>${mn.c.toUpperCase()}</b> (${pv(mn.v30)}).`; }
    $('#cAnalisis').innerHTML = txt;
    $('#cLeyenda').textContent = `Positivo: el ${B.toUpperCase()} compra más de esa moneda. Tasas de mercado de cierre diario (${U.fecha}); COP con la TRM oficial.`;
  };
  ctrl(); render();
  if (!fxm) { await cargarFXM(); render(); }
}

/* =========================================================
   BIENVENIDA (primera vez) Y ARRANQUE
   ========================================================= */
function bienvenida() {
  store.set('bienv', 1);
  {
    // si ya dio permiso, refresca su ubicación sin preguntar
    if (ciudad && ciudad.geo && navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then(p => { if (p.state === 'granted') pedirUbicacion(); }).catch(() => {});
    return;
  }
  const b = $('#bienv'); b.hidden = false;
  const cerrar = () => { store.set('bienv', 1); b.hidden = true; };
  $('#bUbic').onclick = () => { $('#bUbic').textContent = 'Buscando tu ubicación…'; pedirUbicacion(() => cerrar()); };
  $('#bCiudad').onclick = () => { cerrar(); abrirCiudad(); };
  $('#bLuego').onclick = cerrar;
}

pintarCats(); pintarMazo(); pintarDato(true);
tic(); setInterval(tic, 1000);
bienvenida();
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
  const eq = k => ({ n: k.team.shortDisplayName || k.team.displayName, full: k.team.displayName, ab: k.team.abbreviation, logo: k.team.logo || '', g: k.score === undefined || k.score === '' ? null : k.score, win: !!k.winner,
    pe: k.shootoutScore === undefined || k.shootoutScore === null || k.shootoutScore === '' ? null : +k.shootoutScore });
  (c.competitors || []).forEach(k => { if (k.homeAway === 'home') loc = eq(k); else vis = eq(k); });
  if (!loc || !vis) return null;
  const ty = (e.status || {}).type || {};
  // def: cómo se definió el partido (pen = penales, aet = tiempo extra), según el estado de ESPN
  const def = /PEN|SHOOTOUT/i.test(ty.name || '') ? 'pen' : /AET|EXTRA/i.test(ty.name || '') ? 'aet' : '';
  return { id: e.id, f: e.date, st: ty.state || 'pre', det: ty.shortDetail || ty.detail || '', min: (e.status || {}).displayClock || '', loc, vis, sede: (c.venue || {}).fullName || '', nota: ((c.notes || [])[0] || {}).headline || '', def };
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
    if (sel) { if (!/colombia/i.test(p.loc.full + p.vis.full)) continue; for (const k of ['loc', 'vis']) p[k] = { ...p[k], n: pais(p[k].n), full: pais(p[k].full) }; (out.seleccion = out.seleccion || []).push({ ...p, comp: sel }); continue; }
    const id = POR_ESPN[lid] || ligaFija; if (!id) continue;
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
  try { n += vivosOtros(); } catch {}   // tenis, NBA, Fórmula 1 y Grandes Ligas también prenden el punto
  b.classList.toggle('vivo', n > 0);
  b.setAttribute('aria-label', n ? `Deportes, ${n} en vivo` : 'Deportes');
  try { pintarDeps(); } catch {}
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  try {   // al volver a la app: si había vivo o los datos ya están viejos, se piden de nuevo una sola vez
    const habia = !!document.querySelector('.menu button.vivo'), edad = depCapas.dia ? Date.now() - depCapas.dia.t : 1e9;
    revisarVivos(); puntoVivo(); if (edad > 2 * 60e3 && (habia || edad > 10 * 60e3)) cargarDeportes(true);
  } catch {}
});
let depCargando = null;
async function cargarDeportes(forzar) {
  try { cargarOtros(forzar); } catch {}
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
    try { store.set('depCapas2', depCapas); } catch { depCapas.mes = {}; try { store.set('depCapas2', depCapas); } catch {} }
    armaDep();
    if (!Object.keys(depDatos.ligas).length) { $('#dPartidos').innerHTML = '<p class="err">No se pudieron cargar los partidos. Revisa tu conexión.</p>'; return; }
    pintarDeportes(); try { pintarMiEq(); } catch {}
    try { feedPortada.refrescarDep(); } catch {}   // v126: el bloque de fútbol del inicio también se actualiza
  })().finally(() => { depCargando = null; });
  return depCargando;
}
function guardarCacheDep() {}
// v126: cada minuto y al volver a la app se aplica otra vez la regla con la hora de ahora, aunque no lleguen datos
// nuevos (sin señal o ESPN sin responder). Solo se repinta si cambió lo que está en vivo.
function firmaVivos() {
  const f = [];
  try { if (depDatos) for (const l in depDatos.ligas) for (const p of depDatos.ligas[l]) if (p.st === 'in') f.push(p.id); } catch {}
  try { for (const k of ['tenis', 'nba', 'nfl', 'nhl', 'mlb']) for (const p of otros[k] || []) if (p.st === 'in') f.push(k + p.id); if (otros.f1 && otros.f1.ses) otros.f1.ses.forEach((x, i) => { if (x.st === 'in') f.push('f1' + i); }); for (const e of otros.ufc || []) for (const x of e.peleas || []) if (x.st === 'in') f.push('ufc' + x.id); } catch {}
  return f.sort().join(',');
}
function revisarVivos() {
  const antes = firmaVivos();
  try { saneaOtros(); } catch {}
  try { if (depDatos) armaDep(); } catch {}
  if (firmaVivos() === antes) return;
  try { if (depDatos && Object.keys(depDatos.ligas).length) pintarDeportes(); } catch {}
  try { if (depDep !== 'futbol') pintarOtro(); } catch {}
  try { puntoVivo(); feedPortada.refrescarDep(); } catch {}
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
  return `<div class="pt${p.st === 'in' ? ' en-vivo' : ''}${d.pen && p.st !== 'pre' ? ' def-pen' : ''}"><div class="pt-est">${estado}</div><div class="pt-eqs">${eq(p.loc, p.vis, 'loc')}${eq(p.vis, p.loc, 'vis')}</div>
    ${defin ? `<div class="pt-def"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v3a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 12v4M8 20h8M9.5 16h5l.5 4h-6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg><span>${defin}</span></div>` : ''}
    ${pie ? `<div class="pt-nota">${esc(pie)}</div>` : ''}</div>`;
}
function grupoPorDia(lista, conLiga) {
  let html = '', dia = '';
  lista.forEach(({ p, l }) => { const k = etiquetaDia(p.f); if (k !== dia) { dia = k; html += `<div class="pt-dia">${k}</div>`; } html += filaPartido(p, conLiga ? l : null); });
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
  if (depDep !== 'futbol') { try { aplicarDep(); pintarOtro(); } catch {} return; }
  pintarLigas(); try { pintarMiEq(); pintarResumen(); } catch {}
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
    box.innerHTML = `<p class="vacio">No hay partidos en vivo en este momento.</p>` + (prox.length ? `<div class="pt-dia">Lo próximo</div>${prox.map(x => filaPartido(x.p, x.l)).join('')}` : '');
    return;
  }
  if (liga.id === 'hoy') {
    // Todas: primero Colombia, luego Sudamérica y Europa
    const filtra = (todos, lejos) => depVista === 'res'   // la Selección juega poco: se muestra lo de más días atrás y adelante
      ? todos.filter(x => x.p.st === 'in' || (x.p.st === 'post' && ahora - new Date(x.p.f) < (lejos ? 10 : 4) * 864e5)).sort((a, b) => (a.p.st === 'in' ? 0 : 1) - (b.p.st === 'in' ? 0 : 1) || new Date(b.p.f) - new Date(a.p.f)).slice(0, 10)
      : todos.filter(x => x.p.st === 'pre' && new Date(x.p.f) - ahora < (lejos ? 45 : 8) * 864e5 && new Date(x.p.f) > ahora - 3 * 3600e3).sort((a, b) => a.p.f.localeCompare(b.p.f)).slice(0, 10);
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
    lista = ps.filter(x => x.p.st === 'pre').slice(0, 24);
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

// Noticias deportivas en tarjetas (mismo gesto que el inicio)
const FEEDS_NAC = new Set(['ascol', 'heraldodep', 'vanguardiadep', 'pubdep', 'eltiempodep', 'eltdepfut', 'semanadep', 'eltiempo', 'semana', 'espectador', 'caracoltv', 'rcn', 'caracolradio', 'colombiano', 'heraldo', 'elpaiscali', 'infobaecol']);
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
    try { store.set('cicRes2', cicRes); } catch {}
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
  try { cargarCicRes(); } catch {}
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
    try { store.set('depOtros1', otros); } catch {}
    puntoVivo(); pintarDeps(); if (depDep !== 'futbol') pintarOtro(); try { feedPortada.refrescarDep(); } catch {}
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
    return res.length ? `<div class="lg-h">${esc(titulo)}</div>${res.map(p => filaPartido(p)).join('')}` : '';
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
  const ns = $('#dNotSeg'); ns.hidden = !fut; let hay = 0; if (!fut) try { hay = itemsCat('deporte').filter(x => RE_DEP[depDep].test(x.title + ' ' + x.summary)).length; } catch {}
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
  try { const b = $('#dDep'), t = b.previousElementSibling; if (cambio && b.classList.contains('fijo')) scroller.scrollTo({ top: scroller.scrollTop + t.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top + 8, behavior: 'smooth' }); } catch {}
}
// La barra de deportes queda fija arriba; se marca 'fijo' cuando el título ya salió de la vista
try {
  const b = $('#dDep'), t = b.previousElementSibling;
  new IntersectionObserver(([e]) => b.classList.toggle('fijo', !e.isIntersecting && e.boundingClientRect.top < e.rootBounds.top), { root: scroller, threshold: 0 }).observe(t);
} catch {}
$('#dDep').addEventListener('click', e => { const b = e.target.closest('button[data-d]'); if (b && b.dataset.d !== depDep) { irDeporte(b.dataset.d); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } });
$('#dOtroV').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b || b.dataset.v === otroVista) return; otroVista = b.dataset.v; metrica('dep_vista:' + depDep + ':' + otroVista); pintarOtro(); if (depDep === 'ciclismo' && otroVista === 'res') cargarCicRes(); });
$('#dOtro').addEventListener('click', e => {
  const b = e.target.closest('[data-mf]'); if (!b || b.dataset.mf === masF) return;
  masF = b.dataset.mf; pintarOtro();
  try { const c = $(`#dMasF button[data-mf="${masF}"]`); if (c) c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch {}
  if (b.classList.contains('mas-ver')) try { const r = $('#dOtro').getBoundingClientRect(), top = scroller.getBoundingClientRect().top; if (r.top < top) scroller.scrollTo({ top: scroller.scrollTop + r.top - top - 70, behavior: 'smooth' }); } catch {}
});
aplicarDep(); if (depDep !== 'futbol') pintarOtro();

/* =========================================================
   v8 · TANDA 2: compartir, lo más contado, mi equipo, resumen del día,
   indicadores de Colombia
   ========================================================= */
// ---------- compartir: menú del teléfono (Instagram, WhatsApp, Telegram, Facebook…) y, si no existe, un menú propio ----------
async function compartirTodo({ titulo = '', texto = '', url = '', archivo = null, origen = 'general' }) {
  metrica('compartir:' + origen);
  const datosC = { title: titulo || 'Hoy.', text: texto, ...(url ? { url } : {}) };
  if (archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) { try { await navigator.share({ files: [archivo], text: texto }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  if (!archivo && navigator.share) { try { await navigator.share(datosC); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const todo = [texto, url].filter(Boolean).join('\n'), q = encodeURIComponent(todo), u = encodeURIComponent(url || location.origin);
  const ops = [['WhatsApp', 'https://wa.me/?text=' + q], ['Telegram', `https://t.me/share/url?url=${u}&text=${encodeURIComponent(texto)}`], ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + u],
    ['X', `https://x.com/intent/post?text=${encodeURIComponent(texto)}&url=${u}`], ['Correo', `mailto:?subject=${encodeURIComponent(titulo || 'Te comparto esto')}&body=${q}`]];
  abrirHoja('Compartir', c => {
    c.innerHTML = `<div class="comp">${archivo ? `<button class="comp-b" data-desc>Descargar imagen<small>para subirla a Instagram u otra red</small></button>` : ''}
      ${ops.map(([n, h]) => `<a class="comp-b" href="${esc(h)}" target="_blank" rel="noopener">${n}</a>`).join('')}<button class="comp-b" data-cop>Copiar ${url ? 'enlace' : 'texto'}</button></div>`;
    c.onclick = e => {
      if (e.target.closest('[data-cop]')) copiar(url || todo);
      if (e.target.closest('[data-desc]')) { const a = document.createElement('a'); a.href = URL.createObjectURL(archivo); a.download = archivo.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Imagen descargada'); }
    };
  });
}
// Imagen vertical (formato historia) con el titular, para Instagram, WhatsApp Estados, etc.
async function imagenHistoria({ etiqueta, titulo, pie, sub }) {
  const w = 1080, h = 1920, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#0b1424'); f.addColorStop(.55, '#11243a'); f.addColorStop(1, '#2a1630'); g.fillStyle = f; g.fillRect(0, 0, w, h);
  const luz = (x, y, r, col) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };
  luz(w * .15, h * .12, w * .8, 'rgba(52,224,180,.35)'); luz(w * .9, h * .85, w * .9, 'rgba(255,71,87,.28)');
  const pad = 96; g.textAlign = 'left';
  let fs = 82; const lin = () => { g.font = `600 ${fs}px Georgia, 'Times New Roman', serif`; const o = []; let cur = ''; for (const p of titulo.split(' ')) { const t = cur ? cur + ' ' + p : p; if (g.measureText(t).width > w - pad * 2 && cur) { o.push(cur); cur = p; } else cur = t; } if (cur) o.push(cur); return o; };
  let L = lin(); while (L.length * fs * 1.22 > 900 && fs > 48) { fs -= 4; L = lin(); }
  const bloque = 60 + L.length * fs * 1.22 + 150, y0 = Math.max(260, (h - bloque) / 2 - 80);   // el bloque de texto va centrado
  g.fillStyle = '#34e0b4'; g.font = '700 38px system-ui, sans-serif'; g.fillText(etiqueta.toUpperCase(), pad, y0);
  g.fillStyle = '#fff'; g.font = `600 ${fs}px Georgia, 'Times New Roman', serif`; L.forEach((t, i) => g.fillText(t, pad, y0 + 60 + i * fs * 1.22 + fs * .85));
  g.fillStyle = '#34e0b4'; g.fillRect(pad, y0 + 60 + L.length * fs * 1.22 + 40, 90, 6);
  const yb = y0 + 60 + L.length * fs * 1.22 + 110; g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '500 40px system-ui, sans-serif'; g.fillText(pie, pad, yb);
  if (sub) { g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '400 34px system-ui, sans-serif'; g.fillText(sub, pad, yb + 56); }
  g.fillStyle = '#fff'; g.font = '600 64px Georgia, serif'; g.fillText('Hoy', pad, h - 170); g.fillStyle = '#34e0b4'; g.fillText('.', pad + g.measureText('Hoy').width, h - 170);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '400 34px system-ui, sans-serif'; g.fillText(location.host + '  ·  lo importante del día', pad, h - 110);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  return new File([blob], 'hoy-historia.jpg', { type: 'image/jpeg' });
}
// ---------- compartir por WhatsApp (botón directo) ----------
const IC_WA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.8.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>';
function porWhatsApp(texto) { metrica('compartir_wa'); window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener'); }

// ---------- lo que todos están contando ----------
const STOP = new Set('para como pero porque cuando donde desde hasta entre sobre tras ante contra este esta estos estas ese esa esos esas aquel otro otra otros otras todo toda todos todas cada mismo misma solo tambien ademas aunque segun mientras luego antes despues ahora hace tiene tienen tuvo habia haber sera seria puede pueden dijo dice dicen tras durante sera fueron estan esta estar sido siendo cual cuales quien quienes cuanto mucho mucha muchos muchas poco pocos menos mayor nueva nuevo nuevas nuevos primer primera ultimo ultima años anos dias horas semana millones parte caso casos video fotos asi esto eso alli aqui este'.split(' '));
// Palabras de relleno en titulares (raíces de 6 letras): no sirven para saber si dos notas hablan de lo mismo.
const raiz6 = w => w.length > 6 ? w.slice(0, 6) : w;
const GEN = new Set('fecha hora horas partid result video videos canal vivo minuto ultima ultimo nuevo nueva nuevos polemi asegur afirma afirmo segun tras cuando donde porque sobre entre ademas colomb mundo pais dias anos millon quien quienes moment conozca revela revelo habla hablo dijo esto estos estas otra otro despue antes mientr durant contra hasta desde tiene tienen sera seran puede pueden hacer hecho caso casos parte gente'.split(' ').map(raiz6));
const fichas = t => new Set(sinTilde(t || '').replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w)).map(raiz6).filter(w => !GEN.has(w)));
const MEDIOS_COL = new Set(['vanguardia', 'pubnoti', 'minutotreinta', 'occidente', 'radional', 'colombneg', 'ascol', 'heraldodep', 'vanguardiadep', 'pubdep', 'eltiempo', 'semana', 'espectador', 'caracoltv', 'rcn', 'caracolradio', 'colombiano', 'heraldo', 'elpaiscali', 'infobaecol', 'silla', 'orillas', 'larepublica', 'portafolio', 'valora', 'semanaeco', 'eltiempodep', 'eltdepfut', 'semanadep', 'tiempotec', 'tecnosfera', 'eltiemposalud', 'eltentret', 'eltcine', 'semgente']);
let grupos = [], grupoDe = new Map();
function agrupar() {
  grupos = []; grupoDe = new Map();
  const lim = Date.now() - 30 * 3600e3;
  const notas = todasNotas.filter(x => x.title && x.date && x.date > lim && x.cat !== 'social').sort((a, b) => b.date - a.date);
  for (const x of notas) {
    // Se compara el titular y, como apoyo, el arranque del resumen (nombres, lugares, cifras).
    const ft = fichas(x.title); if (ft.size < 2) continue;
    const fa = new Set([...ft, ...fichas((x.summary || '').slice(0, 180))]);
    let mejor = null, mj = 0;
    for (const g of grupos) {
      let st = 0, so = 0; ft.forEach(w => { if (g.ft.has(w)) st++; }); fa.forEach(w => { if (g.fa.has(w)) so++; });
      const j1 = st / Math.min(ft.size, g.ft.size), j2 = so / Math.min(fa.size, g.fa.size);
      const p = st >= 2 && j1 >= 0.4 ? j1 : st >= 1 && so >= 5 && j2 >= 0.35 ? j2 * 0.9 : 0;
      if (p > mj) { mj = p; mejor = g; }
    }
    if (mejor) { mejor.items.push(x); mejor.src.add(x.src); grupoDe.set(x.link, mejor); }
    else { const g = { ft, fa, items: [x], src: new Set([x.src]) }; grupos.push(g); grupoDe.set(x.link, g); }
  }
}
const esCol = g => { const c = g.items.filter(x => MEDIOS_COL.has(x.feed)).length; return c >= 2 && c * 2 >= g.items.length; };
function masContado() {
  // Hasta 5 historias contadas por 2 o más medios; las colombianas suben un puesto de ventaja.
  const p = g => g.src.size + (esCol(g) ? 1.5 : 0);
  return grupos.filter(g => g.src.size >= 2).sort((a, b) => p(b) - p(a) || b.items.length - a.items.length || b.items[0].date - a.items[0].date).slice(0, 5);
}
function pintarMasContado() {
  const el = $('#nMas'); if (!el) return;
  const top = masContado();
  if (!top.length) { el.hidden = true; return; }
  el.hidden = false;
  const ab = el.classList.contains('abierto'), fotos = top.map(g => (g.items.find(y => y.image) || {}).image).filter(Boolean).slice(0, 4);
  el.classList.toggle('abierto', ab);
  el.innerHTML = `<button class="mc-cab" aria-expanded="${ab}"><span class="mc-fotos">${fotos.map(u => `<i style="background-image:${cssUrl(u)}"></i>`).join('')}</span>
      <span class="mc-ct"><b>Lo que todos están contando</b><small>${plural(top.length, 'historia')} en varios medios · últimas 30 horas</small></span><span class="mc-fl" aria-hidden="true">›</span></button>
    <div class="mc-lista">${top.map((g, i) => { const x = g.items.find(y => y.image) || g.items[0];
      return `<button class="mc" data-i="${i}"><span class="mc-n">${i + 1}</span><span class="mc-t"><b>${esc(x.title)}</b><small>En ${g.src.size} medios · ${esc([...g.src].slice(0, 3).join(', '))}${g.src.size > 3 ? '…' : ''}</small></span>${x.image ? `<img src="${esc(x.image)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</button>`; }).join('')}
      <button class="mc-cerrar">Contraer <span aria-hidden="true">⌃</span></button></div>`;
  masVigila(el);
  el.onclick = e => {
    if (e.target.closest('.mc-cerrar')) { masCerrar(el); metrica('mas_contado_cierra'); return; }
    if (e.target.closest('.mc-cab')) { const v = !el.classList.contains('abierto'); if (v) { el.classList.add('abierto'); el._visto = 1; } else masCerrar(el); e.target.closest('.mc-cab').setAttribute('aria-expanded', v); metrica(v ? 'mas_contado_abre' : 'mas_contado_cierra'); return; }
    const b = e.target.closest('.mc'); if (!b) return; const g = top[+b.dataset.i], l = [...new Map(g.items.map(y => [y.src, y])).values()]; metrica('mas_contado'); abrirLector(l[0], l, 0);
  };
}

// Al cerrarse, si el bloque quedó arriba de lo que estás viendo, la página no salta: se compensa lo que se encogió.
function masCerrar(el) {
  if (!el.classList.contains('abierto')) return;
  const sr = scroller.getBoundingClientRect(), r0 = el.getBoundingClientRect(), arriba = r0.bottom < sr.top + 40, h0 = el.offsetHeight;
  scroller.style.overflowAnchor = 'none';
  el.classList.remove('abierto'); const cab = el.querySelector('.mc-cab'); if (cab) cab.setAttribute('aria-expanded', false);
  if (arriba) scroller.scrollTop -= h0 - el.offsetHeight;
  else if (r0.top < sr.top) scroller.scrollTop += el.getBoundingClientRect().top - sr.top - 8;
  setTimeout(() => { scroller.style.overflowAnchor = ''; }, 250);
}
function masVigila(el) {
  if (el._io) return;
  el._io = new IntersectionObserver(es => { for (const x of es) { if (x.isIntersecting) { if (el.classList.contains('abierto')) el._visto = 1; } else if (el._visto && el.classList.contains('abierto')) { el._visto = 0; masCerrar(el); } } }, { root: scroller });
  el._io.observe(el);
}
document.addEventListener('tab', () => { const el = $('#nMas'); if (el) { el.classList.remove('abierto'); const c = el.querySelector('.mc-cab'); if (c) c.setAttribute('aria-expanded', false); } });
store.del('masAbierto');

// ---------- menú inferior: cada tanto brilla uno de los botones no activos, al azar ----------
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let ultimo = null;
  const brillar = () => {
    setTimeout(brillar, 6000 + Math.random() * 5000);
    if (document.hidden || quieto.matches) return;
    const L = $$('#menu button').filter(b => !b.classList.contains('on') && b !== ultimo);
    const b = L[Math.floor(Math.random() * L.length)]; if (!b) return;
    ultimo = b; b.classList.toggle('brilla', false); void b.offsetWidth; b.classList.add('brilla');
    setTimeout(() => b.classList.toggle('brilla', false), 2200);
  };
  setTimeout(brillar, 4000);
})();

// ---------- mi equipo ----------
let miEq = store.get('miEq', null);
function partidosEquipo(n) {
  if (!depDatos) return [];
  const vistos = new Set(), out = [];
  for (const l of Object.keys(depDatos.ligas)) for (const p of depDatos.ligas[l] || []) {
    if ((p.loc.full === n || p.vis.full === n) && !vistos.has(p.id)) { vistos.add(p.id); out.push({ p, l }); }
  }
  return out.sort((a, b) => a.p.f.localeCompare(b.p.f));
}
function equiposDisponibles() {
  if (!depDatos) return [];
  const m = new Map();
  for (const l of COMPS) for (const p of (depDatos.ligas[l.id] || [])) for (const t of [p.loc, p.vis]) if (!m.has(t.full)) m.set(t.full, { n: t.full, c: t.n, logo: t.logo, g: l.g, liga: l.n });
  const ord = { Colombia: 0, 'Sudamérica': 1, Europa: 2 };
  return [...m.values()].sort((a, b) => ord[a.g] - ord[b.g] || a.n.localeCompare(b.n, 'es'));
}
const infoEquipo = () => {
  if (!miEq) return null;
  const ps = partidosEquipo(miEq.n), ahora = Date.now();
  const vivo = ps.find(x => x.p.st === 'in'), prox = ps.find(x => x.p.st === 'pre' && new Date(x.p.f) > ahora - 3 * 3600e3), ult = ps.filter(x => x.p.st === 'post').pop();
  return { vivo, prox, ult };
};
const rivalDe = p => p.loc.full === miEq.n ? p.vis : p.loc;
const local = p => p.loc.full === miEq.n;
function textoProx(x) { const p = x.p, r = rivalDe(p); return `${local(p) ? 'vs.' : 'en casa de'} ${r.n} · ${etiquetaDia(p.f).toLowerCase()} ${horaCorta(p.f)}`; }
// Datos de un equipo cualquiera (por su nombre completo)
function datosEquipo(n) {
  const ps = partidosEquipo(n), ahora = Date.now(), loc = p => p.loc.full === n;
  const vivo = ps.find(x => x.p.st === 'in'), prox = ps.find(x => x.p.st === 'pre' && new Date(x.p.f) > ahora - 3 * 3600e3);
  const jug = ps.filter(x => x.p.st === 'post' && x.p.loc.g != null);
  const forma = jug.slice(-5).map(x => { const m = loc(x.p) ? x.p.loc : x.p.vis, o = loc(x.p) ? x.p.vis : x.p.loc; return +m.g > +o.g ? 'G' : +m.g < +o.g ? 'P' : 'E'; });
  const cuenta = ps.reduce((m, x) => m.set(x.l, (m.get(x.l) || 0) + 1), new Map());
  const liga = [...cuenta].filter(([l]) => COMPS.some(c => c.id === l && c.chip && l !== 'seleccion')).sort((a, b) => b[1] - a[1])[0];
  return { ps, vivo, prox, ult: jug[jug.length - 1], ultimos: jug.slice(-5).reverse(), forma, liga: liga ? liga[0] : (ps[0] || {}).l, loc };
}
function enCuanto(f) {
  const d = new Date(f) - Date.now(); if (d < 0) return 'ya empezó';
  const h = d / 36e5; if (h < 1) return `en ${Math.max(1, Math.round(d / 6e4))} min`; if (h < 24) return `en ${Math.round(h)} h`;
  const dias = diaN(new Date(f)) - diaN(hoy0()); return dias === 1 ? 'mañana' : `en ${dias} días`;
}
// Ficha visual de un equipo: posición, racha, próximo y último partido
function htmlEquipo(t, d, mio) {
  const riv = x => d.loc(x.p) ? x.p.vis : x.p.loc;
  const res = x => { const p = x.p, m = d.loc(p) ? p.loc : p.vis, o = riv(x), r = +m.g > +o.g ? 'G' : +m.g < +o.g ? 'P' : 'E';
    const pe = defPartido(p).pe, mp = pe && (d.loc(p) ? pe.l : pe.v), op = pe && (d.loc(p) ? pe.v : pe.l);
    return `<span class="me-r r${r}">${r}</span><span class="me-mar">${esc(m.g)}–${esc(o.g)}${pe ? ` <small class="me-pen${mp > op ? ' gano' : ''}">${mp > op ? 'ganó' : 'perdió'} ${mp}-${op} en penales</small>` : ''}</span><span class="me-rv">${o.logo ? `<img src="${esc(o.logo)}" alt="" loading="lazy">` : ''}${d.loc(p) ? 'vs.' : 'en'} ${esc(o.n)}</span>`; };
  return `<div class="me-top">${t.logo ? `<img src="${esc(t.logo)}" alt="">` : ''}<div class="me-id"><b>${esc(t.n)}</b><small class="me-pos" data-liga="${esc(d.liga || '')}">${esc(nomLiga(d.liga) || '')}</small></div>
      ${d.forma.length ? `<div class="me-forma" title="Últimos ${d.forma.length} partidos (el más reciente a la derecha)">${d.forma.map(r => `<i class="r${r}">${r}</i>`).join('')}</div>` : ''}</div>
    ${d.vivo ? `<div class="me-vivo"><span class="pv"></span><b>EN VIVO ${esc(d.vivo.p.min || '')}</b><span>${esc(d.vivo.p.loc.n)} ${esc(d.vivo.p.loc.g ?? '')} – ${esc(d.vivo.p.vis.g ?? '')} ${esc(d.vivo.p.vis.n)}</span></div>` : ''}
    <div class="me-cajas">
      <div class="me-caja"><span class="k">Próximo</span>${d.prox ? `<div class="me-rv grande">${riv(d.prox).logo ? `<img src="${esc(riv(d.prox).logo)}" alt="" loading="lazy">` : ''}<span>${d.loc(d.prox.p) ? 'vs.' : 'en casa de'} <b>${esc(riv(d.prox).n)}</b></span></div>
        <small>${esc(etiquetaDia(d.prox.p.f))} · ${esc(horaCorta(d.prox.p.f))}${/^(en \d+ (h|min)|en \d+ días)$/.test(enCuanto(d.prox.p.f)) && !/^ma/i.test(etiquetaDia(d.prox.p.f)) || /h|min/.test(enCuanto(d.prox.p.f)) ? ` · <b class="me-cd">${esc(enCuanto(d.prox.p.f))}</b>` : ''}</small><small>${esc(nomLiga(d.prox.l))}</small>` : '<small class="faint">Sin partidos programados por ahora</small>'}</div>
      <div class="me-caja"><span class="k">Último</span>${d.ult ? `<div class="me-ult">${res(d.ult)}</div><small>${esc(etiquetaDia(d.ult.p.f))} · ${esc(nomLiga(d.ult.l))}</small>` : '<small class="faint">Sin resultados recientes</small>'}</div>
    </div>`;
}
// Posición en la tabla (se completa cuando llega la tabla de su liga)
async function ponerPosicion(cont, t) {
  const el = cont.querySelector('.me-pos'); if (!el || !el.dataset.liga || LIGAS_DEP.find(l => l.id === el.dataset.liga)?.sinTabla) return;
  try {
    const tb = await cargarTabla(el.dataset.liga), nn = [t.n, t.c].map(x => sinTilde(x || ''));
    for (const g of tb.grupos) { const f = g.filas.find(r => nn.includes(sinTilde(r.n))); if (f) { el.innerHTML = `<b>${f.pos}.º</b> en ${esc(nomLiga(el.dataset.liga))}${tb.grupos.length > 1 ? ` · ${esc(g.n.replace(/ - /g, ' · '))}` : ''} · ${esc(f.pts)} pts`; return; } }
  } catch {}
}
function pintarMiEq() {
  const el = $('#dMiEq'); if (!el) return;
  if (!miEq) { el.innerHTML = `<div class="me-vacio"><div><b>Mi equipo</b><small>Elige tu club y ve siempre su próximo partido, su posición y cómo le ha ido.</small></div><button class="btn pri" id="meElegir">Elegir equipo</button></div>`; $('#meElegir').onclick = elegirEquipo; return; }
  const d = datosEquipo(miEq.n);
  if (d.liga && miEq.l !== d.liga) { miEq.l = d.liga; store.set('miEq', miEq); }
  el.innerHTML = htmlEquipo(miEq, d, true) + `<div class="me-acc">${d.prox ? `<button class="me-wa" id="meWa">${IC.compartir}Compartir el partido</button>` : ''}<button class="link-b" id="meCam">Cambiar equipo</button></div>`;
  ponerPosicion(el, miEq);
  $('#meCam').onclick = elegirEquipo;
  if ($('#meWa')) $('#meWa').onclick = () => compartirTodo({ titulo: miEq.n, texto: `⚽ ${miEq.n} juega ${textoProx(d.prox)} (${nomLiga(d.prox.l)}).`, url: location.origin + '/#deportes', origen: 'mi_equipo' });
}
// Buscador de equipos de Deportes
function fichaEquipo(t) {
  metrica('dep_buscar');
  abrirHoja(t.c || t.n, c => {
    const d = datosEquipo(t.n), riv = x => d.loc(x.p) ? x.p.vis : x.p.loc;
    c.innerHTML = `<div class="cardx mi-eq">${htmlEquipo(t, d)}</div>
      ${d.ultimos.length ? `<div class="sec-t">Últimos resultados</div>${d.ultimos.map(x => filaPartido(x.p, x.l)).join('')}` : ''}
      ${d.ps.filter(x => x.p.st === 'pre').length ? `<div class="sec-t">Próximos partidos</div>${d.ps.filter(x => x.p.st === 'pre').slice(0, 5).map(x => filaPartido(x.p, x.l)).join('')}` : ''}
      <div class="pie" style="margin-top:14px">${miEq && miEq.n === t.n ? '<span class="faint">Es tu equipo</span>' : '<button class="btn pri" id="feSeguir">Seguir como mi equipo</button>'}</div>
      <p class="leyenda-c">Muestra lo que la app tiene cargado: unas dos semanas de todas las ligas y el calendario completo de la liga que abras.</p>`;
    ponerPosicion(c, t);
    if ($('#feSeguir')) $('#feSeguir').onclick = () => { miEq = { n: t.n, c: t.c, logo: t.logo, l: d.liga }; store.set('miEq', miEq); metrica('mi_equipo'); pintarMiEq(); pintarResumen(); toast(`${t.c || t.n} es tu equipo`); history.back(); cargarDeportes(); };
  });
}
function iniciarBuscadorDep() {
  const i = $('#dBus'), out = $('#dBusR'); if (!i) return;
  const pinta = () => {
    const q = sinTilde(i.value.trim()); if (q.length < 2) { out.hidden = true; out.innerHTML = ''; return; }
    const r = equiposDisponibles().filter(t => sinTilde(t.n).includes(q) || sinTilde(t.c).includes(q)).slice(0, 8);
    out.hidden = false;
    out.innerHTML = r.length ? r.map(t => `<button data-n="${esc(t.n)}">${t.logo ? `<img src="${esc(t.logo)}" alt="" loading="lazy">` : '<i></i>'}<span>${esc(t.n)}</span><small>${esc(t.liga)}</small></button>`).join('') : '<p class="faint" style="padding:10px 12px">No encontré ese equipo en lo que hay cargado. Prueba con otro nombre o abre su liga.</p>';
  };
  i.oninput = pinta; i.onfocus = pinta;
  out.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const t = equiposDisponibles().find(x => x.n === b.dataset.n); i.value = ''; out.hidden = true; i.blur(); if (t) fichaEquipo(t); };
  document.addEventListener('click', e => { if (!e.target.closest('.dep-bus')) out.hidden = true; });
}
iniciarBuscadorDep();
function elegirEquipo() {
  abrirHoja('Mi equipo', c => {
    const lista = equiposDisponibles();
    c.innerHTML = `<input class="campo" id="meBus" placeholder="Busca tu equipo" autocomplete="off" style="width:100%"><div id="meLista" style="margin-top:8px"></div>`;
    const pinta = () => {
      const q = sinTilde($('#meBus').value.trim()); let g = '';
      $('#meLista').innerHTML = lista.filter(t => !q || sinTilde(t.n).includes(q) || sinTilde(t.c).includes(q)).slice(0, 80).map(t => {
        const h = t.g !== g ? `<div class="sec-t" style="margin:14px 0 4px">${t.g}</div>` : ''; g = t.g;
        return `${h}<button class="me-op" data-n="${esc(t.n)}">${t.logo ? `<img src="${esc(t.logo)}" alt="" loading="lazy">` : '<i></i>'}<span>${esc(t.n)}</span><small>${esc(t.liga)}</small></button>`; }).join('') || '<p class="err" style="padding:12px 4px">No encontré ese equipo en las ligas que sigue la app.</p>';
    };
    $('#meBus').oninput = pinta; pinta();
    $('#meLista').onclick = e => { const b = e.target.closest('.me-op'); if (!b) return; const t = lista.find(x => x.n === b.dataset.n); miEq = { n: t.n, c: t.c, logo: t.logo, l: datosEquipo(t.n).liga }; store.set('miEq', miEq); cargarDeportes(); metrica('mi_equipo'); pintarMiEq(); pintarResumen(); history.back(); };
  });
}

// ---------- resumen del día (Hoy) ----------
function trmHoy() {
  if (!trm) return null;
  const hoy = ymd(new Date()); let i = trm.findIndex(r => r.de <= hoy && r.a >= hoy); if (i < 0) i = trm.findIndex(r => r.de <= hoy); if (i < 0) i = 0;
  return { v: trm[i].v, p: trm[i + 1] ? (trm[i].v / trm[i + 1].v - 1) * 100 : 0 };
}
function pintarResumen() {
  const el = $('#hRes'); if (!el) return;
  const h = new Date().getHours(), saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  const filas = [];
  if (climaUlt && ciudad) filas.push(['clima', ICO[climaUlt.ic] || '', `<b>${climaUlt.t}°</b> en ${esc(ciudad.nombre)} · ${esc(climaUlt.desc.toLowerCase())}`, 'p-hoy']);
  const t = trmHoy(); if (t) filas.push(['dolar', '<span class="rs-i">$</span>', `Dólar a <b>$${nf(t.v)}</b> <span class="${t.p > 0.005 ? 'neg' : t.p < -0.005 ? 'pos' : 'muted'}">${t.p > 0 ? '▲' : t.p < 0 ? '▼' : '='} ${nf(Math.abs(t.p))} %</span>`, 'p-finanzas']);
  try { const f = proximosFestivos(hoy0(), 1)[0], d = diaN(f.d) - diaN(hoy0()); filas.push(['festivo', '<span class="rs-i">◆</span>', `${d === 0 ? 'Hoy es festivo' : `Festivo ${d === 1 ? 'mañana' : `en ${d} días`}`}: <b>${esc(f.n)}</b>`, 'p-hoy']); } catch {}
  if (miEq && depDatos) { const i = infoEquipo(); if (i && (i.vivo || i.prox)) filas.push(['equipo', miEq.logo ? `<img src="${esc(miEq.logo)}" alt="">` : '<span class="rs-i">⚽</span>', i.vivo ? `<b>${esc(miEq.c || miEq.n)}</b> está jugando ahora` : `<b>${esc(miEq.c || miEq.n)}</b> ${esc(textoProx(i.prox))}`, 'p-deportes']); }
  const top = grupos.length ? masContado()[0] : null;
  if (top) filas.push(['noticia', '<span class="rs-i">●</span>', `<b>${esc(top.items[0].title)}</b> <small>en ${top.src.size} medios</small>`, 'p-noticias']);
  el.innerHTML = `<div class="rs-sal">${saludo}</div>${filas.map(([k, ic, tx, dest]) => `<button class="rs-f" data-ir="${dest}" data-k="${k}">${ic}<span>${tx}</span></button>`).join('')}`;
  el.onclick = e => { const b = e.target.closest('.rs-f'); if (!b) return; if (b.dataset.k === 'noticia' && top) { const l = [...new Map(top.items.map(y => [y.src, y])).values()]; return abrirLector(l[0], l, 0); } irTab(b.dataset.ir); };
}

// ---------- indicadores de Colombia (Finanzas) ----------
const SMMLV = { 2026: [1750905, 249095] };
async function cargarIndicadores() {
  const el = $('#fInd'); if (!el) return;
  const y = new Date().getFullYear(), ys = SMMLV[y] ? y : Math.max(...Object.keys(SMMLV).map(Number)), yu = UVT[y] ? y : Math.max(...Object.keys(UVT).map(Number));
  let ser = [];
  try { ser = await datos('banrep:ind', 'https://suameca.banrep.gov.co/estadisticas-economicas-back/rest/estadisticaEconomicaRestService/consultaInformacionSerieXTipoDato?idSerie=15270,59&tipoDato=0&cantDatos=3', 360, j => j.map(s => ({ id: s.id, v: s.valor, f: s.fecha, d: (s.data || []).map(x => x[1]) }))); } catch {}
  const inf = ser.find(s => s.id === 15270), tpm = ser.find(s => s.id === 59);
  const mesDe = f => { if (!f) return ''; const [d, m, a] = f.split('/'); return `${MES_C[+m - 1]} ${a}`; };
  const flecha = s => { if (!s || s.d.length < 2) return ''; const a = s.d[s.d.length - 2], b = s.d[s.d.length - 1]; return b > a ? '<span class="neg">▲</span>' : b < a ? '<span class="pos">▼</span>' : ''; };
  el.innerHTML = `<div class="lbl"><span>Indicadores de Colombia</span></div><div class="ind">
    <div><small>Inflación anual</small><b>${inf ? nf(inf.v, 2) + ' %' : '—'} ${flecha(inf)}</b><span>${inf ? 'a ' + mesDe(inf.f) : 'sin datos'}</span></div>
    <div><small>Tasa del Banco de la República</small><b>${tpm ? nf(tpm.v, 2) + ' %' : '—'}</b><span>${tpm ? 'vigente' : 'sin datos'}</span></div>
    <div><small>Salario mínimo ${ys}</small><b>$${nf(SMMLV[ys][0], 0)}</b><span>+ $${nf(SMMLV[ys][1], 0)} de auxilio de transporte</span></div>
    <div><small>UVT ${yu}</small><b>$${nf(UVT[yu], 0)}</b><span>unidad de valor tributario</span></div></div>
    <div class="fuente-of" style="margin-top:10px">Fuentes: Banco de la República y DANE; salario mínimo por decreto y UVT de la DIAN.</div>`;
}

// ---------- salario y prestaciones (Más) ----------
let labModo = 'neto';
const lab = store.get('lab', { s: '2500000', dias: '180', diasA: '360' });
H.laboral = () => {
  const y = new Date().getFullYear(), ys = SMMLV[y] ? y : Math.max(...Object.keys(SMMLV).map(Number)), [smm, aux] = SMMLV[ys];
  $('#herr').innerHTML = `<div class="seg" id="lbSeg"><button data-m="neto" class="${labModo === 'neto' ? 'on' : ''}">Salario neto</button><button data-m="prima" class="${labModo === 'prima' ? 'on' : ''}">Prima</button><button data-m="ces" class="${labModo === 'ces' ? 'on' : ''}">Cesantías</button></div>
    <div class="fila"><label>Salario mensual<input class="campo mono" id="lbS" inputmode="decimal" value="${esc(lab.s)}" style="width:170px"></label>
      ${labModo === 'prima' ? `<label>Días trabajados en el semestre<input class="campo mono" id="lbD" inputmode="numeric" value="${esc(lab.dias)}" style="width:110px"></label>` : ''}
      ${labModo === 'ces' ? `<label>Días trabajados en el año<input class="campo mono" id="lbD" inputmode="numeric" value="${esc(lab.diasA)}" style="width:110px"></label>` : ''}</div>
    <div class="res" id="lbRes"></div>
    <div class="leyenda-c">${labModo === 'neto' ? `Descuentos de ley del empleado: 4 % salud y 4 % pensión, más el Fondo de Solidaridad Pensional desde 4 salarios mínimos. No incluye retención en la fuente ni otros descuentos de tu empresa.`
      : labModo === 'prima' ? 'La prima es un mes de salario por año, pagada en dos partes: hasta el 30 de junio y hasta el 20 de diciembre. Incluye el auxilio de transporte si lo recibes.'
      : 'Las cesantías se consignan al fondo antes del 14 de febrero; los intereses (12 % anual) te los paga la empresa antes del 31 de enero. Incluye el auxilio de transporte si lo recibes.'} Salario mínimo ${ys}: $${nf(smm, 0)}; auxilio de transporte: $${nf(aux, 0)} para quien gana hasta 2 mínimos.</div>`;
  $('#lbSeg').onclick = e => { const b = e.target.closest('button'); if (b) { labModo = b.dataset.m; H.laboral(); } };
  $$('#herr input').forEach(i => i.addEventListener('input', () => calcLaboral(smm, aux)));
  calcLaboral(smm, aux);
};
function calcLaboral(smm, aux) {
  lab.s = $('#lbS').value; if ($('#lbD')) lab[labModo === 'prima' ? 'dias' : 'diasA'] = $('#lbD').value; store.set('lab', lab);
  const s = parseMonto(lab.s), o = $('#lbRes'); if (!s) { o.innerHTML = '<div class="det" style="margin:0">Escribe el salario.</div>'; return; }
  const conAux = s <= 2 * smm, base = s + (conAux ? aux : 0), m = s / smm;
  if (labModo === 'neto') {
    const fsp = m < 4 ? 0 : m < 16 ? 0.01 : m < 17 ? 0.012 : m < 18 ? 0.014 : m < 19 ? 0.016 : m < 20 ? 0.018 : 0.02;
    const ibc = Math.min(s, 25 * smm), sal = ibc * 0.04, pen = ibc * 0.04, so = ibc * fsp, neto = s - sal - pen - so + (conAux ? aux : 0);
    o.innerHTML = `<div class="big">$${nf(neto, 0)}<small>te llegan al mes</small></div><div class="det">Salario $${nf(s, 0)}${conAux ? ` + auxilio de transporte <b>$${nf(aux, 0)}</b>` : ''} − salud <b>$${nf(sal, 0)}</b> − pensión <b>$${nf(pen, 0)}</b>${so ? ` − solidaridad pensional (${nf(fsp * 100, 1)} %) <b>$${nf(so, 0)}</b>` : ''}.</div>`;
  } else if (labModo === 'prima') {
    const d = Math.min(180, Math.max(0, parseInt(lab.dias) || 0)), p = base * d / 360;
    o.innerHTML = `<div class="big">$${nf(p, 0)}<small>de prima</small></div><div class="det">(${conAux ? 'salario + auxilio' : 'salario'} $${nf(base, 0)}) × ${d} días ÷ 360.</div>`;
  } else {
    const d = Math.min(360, Math.max(0, parseInt(lab.diasA) || 0)), c = base * d / 360, i = c * 0.12 * d / 360;
    o.innerHTML = `<div class="big">$${nf(c, 0)}<small>de cesantías</small></div><div class="det">Intereses sobre cesantías: <b>$${nf(i, 0)}</b>. Base ${conAux ? 'salario + auxilio' : 'salario'} $${nf(base, 0)}, ${d} días.</div>`;
  }
}
HERR_INFO.laboral = { t: 'Salario y prestaciones', d: 'Neto, prima y cesantías', c: '#4cc3ff', ic: '<rect x="3.5" y="7" width="17" height="12.5" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3.5 12.5h17"/>' };
// v97: las herramientas de dinero y trabajo viven en Finanzas
const DINERO_HERR = ['monedas', 'iva', 'gmf', 'prestamo', 'laboral'];
function htmlLanz(ids) { return ids.map(id => { const h = HERR_INFO[id];
  return `<button class="lt" data-h="${id}" style="--c:${h.c}"><span class="lt-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${h.ic}</svg></span><b>${h.t}</b><small>${h.d}</small></button>`; }).join(''); }
{ const el = $('#fHerr'); if (el) { el.innerHTML = htmlLanz(DINERO_HERR); el.onclick = e => { const b = e.target.closest('[data-h]'); if (b) abrirHerr(b.dataset.h); }; } }

/* =========================================================
   v10 · SOCIAL: lo más buscado, tendencias en X, lo más leído y redes
   ========================================================= */
let social = null;
const fmtTr = t => String(t || '').replace('+', '').replace(/(\d)000000$/, '$1 M').replace(/(\d)000$/, '$1 mil');
const fmtN = n => n == null ? '' : typeof n === 'number' ? (n >= 1e6 ? nf(n / 1e6, 1) + ' M' : n >= 1e3 ? Math.round(n / 1e3) + ' mil' : n) : String(n);
async function cargarSocial() {
  try { social = await datos('social', 'social.php', 20); } catch { social = social || null; }
  cargarSocial.hecho = true;
  pintarSocial(); pintarTendStrip();
}
function notasTrend(g) { return (g.n || []).map(n => ({ title: n.t, link: n.u, image: n.img || '', summary: '', date: null, src: n.src, feed: '', cat: '' })); }
function pintarTendStrip() {
  const el = $('#nTend'); if (!el) return;
  const G = social && social.google || [];
  if (!G.length) { el.hidden = true; pintarPorQue(); return; }
  el.hidden = false;
  // Cada chip lleva su puesto y una foto pequeña; si la búsqueda tiene tarjeta abajo, el chip la trae a la vista.
  const foto = g => g.img || ((g.n || []).find(y => y.img) || {}).img || '';
  const x0 = (el.querySelector('.tz-c') || {}).scrollLeft || 0;
  el.innerHTML = `<button class="tz-l" data-s="1"><i></i>Tendencias</button><div class="tz-c">${G.slice(0, 8).map((g, i) => { const f = foto(g);
    return `<button class="tzc${i < 3 ? ' top3' : ''}" data-g="${i}" style="--d:${i * 45}ms"><span class="tzc-av"${f ? ` style="background-image:${cssUrl(f)}"` : ''}><i>${i + 1}</i></span><span class="tzc-t"><b>${esc(cap(g.q))}</b>${g.tr ? `<small>${esc(fmtTr(g.tr))}+</small>` : ''}</span></button>`; }).join('')}</div>`;
  const tc = el.querySelector('.tz-c'); if (x0) tc.scrollLeft = x0;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; metrica('tend_strip');
    if (b.dataset.g == null) { irTab('p-social'); return; }
    const card = $(`#pqCar .pq[data-g="${b.dataset.g}"]`);
    if (card && !$('#nPorQue').hidden) { tendVer(card); return; }
    const g = G[+b.dataset.g], l = notasTrend(g); if (l.length) abrirLector(l[0], l, 0); };
  marcarDesliza(tc);
  pintarPorQue();
}
// Lleva el carrusel a la tarjeta de esa búsqueda (sin mover la página) y la hace destellar.
function tendVer(card) {
  const car = card.parentElement, x = car.scrollLeft + card.getBoundingClientRect().left - car.getBoundingClientRect().left - 18;
  car.scrollTo({ left: Math.max(0, x), behavior: 'smooth' });
  card.classList.remove('pq-ve'); void card.offsetWidth; card.classList.add('pq-ve');
  const r = card.getBoundingClientRect(), sr = scroller.getBoundingClientRect();
  if (r.bottom > sr.bottom - 10 || r.top < sr.top) scroller.scrollTo({ top: scroller.scrollTop + r.top - sr.top - sr.height / 2 + r.height / 2, behavior: 'smooth' });
}
// El chip de la tarjeta que se ve queda marcado; la fila de chips solo se mueve si ese chip quedó fuera de vista.
function tendMarca() {
  const car = $('#pqCar'), tc = $('#nTend .tz-c'); if (!car || !tc) return;
  const cl = car.getBoundingClientRect().left; let mejor = null, d = 1e9;
  car.querySelectorAll('.pq').forEach(c => { const x = Math.abs(c.getBoundingClientRect().left - cl - 18); if (x < d) { d = x; mejor = c; } });
  const g = mejor ? mejor.dataset.g : null;
  tc.querySelectorAll('.tzc').forEach(b => b.classList.toggle('on', b.dataset.g === g));
  const on = tc.querySelector('.tzc.on'); if (!on || !car._toco) return;
  const tr = tc.getBoundingClientRect(), br = on.getBoundingClientRect();
  if (br.left < tr.left + 6 || br.right > tr.right - 6) tc.scrollTo({ left: tc.scrollLeft + br.left - tr.left - 24, behavior: 'smooth' });
}
// ---------- por qué es tendencia: cada búsqueda con su foto y el titular que la explica ----------
const PROMO = /promo|bonus|bono|apuesta|betting|odds|cuotas|pron[oó]stico|prediction|how to watch|live stream|d[oó]nde ver|en vivo y gratis/i;
const palabras = t => new Set(sinTilde(t || '').replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w)));
function notaPropia(g) {
  // Busca la misma historia en los medios del portal (trae foto grande y resumen).
  // Debe nombrar lo buscado y además coincidir con los titulares de la tendencia, para no confundir temas.
  const pq = palabras(g.q), ref = new Set((g.n || []).flatMap(y => [...fichas(y.t)]));
  if (!pq.size || !ref.size || !todasNotas.length) return null;
  const lim = Date.now() - 48 * 3600e3, nec = Math.min(pq.size, 2);
  let mejor = null;
  for (const x of todasNotas) {
    if (!x.image || !x.title || !x.date || x.date < lim || x.cat === 'social') continue;
    const px = palabras(x.title); let c = 0; pq.forEach(w => { if (px.has(w) || [...px].some(y => y.startsWith(w))) c++; });
    if (c < nec) continue;
    let r = 0; fichas(x.title).forEach(w => { if (ref.has(w)) r++; });
    if (r >= 2 && (!mejor || x.date > mejor.date)) mejor = x;
  }
  return mejor;
}
function porQueItems() {
  const G = social && social.google || [], out = [];
  for (const g of G) {
    const n = (g.n || []).filter(y => y.t && !PROMO.test(y.t)), propia = notaPropia(g);
    const img = (propia && propia.image) || g.img || (n.find(y => y.img) || {}).img;
    const por = propia ? propia.title : n[0] && n[0].t;
    if (!img || !por) continue;   // siempre con foto y con la explicación
    out.push({ g, img, por, src: propia ? propia.src : n[0].src, propia });
    if (out.length >= 8) break;
  }
  return out;
}
const pqMala = new Set();
function pintarPorQue() {
  const el = $('#nPorQue'); if (!el) return;
  const L = porQueItems().filter(t => !pqMala.has(t.img));
  if (L.length < 3) { el.hidden = true; return; }
  el.hidden = false;
  const car = el.querySelector('.so-car'), x0 = car ? car.scrollLeft : 0;
  const G = social && social.google || [];
  el.innerHTML = `<div class="so-car pq-car" id="pqCar">${L.map((t, i) => { const gi = G.indexOf(t.g); return `<button class="pq" data-i="${i}" data-g="${gi}" style="background-image:${cssUrl(t.img)}">
      <span class="pq-n">${gi + 1}${t.g.tr ? ` · ${esc(fmtTr(t.g.tr))}+ búsquedas` : ''}</span>
      <span class="pq-t"><b>${esc(cap(t.g.q))}</b><small><i>Por qué:</i> ${esc(recorta(t.por, 120))}</small><em>${esc(t.src || '')}</em></span></button>`; }).join('')}</div>`;
  const nc = el.querySelector('.so-car'); if (x0) nc.scrollLeft = x0; marcarDesliza(nc);
  let rafT = 0; nc.addEventListener('scroll', () => { if (!rafT) rafT = requestAnimationFrame(() => { rafT = 0; tendMarca(); }); }, { passive: true });
  ['pointerdown', 'touchstart', 'wheel'].forEach(t => nc.addEventListener(t, () => { nc._toco = 1; }, { passive: true }));
  tendMarca();
  // Si una foto no carga (o llega diminuta), esa tarjeta sale del carrusel: nunca se muestra una tarjeta sin foto.
  L.forEach(t => { const im = new Image(), mala = () => { if (pqMala.has(t.img)) return; pqMala.add(t.img); pintarPorQue(); };
    im.onerror = mala; im.onload = () => { if (im.naturalWidth < 60) mala(); }; im.src = t.img; });
  el.onclick = e => { const b = e.target.closest('.pq'); if (!b) return; const t = L[+b.dataset.i]; metrica('por_que_tend');
    const l = notasTrend(t.g).filter(y => !PROMO.test(y.title)); if (t.propia) l.unshift(t.propia); if (l.length) abrirLector(l[0], l, 0); };
}
const PESADO = /muri[óo]|muert|fallec|asesin|homicid|c[aá]ncer|tragedia|accidente|violaci|abus[oa]|robo|herid|crimen|ataque|disparo|balacera|secuestr|suicid|captur|c[aá]rcel|guerra|cad[aá]ver|droga|sexual|v[ií]ctima|polic[ií]a|fiscal[ií]a|denunci|golpi|maltrat|enferm|hospital|urgencia|quir[óo]fano/i;
const RUIDO_V = /loter[ií]a|chontico|baloto|chance|dorado (ma[ñn]ana|tarde|noche)|cafeterito|paisita|culona|sinuano|super ?astro|astro ?luz|hor[oó]scopo|resultados? del sorteo|sorteo realizado/i;
function virales() {
  // v99: solo lo reciente (3 días; si hay muy poco, hasta 7) y alternando medios, para que uno solo no llene el carrusel.
  const v = new Set(), ahora = Date.now();
  const ok = itemsCat('social').filter(x => x.image && !PESADO.test(x.title + ' ' + x.summary) && !RUIDO_V.test(x.title) && !v.has(x.title) && v.add(x.title));
  let L = ok.filter(x => x.date && ahora - x.date < 3 * 864e5);
  if (L.length < 6) L = ok.filter(x => x.date && ahora - x.date < 7 * 864e5);
  const porSrc = new Map(); L.forEach(x => { const k = x.feed || x.src; if (!porSrc.has(k)) porSrc.set(k, []); porSrc.get(k).push(x); });
  const colas = [...porSrc.values()], out = [];
  while (out.length < 14 && colas.some(c => c.length)) colas.forEach(c => { if (c.length && out.length < 14) out.push(c.shift()); });
  return out;
}
function pintarSocial() {
  const el = $('#sCont'); if (!el) return;
  if (!social && !noti) { el.innerHTML = cargarSocial.hecho ? '<p class="err">No se pudo cargar lo que se mueve en redes. Se reintenta en unos minutos.</p>' : '<span class="skel" style="height:320px;border-radius:20px"></span>'; return; }
  const S = social || {}, G = S.google || [], X = (S.x || []).filter(x => x.t && x.t.length < 50), M = S.musica || [], Y = S.yt || [], V = virales();
  $('#sAct').textContent = 'Para despejarse un rato';
  const sec = (t, s) => `<div class="so-h"><h3>${t}</h3>${s ? `<span>${s}</span>` : ''}</div>`;
  el.innerHTML = `
    ${V.length ? `${sec('Virales y redes', 'desliza')}<div class="so-car so-vir" id="sVir">${V.map((x, i) => `<button class="sv" data-i="${i}" style="background-image:${cssUrl(x.image)}"><span class="sv-t"><small>${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</small><b>${esc(recorta(x.title, 110))}</b></span></button>`).join('')}</div>` : ''}
    ${G.length ? `${sec('Lo más buscado en Google', 'Colombia · hoy')}<div class="so-gg" id="sGoo">${G.slice(0, 8).map((g, i) => `<button class="sg" data-g="${i}"><span class="sg-n">${i + 1}</span>${g.img ? `<img src="${esc(g.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<span class="sg-t"><b>${esc(cap(g.q))}</b><small>${g.tr ? fmtTr(g.tr) + '+ búsquedas' : ''}</small></span></button>`).join('')}</div>` : ''}
    ${M.length ? `${sec('Lo que suena en Colombia', 'top de Spotify hoy')}<div class="so-car so-mus">${M.map(m => `<a class="sm" href="https://open.spotify.com/track/${esc(m.id)}" target="_blank" rel="noopener"><span class="sm-img"${m.img ? ` style="background-image:${cssUrl(m.img)}"` : ''}><i>${m.p}</i></span><b>${esc(m.t)}</b><small>${esc(m.a)}</small></a>`).join('')}</div>` : ''}
    ${(S.playlists || []).length ? `${sec('Playlists sugeridas', 'para cada momento')}<div class="so-car so-cri">${S.playlists.map(p => `<button class="sc" data-pl="${esc(p.id)}"><span class="sc-img"${p.img ? ` style="background-image:${cssUrl(p.img)}"` : ''}><em>${esc(p.g)}</em><i>▶</i></span><b>${esc(p.t)}</b><small>Escuchar aquí</small></button>`).join('')}</div>` : ''}
    <div id="sVers">${htmlVersiculo()}</div>
    <div id="sNf" class="nf-b"></div>
    <div id="sPod" class="nf-b"></div>
    ${Y.length ? `${sec('En YouTube Colombia', 'tendencias')}<div class="so-car so-yt">${Y.map(v => `<a class="sy" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener"><span class="sy-img" style="background-image:url('https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg')"><i>▶</i></span><b>${esc(recorta(v.t, 80))}</b></a>`).join('')}</div>` : ''}
    ${X.length ? `${sec('De qué se habla en X', 'Colombia')}<div class="so-x">${X.slice(0, 14).map(x => `<a href="https://x.com/search?q=${encodeURIComponent(x.t)}" target="_blank" rel="noopener"><b>${esc(x.t)}</b>${x.n ? `<small>${esc(fmtN(x.n))}</small>` : ''}</a>`).join('')}</div>` : ''}`;
  el.onclick = e => {
    const v = e.target.closest('.sv'); if (v) { metrica('social_viral'); abrirLector(V[+v.dataset.i], V, +v.dataset.i); return; }
    const g = e.target.closest('.sg'); if (g) { const l = notasTrend(G[+g.dataset.g]); metrica('social_google'); if (l.length) abrirLector(l[0], l, 0); return; }
    const pl = e.target.closest('[data-pl]'); if (pl) { metrica('social_playlist'); const p = (S.playlists || []).find(x => x.id === pl.dataset.pl);
      abrirHoja(p ? p.t : 'Playlist', c => { c.innerHTML = `<iframe class="sp-emb" src="https://open.spotify.com/embed/playlist/${encodeURIComponent(pl.dataset.pl)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe><p class="faint" style="font-size:13px;margin-top:10px">Sin sesión en Spotify se escuchan avances de 30 segundos. <a href="https://open.spotify.com/playlist/${encodeURIComponent(pl.dataset.pl)}" target="_blank" rel="noopener" style="color:var(--a3)">Abrir en Spotify ↗</a></p>`; }); return; }
    if (clicNetflix(e, S)) return;
    if (clicPodcast(e, S)) return;
    const a = e.target.closest('a'); if (a) metrica(a.classList.contains('sm') ? 'social_musica' : a.classList.contains('sy') ? 'social_yt' : 'social_x');
  };
  pintarNetflix(S); pintarPodcasts(S);
  $$('.so-car', el).forEach(c => { c._desl = 0; marcarDesliza(c); });
}
setInterval(cargarSocial, 20 * 60e3);

/* ---------- Netflix: sugerencias que cambian ----------
   social.php manda un "pool" de títulos y varias listas (lo más visto, estrenos, en español, por género, joyas).
   "Para hoy" arma cada día una selección nueva sin repetir lo de los días anteriores; los filtros mezclan su lista
   en cada visita (menos "Lo más visto", que va en orden); "Ver otras" trae otra tanda y "Sorpréndeme" propone uno al azar. */
const NF_MOS = 12;
let nfLista = 'hoy';
const nfOrden = {}, nfVistos = new Set();
function nfDatos(S) {
  if (S && S.nf && S.nf.pool && (S.nf.listas || []).length) return S.nf;
  const pool = {}, k = [];   // respaldo: formato anterior (solo lo más visto)
  ((S && S.netflix) || []).forEach(n => { const key = n.k + ':' + n.id; if (!pool[key]) { pool[key] = n; k.push(key); } });
  return k.length ? { pool, listas: [{ id: 'top', n: 'Lo más visto', d: 'lo más visto en Colombia', k }] } : null;
}
const semilla = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
function nfIntercala(ks, n) {   // series y películas alternadas
  const se = ks.filter(k => k.startsWith('tv:')), pe = ks.filter(k => !k.startsWith('tv:')), o = [];
  for (let i = 0; o.length < n && (i < se.length || i < pe.length); i++) { if (se[i]) o.push(se[i]); if (pe[i] && o.length < n) o.push(pe[i]); }
  return o;
}
// Selección del día: la misma durante el día, distinta cada día y sin repetir lo mostrado los 4 días anteriores.
function nfParaHoy(nf) {
  const hoy = ymd(new Date()), reg = store.get('nfDias', {});
  const ya = (reg[hoy] || []).filter(k => nf.pool[k]);
  if (ya.length >= 8) return ya;
  const antes = new Set(Object.keys(reg).filter(d => d !== hoy).flatMap(d => reg[d] || []));
  const todos = shuffle(Object.keys(nf.pool), mulberry32(semilla(hoy)));
  let el = todos.filter(k => !antes.has(k)); if (el.length < NF_MOS) el = el.concat(todos.filter(k => antes.has(k)));
  // primero uno con imagen ancha y buena nota, para la tarjeta grande
  const i0 = el.findIndex(k => nf.pool[k].bg && (nf.pool[k].n || 0) >= 6.5); if (i0 > 0) el.unshift(el.splice(i0, 1)[0]);
  const out = [el[0]].concat(nfIntercala(el.slice(1), NF_MOS - 1)).filter(Boolean);
  const nuevo = {}; Object.keys(reg).filter(d => d < hoy).sort().slice(-4).forEach(d => { nuevo[d] = reg[d]; }); nuevo[hoy] = out; store.set('nfDias', nuevo);
  return out;
}
function nfClaves(nf, id) {
  if (nfOrden[id] && nfOrden[id].every(k => nf.pool[k])) return nfOrden[id];
  const l = nf.listas.find(x => x.id === id);
  return (nfOrden[id] = id === 'hoy' ? nfParaHoy(nf) : !l ? [] : id === 'top' ? l.k.slice(0, 20) : nfIntercala(shuffle(l.k), 20));
}
function nfOtras(nf) {   // otra tanda: lo que no se acaba de mostrar va primero
  const id = nfLista, ahora = new Set(nfClaves(nf, id).slice(0, NF_MOS));
  const base = id === 'hoy' ? Object.keys(nf.pool) : (nf.listas.find(x => x.id === id) || { k: [] }).k;
  const mez = shuffle(base), nuevos = mez.filter(k => !ahora.has(k));
  nfOrden[id] = nfIntercala(nuevos.length >= 6 ? nuevos : mez, 20);
}
const nfNota = n => n.n ? `★ ${String(n.n).replace('.', ',')}` : '';
const nfMeta = n => [n.y, (n.g || [])[0]].filter(Boolean).join(' · ');
function pintarNetflix(S) {
  const el = $('#sNf'); if (!el) return;
  const nf = nfDatos(S); if (!nf) { el.innerHTML = ''; return; }
  if (nfLista !== 'hoy' && !nf.listas.some(l => l.id === nfLista)) nfLista = 'hoy';
  const chips = [{ id: 'hoy', n: 'Para hoy', d: 'una selección distinta cada día' }].concat(nf.listas.length > 1 ? nf.listas : []);
  const act = chips.find(c => c.id === nfLista) || chips[0];
  const ks = nfClaves(nf, nfLista), top = nfLista === 'top';
  let hero = '', resto = ks;
  if (nfLista === 'hoy' && ks.length && nf.pool[ks[0]].bg) {
    const h = nf.pool[ks[0]]; resto = ks.slice(1);
    hero = `<button class="nf-hero" data-nfk="${esc(ks[0])}" style="background-image:${cssUrl(h.bg)}"><span class="nf-ht"><em>Para ver hoy · ${esc(h.tipo)}</em><b>${esc(h.t)}</b><small>${esc([nfMeta(h), nfNota(h)].filter(Boolean).join(' · '))}</small>${h.sin ? `<span>${esc(recorta(h.sin, 120))}</span>` : ''}</span></button>`;
  }
  const x0 = (el.querySelector('.nf-chips') || {}).scrollLeft || 0;
  el.innerHTML = `<div class="so-h"><h3>Netflix</h3><span>${esc(cap(act.d || act.n))}</span></div>
    ${chips.length > 1 ? `<div class="cats nf-chips">${chips.map(c => `<button data-nfl="${esc(c.id)}"${c.id === nfLista ? ' class="on"' : ''}>${esc(c.n)}</button>`).join('')}</div>` : ''}
    ${hero}<div class="so-car so-nf${top ? ' nf-top' : ''}">${resto.slice(0, NF_MOS).map((k, i) => { const n = nf.pool[k]; return `<button class="snf" data-nfk="${esc(k)}" style="--i:${i}"><span class="snf-img"${n.img ? ` style="background-image:${cssUrl(n.img)}"` : ''}>${top ? `<span class="nf-r">${i + 1}</span>` : ''}<em>${esc(n.tipo)}</em>${n.n ? `<i>${esc(nfNota(n))}</i>` : ''}</span><b>${esc(n.t)}</b><small>${esc(nfMeta(n))}</small></button>`; }).join('')}</div>
    <div class="nf-acc"><button class="btn pri" data-nfsor>Sorpréndeme</button>${!top && resto.length ? '<button class="btn" data-nfotras>Ver otras ↻</button>' : ''}</div>
    <p class="so-atr">Datos de <a href="https://www.themoviedb.org" target="_blank" rel="noopener">TMDB</a> · disponibilidad de JustWatch. Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB.</p>`;
  const ch = el.querySelector('.nf-chips'); if (ch && x0) ch.scrollLeft = x0;
  const car = el.querySelector('.so-car'); if (car) marcarDesliza(car);
}
function nfFicha(c, s, n, otra) {
  nfVistos.add(n.k + ':' + n.id);
  const h2 = s && s.querySelector('.hoja-top h2'); if (h2) h2.textContent = n.t;
  c.innerHTML = `${n.bg ? `<div class="nf-fbg" style="background-image:${cssUrl(n.bg)}"></div>` : ''}<div class="nf-f">${n.img ? `<img src="${esc(n.img)}" alt="">` : ''}<div><span class="cat" style="--c:#e50914">${esc(n.tipo)}</span><h3>${esc(n.t)}</h3><small>${esc([n.y, (n.g || []).join(', ')].filter(Boolean).join(' · '))}${n.n ? ` · ★ ${esc(String(n.n).replace('.', ','))} en TMDB` : ''}</small></div></div>${n.sin ? `<p>${esc(n.sin)}</p>` : ''}
    <div class="pie"><a class="btn pri" href="https://www.netflix.com/search?q=${encodeURIComponent(n.t)}" target="_blank" rel="noopener">Buscar en Netflix ↗</a>${otra ? '<button class="btn" data-nfotra>Otra sugerencia ↻</button>' : ''}<a class="btn" href="https://www.themoviedb.org/${encodeURIComponent(n.k)}/${encodeURIComponent(n.id)}" target="_blank" rel="noopener">Ficha en TMDB</a></div>`;
  const b = c.querySelector('[data-nfotra]'); if (b) b.onclick = () => { metrica('nf_otra'); const m = otra(); if (m) { nfFicha(c, s, m, otra); c.scrollTop = 0; } };
}
function nfAlAzar(nf) {   // de la lista elegida (o de todo en "Para hoy"): primero lo no visto y bien calificado
  const l = nf.listas.find(x => x.id === nfLista), base = nfLista !== 'hoy' && l ? l.k : Object.keys(nf.pool);
  const nuevos = base.filter(k => !nfVistos.has(k)), buenos = nuevos.filter(k => (nf.pool[k].n || 0) >= 6.5);
  const de = buenos.length ? buenos : nuevos.length ? nuevos : base;
  return de.length ? nf.pool[de[Math.floor(Math.random() * de.length)]] : null;
}
function clicNetflix(e, S) {
  const nf = nfDatos(S); if (!nf || !e.target.closest('#sNf')) return false;
  const ch = e.target.closest('[data-nfl]');
  if (ch) { if (ch.dataset.nfl !== nfLista) { nfLista = ch.dataset.nfl; metrica('nf_lista:' + nfLista); pintarNetflix(S); const car = $('#sNf .so-car'); if (car) car.scrollLeft = 0; } return true; }
  if (e.target.closest('[data-nfotras]')) { metrica('nf_otras'); nfOtras(nf); pintarNetflix(S); const car = $('#sNf .so-car'); if (car && car.scrollTo) car.scrollTo({ left: 0, behavior: 'smooth' }); return true; }
  if (e.target.closest('[data-nfsor]')) { metrica('nf_sorprende'); const n = nfAlAzar(nf); if (n) abrirHoja(n.t, (c, s) => nfFicha(c, s, n, () => nfAlAzar(nf))); return true; }
  const b = e.target.closest('[data-nfk]');
  if (b) { const n = nf.pool[b.dataset.nfk]; if (n) { metrica('social_netflix'); abrirHoja(n.t, (c, s) => nfFicha(c, s, n)); } return true; }
  return false;
}

/* ---------- Podcasts: lo que se escucha en Colombia, por categoría ----------
   social.php manda un "pool" de programas y varias listas: lo más escuchado y en tendencia (Spotify Colombia)
   y una por categoría (entrevistas, finanzas, comedia, deportes…), que mezcla Spotify con el ranking de Apple Podcasts.
   Las dos primeras van en orden y numeradas; las demás se mezclan en cada visita y "Ver otros" trae otra tanda.
   La ficha deja escuchar ahí mismo (reproductor de Spotify) o abrir el programa en Spotify, Apple Podcasts o YouTube. */
const POD_MOS = 12, POD_C = '#a855f7';
let podLista = 'top';
const podOrden = {};
function podDatos(S) { const p = S && S.pod; return p && p.pool && (p.listas || []).length ? p : null; }
const podRank = id => id === 'top' || id === 'tend';
function podClaves(p, id) {
  if (podOrden[id] && podOrden[id].every(k => p.pool[k])) return podOrden[id];
  const l = p.listas.find(x => x.id === id); if (!l) return [];
  return (podOrden[id] = podRank(id) ? l.k.slice(0, 20) : shuffle(l.k).slice(0, 20));
}
function podOtros(p) {   // otra tanda: lo que no se acaba de mostrar va primero
  const l = p.listas.find(x => x.id === podLista); if (!l) return;
  const ahora = new Set(podClaves(p, podLista).slice(0, POD_MOS));
  podOrden[podLista] = shuffle(l.k.filter(k => !ahora.has(k))).concat(shuffle([...ahora])).slice(0, 20);
}
const podCat = (p, n) => { const c = (n.c || [])[0], l = c && p.listas.find(x => x.id === c); return l ? l.n : 'Podcast'; };
const podMv = n => n.mv === 'UP' ? '<span class="pod-mv up" title="Sube en el ranking">▲</span>' : n.mv === 'NEW' ? '<span class="pod-mv">Nuevo</span>' : '';
const podTarjeta = (p, k, i, num) => { const n = p.pool[k];
  return `<span class="spod-img"${n.img ? ` style="background-image:${cssUrl(n.img)}"` : ''}>${num ? `<i>${i + 1}</i>${podMv(n)}` : ''}${n.img ? '' : `<em>${esc(recorta(n.t, 40))}</em>`}</span><b>${esc(n.t)}</b><small>${esc(n.a || podCat(p, n))}</small>`; };
function pintarPodcasts(S) {
  const el = $('#sPod'); if (!el) return;
  const p = podDatos(S); if (!p) { el.innerHTML = ''; return; }
  if (!p.listas.some(l => l.id === podLista)) podLista = p.listas[0].id;
  const act = p.listas.find(l => l.id === podLista), ks = podClaves(p, podLista), num = podRank(podLista);
  const x0 = (el.querySelector('.pod-chips') || {}).scrollLeft || 0;
  el.innerHTML = `<div class="so-h"><h3>Podcasts</h3><span>${esc(cap(act.d || act.n))}</span></div>
    ${p.listas.length > 1 ? `<div class="cats pod-chips">${p.listas.map(c => `<button data-podl="${esc(c.id)}"${c.id === podLista ? ' class="on"' : ''}>${esc(c.n)}</button>`).join('')}</div>` : ''}
    <div class="so-car so-pod">${ks.slice(0, POD_MOS).map((k, i) => `<button class="spod" data-podk="${esc(k)}">${podTarjeta(p, k, i, num)}</button>`).join('')}</div>
    ${!num && act.k.length > POD_MOS ? '<div class="nf-acc"><button class="btn" data-podotros>Ver otros ↻</button></div>' : ''}
    <p class="so-atr">Según los rankings públicos de Spotify y Apple Podcasts en Colombia. Se actualiza varias veces al día.</p>`;
  const ch = el.querySelector('.pod-chips'); if (ch && x0) ch.scrollLeft = x0;
  const car = el.querySelector('.so-car'); if (car) marcarDesliza(car);
}
function podFicha(c, s, n, p) {
  const h2 = s && s.querySelector('.hoja-top h2'); if (h2) h2.textContent = n.t;
  const q = encodeURIComponent(n.t);
  const sp = n.sp ? `https://open.spotify.com/show/${encodeURIComponent(n.sp)}` : `https://open.spotify.com/search/${q}/podcasts`;
  c.innerHTML = `<div class="nf-f">${n.img ? `<img src="${esc(n.img)}" alt="">` : ''}<div><span class="cat" style="--c:${POD_C}">${esc(p ? podCat(p, n) : 'Podcast')}</span><h3>${esc(n.t)}</h3>${n.a ? `<small>${esc(n.a)}</small>` : ''}</div></div>${n.d ? `<p>${esc(n.d)}</p>` : ''}
    ${n.sp ? `<iframe class="sp-emb pod-emb" src="https://open.spotify.com/embed/show/${encodeURIComponent(n.sp)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>` : ''}
    <div class="pie"><a class="btn pri" href="${esc(sp)}" target="_blank" rel="noopener">${n.sp ? 'Abrir en Spotify' : 'Buscar en Spotify'} ↗</a>${n.ap ? `<a class="btn" href="https://podcasts.apple.com/co/podcast/id${encodeURIComponent(n.ap)}" target="_blank" rel="noopener">Apple Podcasts ↗</a>` : ''}<a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(n.t + ' podcast')}" target="_blank" rel="noopener">Buscar en YouTube ↗</a></div>`;
}
function abrirPodcast(p, k, ev) { const n = p.pool[k]; if (!n) return; metrica(ev || 'social_podcast'); abrirHoja(n.t, (c, s) => podFicha(c, s, n, p)); }
function clicPodcast(e, S) {
  const p = podDatos(S); if (!p || !e.target.closest('#sPod')) return false;
  const ch = e.target.closest('[data-podl]');
  if (ch) { if (ch.dataset.podl !== podLista) { podLista = ch.dataset.podl; metrica('pod_lista:' + podLista); pintarPodcasts(S); const car = $('#sPod .so-car'); if (car) car.scrollLeft = 0; } return true; }
  if (e.target.closest('[data-podotros]')) { metrica('pod_otros'); podOtros(p); pintarPodcasts(S); const car = $('#sPod .so-car'); if (car && car.scrollTo) car.scrollTo({ left: 0, behavior: 'smooth' }); return true; }
  const b = e.target.closest('[data-podk]'); if (b) { abrirPodcast(p, b.dataset.podk); return true; }
  return false;
}


/* ---------- Versículo del día (Reina-Valera 1960; se lee completo en YouVersion) ---------- */
let versiculo = null;
// v104: el versículo es del día de Colombia. Si lo guardado es de otro día, se pide de nuevo (y la fecha en la dirección evita copias viejas en el camino).
const hoyVers = () => ymd(hoyCO());
async function cargarVersiculo() {
  const hoy = hoyVers(), c = store.get('c:versiculo', null);
  if (c && c.d && c.d.fecha !== hoy) store.set('c:versiculo', { t: 0, d: c.d });
  try { const v = await datos('versiculo', 'versiculo.php?d=' + hoy, 120); if (v && v.texto) versiculo = v; } catch {} pintarVersiculo();
}
const textoVers = t => String(t || '').trim().replace(/[,;:]+$/, '…');
function htmlVersiculo() {
  const v = versiculo; if (!v) return '';
  const dia = v.fecha ? fCorta(deYmd(v.fecha)) : '';
  return `<div class="cardx vd"><div class="vd-fondo" style="background-image:url('${imgVersiculo()}')"></div><div class="lbl"><span>Versículo del día${dia ? ` · ${esc(dia)}` : ''}</span><span class="faint">${esc(v.version)}</span></div>
    <blockquote>${esc(textoVers(v.texto))}</blockquote><div class="vd-ref">${esc(v.ref)}</div>
    <div class="vd-acc"><a class="btn" href="${esc(v.yv)}" target="_blank" rel="noopener">Leer en YouVersion ↗</a><button class="btn pri" data-vimg>Compartir imagen</button></div></div>`;
}
function pintarVersiculo() { $$('#sVers, [data-vers]').forEach(el => { el.innerHTML = htmlVersiculo(); }); }   // v104: también la tarjeta del scroll del inicio   // v97: también en Social
// Imagen propia del versículo (fondo generado, nada copiado de otras apps): se ve en la tarjeta y se comparte como foto.
const PALETAS_V = [['#0f3b46', '#1f8a70', '#f2c14e'], ['#1b1f3b', '#5b4b8a', '#f39c6b'], ['#0b2545', '#13315c', '#8da9c4'], ['#2d1e2f', '#a23b72', '#f18f01'], ['#102a43', '#1d6f72', '#c6e2a7'], ['#3a1c32', '#7b3f61', '#f7c59f'], ['#0d1b2a', '#415a77', '#e0e1dd']];
let _vimg = null;
function lienzoVersiculo(w, h, conTexto) {
  const v = versiculo, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const n = diaN(hoy0()), [a, b, l] = PALETAS_V[n % PALETAS_V.length], rnd = mulberry32(n * 31 + 7);
  const fondo = g.createLinearGradient(0, 0, w, h); fondo.addColorStop(0, a); fondo.addColorStop(1, b); g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  // luz suave, como amanecer
  const sol = g.createRadialGradient(w * (.25 + rnd() * .5), h * (.18 + rnd() * .2), 0, w * .5, h * .25, w * .9);
  sol.addColorStop(0, l + 'cc'); sol.addColorStop(.35, l + '33'); sol.addColorStop(1, l + '00'); g.fillStyle = sol; g.fillRect(0, 0, w, h);
  // montañas en capas
  for (let k = 0; k < 3; k++) {
    g.beginPath(); const base = h * (.62 + k * .12); g.moveTo(0, h); g.lineTo(0, base);
    for (let x = 0; x <= w; x += w / 8) g.lineTo(x, base - (rnd() * .12 + .02) * h * (1 - k * .25));
    g.lineTo(w, h); g.closePath(); g.fillStyle = `rgba(0,0,0,${.18 + k * .14})`; g.fill();
  }
  if (!conTexto) return c;
  const pad = w * .09, maxW = w - pad * 2; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = w * .02;
  let fs = w * .062; const lineas = t => { g.font = `500 ${fs}px Georgia, 'Times New Roman', serif`; const out = []; let cur = ''; for (const p of t.split(' ')) { const pr = cur ? cur + ' ' + p : p; if (g.measureText(pr).width > maxW && cur) { out.push(cur); cur = p; } else cur = pr; } if (cur) out.push(cur); return out; };
  const tv = textoVers(v.texto); let L = lineas('“' + tv + '”'); while (L.length * fs * 1.4 > h * .52 && fs > w * .035) { fs *= .92; L = lineas('“' + tv + '”'); }
  const alto = L.length * fs * 1.4, y0 = h * .44 - alto / 2;
  L.forEach((t, i) => g.fillText(t, w / 2, y0 + (i + 1) * fs * 1.4 - fs * .35));
  g.font = `700 ${w * .038}px system-ui, sans-serif`; g.fillStyle = l; g.fillText(v.ref.toUpperCase(), w / 2, y0 + alto + w * .08);
  g.font = `400 ${w * .026}px system-ui, sans-serif`; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('Reina-Valera 1960', w / 2, y0 + alto + w * .125);
  g.shadowBlur = 0; g.font = `600 ${w * .03}px Georgia, serif`; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('Hoy.  ·  ' + location.host, w / 2, h - w * .06);
  return c;
}
function imgVersiculo() { if (!_vimg || _vimg.n !== diaN(hoy0())) _vimg = { n: diaN(hoy0()), u: lienzoVersiculo(600, 340, false).toDataURL('image/jpeg', .8) }; return _vimg.u; }
async function compartirVersiculo() {
  if (!versiculo) return; metrica('versiculo_imagen');
  const c = lienzoVersiculo(1080, 1350, true), blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  const archivo = new File([blob], `versiculo-${ymd(hoy0())}.jpg`, { type: 'image/jpeg' });
  compartirTodo({ titulo: 'Versículo del día', texto: `«${textoVers(versiculo.texto)}» ${versiculo.ref} (RVR1960)`, archivo, origen: 'versiculo' });
}
document.addEventListener('click', e => { if (e.target.closest('[data-vimg]')) compartirVersiculo(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-vcomp]'); if (!b || !versiculo) return; compartirTodo({ origen: 'versiculo_texto', texto: `«${textoVers(versiculo.texto)}» ${versiculo.ref} (RVR1960)`, url: location.origin }); });

/* ---------- Encabezado: "Hoy." y la hora llevan a la pestaña Hoy ---------- */
// "Hoy." es el botón de inicio (como en cualquier app); la fecha y la hora abren "Tu día"
const irInicio = () => { irTab('p-noticias'); reiniciarSeccion('p-noticias'); };
const irTuDia = () => { metrica('tu_dia'); irTab('p-hoy'); };
[['.top .marca', irInicio, 'Ir al inicio'], ['#tHora', irTuDia, 'Tu día: clima, efemérides y festivos']].forEach(([q, fn, lab]) => { const el = $(q); if (!el) return;
  el.setAttribute('role', 'button'); el.setAttribute('aria-label', lab); el.title = lab; el.tabIndex = 0; el.style.cursor = 'pointer';
  el.onclick = fn; el.onkeydown = e => { if (e.key === 'Enter') fn(); }; });

/* ---------- Chips con más opciones: degradado en el borde y un empujoncito la primera vez ---------- */
function marcarDesliza(el) {
  if (!el || el._desl) return; el._desl = 1;
  const upd = () => { const max = el.scrollWidth - el.clientWidth; el.classList.toggle('f-izq', el.scrollLeft > 4); el.classList.toggle('f-der', el.scrollLeft < max - 4); };
  el.addEventListener('scroll', upd, { passive: true }); new ResizeObserver(upd).observe(el); upd();
  const k = 'nudge:' + (el.id || el.className);
  const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect();
    if (sessionStorage.getItem(k) || el.scrollWidth - el.clientWidth < 30 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try { sessionStorage.setItem(k, 1); } catch {}
    setTimeout(() => { if (el.scrollLeft > 4) return; el.scrollTo({ left: 56, behavior: 'smooth' }); setTimeout(() => el.scrollTo({ left: 0, behavior: 'smooth' }), 650); }, 900); });
  io.observe(el);
}
new MutationObserver(() => $$('.cats').forEach(marcarDesliza)).observe($('#bloques'), { childList: true, subtree: true });
$$('.cats').forEach(marcarDesliza);

/* =========================================================
   v32 · PORTADA: RECORRIDO "PARA TI"
   Lo fijo llega hasta Tendencias. De ahí hacia abajo va un feed que mezcla al azar bloques de todas las
   secciones (noticias por tema, dólar, fútbol, Netflix, podcasts, juegos, un día como hoy, virales, música, dato curioso…)
   y sigue cargando al bajar, como una red social. Nunca pone dos bloques iguales seguidos y cada visita sale
   distinta. Todo sale de datos que la app ya guarda en el teléfono, así que también funciona sin señal.
   ========================================================= */
const feedPortada = (() => {
  const raiz = $('#nFeed'); if (!raiz) return { datos() {}, reiniciar() {}, refrescarDep() {} };
  const lista = raiz.querySelector('.fd-lista'), cola = raiz.querySelector('.fd-fin');
  const MAX = 80, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hist, usados, cur, acc, unicos, terminado, ocio, baseT = 0, pend = false;
  // Viernes, sábado, domingo y festivos (hora de Colombia): el scroll trae más series, música, podcasts y videos.
  function modoOcio() { const d = hoyCO(), w = d.getDay(); let f = ''; try { f = festivoDe(d) || ''; } catch {} if (f) return { k: 'festivo', n: f }; if (w === 5 || w === 6 || w === 0) return { k: 'finde', n: ['domingo', '', '', '', '', 'viernes', 'sábado'][w] }; return null; }
  function empezar() { baseT = RED.notiT; pend = false; hist = []; usados = new Set(); cur = { nf: 0, pod: 0, podL: null, efe: 0, vir: 0, dato: rnd(0, DATOS.length - 1), jg: 0, mus: 0, yt: 0 }; acc = []; unicos = new Set(); terminado = false; ocio = modoOcio();
    const sm = raiz.querySelector('.fd-sep small'); if (sm) sm.textContent = !ocio ? 'se mezcla distinto cada vez que entras' : ocio.k === 'festivo' ? 'hoy es festivo: más series, música, podcasts y videos' : `es ${ocio.n}: más series, música, podcasts y videos`;
    raiz.classList.toggle('fd-ocio', !!ocio); }
  empezar();
  const act = fn => { acc.push(fn); return acc.length - 1; };
  const btnVer = (txt, fn) => `<button class="fd-ver" data-fa="${act(fn)}">${txt} <span aria-hidden="true">›</span></button>`;
  const cab = (titulo, extra, color) => `<div class="fd-h"${color ? ` style="--c:${color}"` : ''}><span class="fd-k"><i></i>${titulo}</span>${extra || ''}</div>`;   // v104: el color va en toda la cabecera (línea de arriba)
  const fondo = (img, c) => `background-image:${img ? cssUrl(img) + ',' : ''}linear-gradient(135deg,${c || 'var(--a3)'},color-mix(in srgb,${c || 'var(--a3)'} 30%,var(--bg)))`;
  // Foto de una noticia con respaldo: si no hay foto o no carga, queda el logo y el nombre del medio sobre el color del tema.
  const conFoto = x => fotoOk(x.image);
  const sigla = siglaMedio;
  const capa = (x, c, mini) => {
    const d = dominio(x.link), fav = d && d !== 'news.google.com' ? favUrl(x.link) : '', u = conFoto(x) ? x.image : '';
    return `<span class="fd-capa${mini ? ' mini' : ''}" style="--c:${c}"><i class="fd-marca"><b class="fd-sig">${esc(sigla(x.src))}${fav ? `<img src="${esc(fav)}" alt="" referrerpolicy="no-referrer" onload="if(this.naturalWidth>16)this.classList.add('ok');else this.remove()" onerror="this.remove()">` : ''}</b>${mini ? '' : `<em>${esc(x.src || '')}</em>`}</i>${u ? `<img class="fd-im" src="${esc(u)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="this.classList.add('ok')" onerror="this.remove();fotoFalla('${esc(u).replace(/'/g, '%27')}')">` : ''}</span>`;
  };
  const irSeccion = (id, sub) => () => { metrica('feed_ir:' + id); irTab(id, sub); };

  /* ---------- noticias por tema ---------- */
  const temas = () => CATS.filter(c => c.f && !c.oculta).map(c => c.id);
  function notasDe(id) {   // sin repetir nada que ya salió en el feed; primero lo que aún no has visto
    const l = itemsCat(id).filter(x => !usados.has(x.link));
    return variedad(l.filter(x => !vistas[x.link]).concat(l.filter(x => vistas[x.link])));
  }
  // v104: en cada bloque, máximo 2 notas por medio mientras haya otros medios; las que sobran van al final
  function variedad(l) {
    const n = {}, pri = [], resto = [];
    for (const x of l) ((n[x.src] = (n[x.src] || 0) + 1) <= 2 ? pri : resto).push(x);
    return mezclaMedios(pri).concat(resto);
  }
  function bTema() {
    const recientes = hist.filter(h => h.c).slice(-4).map(h => h.c);
    for (const id of shuffle(temas()).filter(c => !recientes.includes(c))) {
      const L = notasDe(id), conImg = L.filter(conFoto), col = COLCAT[id] || 'var(--a3)';
      if (L.length < 3) continue;
      const ver = btnVer('Ver todo', () => { metrica('feed_tema:' + id); elegirCat(id); scroller.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); });
      if (conImg.length >= 4 && Math.random() < 0.4) {   // carrusel de fotos
        const l = conImg.slice(0, 6); l.forEach(x => usados.add(x.link));
        const a = act((b, i) => abrirLector(l[i], l, i));
        return { c: id, html: `${cab(esc(nomCat(id)), ver, col)}<div class="so-car fd-car">${l.map((x, i) => `<button class="fd-ct" data-fa="${a}" data-i="${i}">${capa(x, col)}<span><small>${paisHtml(x, ' · ')}${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</small><b>${esc(recorta(x.title, 95))}</b></span></button>`).join('')}</div>` };
      }
      const g = conImg[0] || L[0], resto = L.filter(x => x !== g).slice(0, 3), l = [g, ...resto];
      l.forEach(x => usados.add(x.link));
      const a = act((b, i) => abrirLector(l[i], l, i));
      return { c: id, html: `${cab(esc(nomCat(id)), ver, col)}
        <button class="fd-gran" data-fa="${a}" data-i="0">${capa(g, col)}<span><small>${paisHtml(g, ' · ')}${esc(g.src)}${g.date ? ' · ' + hace(g.date) : ''}</small><b>${esc(recorta(g.title, 130))}</b>${g.summary ? `<em>${esc(recorta(limpiaTxt(g.summary), 140))}</em>` : ''}</span></button>
        ${resto.map((x, i) => `<button class="fd-fila" data-fa="${a}" data-i="${i + 1}"><span class="fd-mini">${capa(x, col, 1)}</span><span class="fd-ft"><b>${esc(recorta(x.title, 110))}</b><small>${paisHtml(x, ' · ')}${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</small></span></button>`).join('')}` };
    }
    return null;
  }

  /* ---------- ventanas a las otras secciones ---------- */
  function bContado() {   // "Lo que todos están contando": plegado; se cierra solo cuando lo dejas atrás
    if (!grupos.length || !masContado().length) return null;
    return { html: '<div class="cardx mas-c" id="nMas" hidden></div>', luego: () => pintarMasContado() };
  }
  function bDolar() {
    const t = trmHoy(); if (!t || !trm || trm.length < 3) return null;
    const v = trm.slice(0, 30).map(r => r.v).reverse(), mn = Math.min(...v), mx = Math.max(...v), W = 300, H = 64;
    const pts = v.map((y, i) => [i / (v.length - 1) * W, H - 6 - (mx === mn ? .5 : (y - mn) / (mx - mn)) * (H - 12)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const sube = t.p > 0.005, baja = t.p < -0.005;
    return { html: `<button class="cardx fd-dol" data-fa="${act(irSeccion('p-finanzas'))}">
      <span class="fd-dl"><small>Dólar hoy · TRM oficial</small><b class="mono">$${nf(t.v)}</b><em class="${sube ? 'neg' : baja ? 'pos' : 'muted'}">${sube ? '▲' : baja ? '▼' : '='} ${nf(Math.abs(t.p))} % frente a ayer</em></span>
      <svg class="fd-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fdG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a3)" stop-opacity=".35"/><stop offset="1" stop-color="var(--a3)" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H}Z" fill="url(#fdG)"/><path d="${d}" fill="none" stroke="var(--a3)" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>
      <span class="fd-pie">Últimos ${v.length} días · Convierte dólares, euros y pesos <i>›</i></span></button>` };
  }
  function bOro() {   // oro: onza en dólares y en pesos, gramo en pesos, gráfica de 30 días de mercado
    const o = oroHoy(); if (!o || oroD.h.length < 3) return null;
    const v = oroD.h.slice(-30).map(x => x[1]), mn = Math.min(...v), mx = Math.max(...v), W = 300, H = 64;
    const pts = v.map((y, i) => [i / (v.length - 1) * W, H - 6 - (mx === mn ? .5 : (y - mn) / (mx - mn)) * (H - 12)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const sube = o.p > 0.005, baja = o.p < -0.005;
    return { html: `<button class="cardx fd-dol fd-oro" data-fa="${act(() => abrirTasa('oro'))}">
      <span class="fd-dl"><small>Oro hoy · onza troy</small><b class="mono">US$${nf(o.usd)}</b>${o.p != null ? `<em class="${sube ? 'pos' : baja ? 'neg' : 'muted'}">${sube ? '▲' : baja ? '▼' : '='} ${nf(Math.abs(o.p))} % frente al cierre anterior</em>` : ''}
      ${o.cop ? `<span class="fd-oro-p">≈ $${nf(o.cop, 0)} la onza · <b>$${nf(o.gr, 0)}</b> el gramo</span>` : ''}</span>
      <svg class="fd-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fdO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a526" stop-opacity=".35"/><stop offset="1" stop-color="#e0a526" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H}Z" fill="url(#fdO)"/><path d="${d}" fill="none" stroke="#e0a526" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>
      <span class="fd-pie">Últimos ${v.length} días de mercado · Pesos con la TRM oficial <i>›</i></span></button>` };
  }
  function bCalc() {   // v82: calculadora con equivalencias (pesos, dólares, euros); muestra la última cuenta si hay
    const T = tasasCalc(); if (!T) return null;
    const H = store.get('calcHist', []), h = Array.isArray(H) ? H.find(x => x && typeof x.e === 'string' && isFinite(x.r) && (!x.m || x.m in CALC_MON)) : null, m = h && h.m in CALC_MON ? h.m : 'cop';
    const pesos = (k, n) => calcMonto('cop', n / T[k] * T.cop);
    const lin = [`${calcMonto('usd', 100)} = ${pesos('usd', 100)}`, T.eur ? `${calcMonto('eur', 100)} = ${pesos('eur', 100)}` : ''].filter(Boolean);
    return { html: `<button class="cardx fd-calc" data-fa="${act(abrirCalculadora)}">
      <span class="fd-calc-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/></svg></span>
      <span class="fd-calc-t"><small>${h ? 'Tu última cuenta' : 'Calculadora · ¿cuánto es en pesos?'}</small>
        <b>${h ? `${esc(calcBonito(h.e))} = <span class="mono">${esc(calcMonto(m, h.r))}</span>` : 'Haz cuentas y míralas en dólares y euros'}</b>
        <em>${lin.map(esc).join(' · ')}</em></span><i aria-hidden="true">›</i></button>` };
  }
  function bDinero() {   // v97: herramientas de dinero y trabajo (viven en Finanzas); el orden rota cada día
    const n = diaN(hoy0()), ids = DINERO_HERR.map((id, i) => DINERO_HERR[(i + n) % DINERO_HERR.length]).slice(0, 4);
    return { html: `${cab('Dinero y trabajo', btnVer('Ver Finanzas', irSeccion('p-finanzas')), '#ffc857')}
      <div class="lanz fd-din">${ids.map(id => { const h = HERR_INFO[id]; return `<button class="lt" data-fa="${act(() => abrirHerr(id))}" style="--c:${h.c}"><span class="lt-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${h.ic}</svg></span><b>${h.t}</b><small>${h.d}</small></button>`; }).join('')}</div>` };
  }
  function bFutbol() {
    if (!depDatos) return null;
    const ahora = Date.now(), prio = id => { const c = COMPS.find(x => x.id === id) || {}; return id === 'seleccion' ? 0 : c.g === 'Colombia' ? 1 : c.chip ? 2 : 3; };
    const todos = []; for (const l in depDatos.ligas) for (const p of depDatos.ligas[l]) {
      const t = new Date(p.f).getTime();
      if (p.st === 'in' || (p.st === 'pre' && t > ahora - 3 * 36e5 && t < ahora + 36 * 36e5) || (p.st === 'post' && ahora - t < 14 * 36e5)) todos.push({ p, l });
    }
    if (!todos.length) return null;
    const est = p => p.st === 'in' ? 0 : p.st === 'pre' ? 1 : 2;
    const dia = p => p.st === 'pre' && etiquetaDia(p.f) !== 'Hoy' ? 1 : 0;   // lo de hoy antes que lo de mañana
    const L = todos.sort((a, b) => est(a.p) - est(b.p) || dia(a.p) - dia(b.p) || prio(a.l) - prio(b.l) || a.p.f.localeCompare(b.p.f)).slice(0, 4);
    const vivos = todos.filter(x => x.p.st === 'in').length, ir = act(irSeccion('p-deportes'));
    let mio = '';
    if (miEq) { const i = infoEquipo(); if (i && (i.vivo || i.prox)) mio = `<div class="fd-mio">${miEq.logo ? `<img src="${esc(miEq.logo)}" alt="">` : '⚽'}<span>${i.vivo ? `<b>${esc(miEq.c || miEq.n)}</b> está jugando ahora` : `<b>${esc(miEq.c || miEq.n)}</b> ${esc(textoProx(i.prox))}`}</span></div>`; }
    return { html: `${cab(vivos ? `Fútbol · ${vivos} en vivo` : 'Fútbol', btnVer('Todos los partidos', irSeccion('p-deportes')), '#ff4757')}
      <div class="cardx fd-fut" data-fa="${ir}">${mio}${L.map(x => `<div class="fd-pt">${x.p.st === 'pre' && etiquetaDia(x.p.f) !== 'Hoy' ? `<small>${esc(etiquetaDia(x.p.f))}</small>` : ''}${filaPartido(x.p, x.l === 'seleccion' ? '' : x.l)}</div>`).join('')}</div>` };
  }
  function bNetflix() {
    const nf = nfDatos(social); if (!nf) return null;
    const hoy = nfParaHoy(nf), resto = shuffle(Object.keys(nf.pool).filter(k => !hoy.includes(k)));
    const ks = hoy.concat(resto).filter(k => nf.pool[k] && nf.pool[k].bg && !usados.has('nf:' + k));
    const k = ks[0]; if (!k) return null; usados.add('nf:' + k);
    const n = nf.pool[k], a = act(() => { metrica('feed_netflix'); abrirHoja(n.t, (c, s) => nfFicha(c, s, n, () => nfAlAzar(nf))); });
    return { html: `${cab('Para ver hoy', btnVer('Más en Social', irSeccion('p-social')), '#e50914')}
      <button class="fd-nf" data-fa="${a}" style="${fondo(n.bg, '#e50914')}"><span><em>Netflix · ${esc(n.tipo)}</em><b>${esc(n.t)}</b><small>${esc([nfMeta(n), nfNota(n)].filter(Boolean).join(' · '))}</small>${n.sin ? `<i>${esc(recorta(n.sin, 130))}</i>` : ''}</span></button>` };
  }
  function bPodcast() {   // una categoría distinta cada vez: primero lo más escuchado, luego las categorías mezcladas
    const p = podDatos(social); if (!p) return null;
    const ids = p.listas.map(l => l.id);
    const orden = cur.podL || (cur.podL = ids.filter(id => id === 'top').concat(shuffle(ids.filter(id => !podRank(id))), ids.filter(id => id === 'tend')));
    for (let v = 0; v < orden.length; v++) {
      const id = orden[cur.pod++ % orden.length], l = p.listas.find(x => x.id === id); if (!l) continue;
      const ks = (podRank(id) ? l.k : shuffle(l.k)).filter(k => p.pool[k] && p.pool[k].img && !usados.has('pod:' + k)).slice(0, 6);
      if (ks.length < 4) continue;
      ks.forEach(k => usados.add('pod:' + k));
      const a = act((b, i) => abrirPodcast(p, ks[i], 'feed_podcast'));
      const ver = btnVer('Más podcasts', () => { metrica('feed_ir:podcasts'); irTab('p-social'); podLista = id;
        setTimeout(() => { pintarPodcasts(social); const e = $('#sPod'); if (e) e.scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' }); }, 150); });
      const tit = id === 'top' ? 'Podcasts más escuchados' : id === 'tend' ? 'Podcasts en tendencia' : 'Podcasts · ' + esc(l.n);
      return { html: `${cab(tit, ver, POD_C)}<div class="so-car fd-car">${ks.map((k, i) => `<button class="spod fd-pod" data-fa="${a}" data-i="${i}">${podTarjeta(p, k, l.k.indexOf(k), podRank(id))}</button>`).join('')}</div>` };
    }
    return null;
  }
  const JG = () => { const n = nJuego(), f = ymd(hoy0()), h = k => (store.get(k, {})[f] || {}).ok;
    return [
      { a: 'sudoku', t: `Sudoku del día #${n}`, d: 'Uno nuevo cada día, nivel medio.', ic: '🧩', ok: h('sudHist'), c: '#4cc3ff' },
      { a: 'palabra', t: `Enredo del día #${n}`, d: 'Desenreda 5 palabras. Fácil, medio o difícil, el mismo para todos.', ic: '🧶', ok: ['palHist', 'palHist_f', 'palHist_d'].some(k => (store.get(k, {})[f] || {}).v === 2), c: '#ffb020' },
      { a: 'acueducto', t: `Acueducto del día #${n}`, d: 'Gira los tubos y lleva el agua a todas las casas.', ic: '🚰', ok: h('acuHist'), c: '#22d3ee' },
      { a: 'fruteria', t: `Frutería del día #${n}`, d: 'Ordena las frutas por vaso y prepara los jugos.', ic: '🍓', ok: h('frHist'), c: '#ff7eb6' },
      { a: 'bloques', t: 'Bloques', d: store.get('rec:bloques', 0) ? `Tu récord: ${nf(store.get('rec:bloques', 0), 0)}. ¿Lo superas?` : 'Encaja piezas, completa líneas y encadena combos.', ic: '🟩', c: '#7be495' },
      { a: 'c4', t: 'Conecta 4', d: 'Una partida rápida contra la máquina.', ic: '🔴', c: '#ff4757' },
      (() => { const s = store.get('ajStats', { j: 0 }), v = store.get('ajVivo', { j: 0 }), nuevo = !s.j && !v.j;
        return { a: 'ajedrez', t: nuevo ? 'Ajedrez en vivo' : 'Ajedrez', d: nuevo ? 'Reta a un amigo en tiempo real o aprende contra la máquina, con ayudas.' : 'Una partida contra la máquina o en vivo contra otra persona.', ic: '♞', c: '#e8c48a', et: nuevo ? 'Nuevo en Juegos' : '', nuevo }; })(),
    ]; };
  function abrirJuego(a) {
    metrica('feed_juego:' + a); irTab('p-juegos');
    cargarJuegos().then(() => setTimeout(() => { const jx = $('#jx'); if (!jx) return; const b = document.createElement('button'); b.hidden = true; b.dataset.a = a; jx.appendChild(b); b.click(); b.remove(); }, 80)).catch(() => {});
  }
  function bJuego() {
    const L = JG(), pend = L.filter(j => !j.ok && !usados.has('jg:' + j.a)), nuevo = L.find(x => x.nuevo && !usados.has('jg:' + x.a));
    const j = nuevo || (pend[0] && Math.random() < 0.7 ? pend[0] : shuffle(L.filter(x => !usados.has('jg:' + x.a)))[0]);
    if (!j) return null; usados.add('jg:' + j.a);
    return { html: `<button class="fd-jg" data-fa="${act(() => abrirJuego(j.a))}" style="--c:${j.c}"><span class="fd-jg-ic" aria-hidden="true">${j.ic}</span><span class="fd-jg-t"><small>${j.ok ? 'Ya lo jugaste hoy ✓' : j.et || (j.a === 'ajedrez' || j.a === 'c4' || j.a === 'bloques' ? 'Juego' : 'Juego del día')}</small><b>${esc(j.t)}</b><em>${esc(j.d)}</em></span><span class="fd-jg-b">${j.ok ? 'Ver' : 'Jugar'}</span></button>` };
  }
  function bEfe() {
    const E = (destacado && destacado.efes || []).filter(e => e.t && !usados.has('efe:' + e.t));
    const e = E.find(x => x.c && x.th) || E.find(x => x.c) || E.find(x => x.th) || E[0]; if (!e) return null; usados.add('efe:' + e.t);
    const anios = new Date().getFullYear() - e.y;
    return { html: `${cab(e.c ? 'Un día como hoy en Colombia' : 'Un día como hoy', btnVer('Ver más', irSeccion('p-hoy', 'p-hoy2')), '#e6a94c')}
      <a class="cardx fd-efe" href="${esc(e.u || '/un-dia-como-hoy/')}" target="_blank" rel="noopener">${e.th ? `<span class="fd-efe-im" style="${fondo(e.th, '#e6a94c')}"></span>` : ''}<span><small>${e.y} · hace ${plural(anios, 'año')}</small><b>${esc(recorta(cap(e.t), 220))}</b></span></a>` };
  }
  function bVirales() {
    const V0 = virales().filter(x => !usados.has(x.link)), V = V0.filter(conFoto).concat(V0.filter(x => !conFoto(x))).slice(0, 6); if (V.length < 3) return null;
    V.forEach(x => usados.add(x.link));
    const a = act((b, i) => abrirLector(V[i], V, i));
    return { html: `${cab('Virales y redes', btnVer('Más en Social', irSeccion('p-social')), '#ff7eb6')}<div class="so-car fd-car">${V.map((x, i) => `<button class="fd-ct fd-v" data-fa="${a}" data-i="${i}">${capa(x, '#ff7eb6')}<span><small>${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</small><b>${esc(recorta(x.title, 95))}</b></span></button>`).join('')}</div>` };
  }
  function bMusica() {
    const i = cur.mus, M = (social && social.musica || []).slice(i * 5, i * 5 + 5); if (M.length < 3) return null; cur.mus++;
    return { unico: ocio ? 0 : 1, html: `${cab(i ? 'Más de lo que suena' : 'Lo que suena en Colombia', btnVer('Más música', irSeccion('p-social')), '#1db954')}
      <div class="cardx fd-mus">${M.map(m => `<a href="https://open.spotify.com/track/${esc(m.id)}" target="_blank" rel="noopener"><span class="fd-mus-n">${m.p}</span><span class="fd-mus-im"${m.img ? ` style="background-image:${cssUrl(m.img)}"` : ''}></span><span class="fd-ft"><b>${esc(m.t)}</b><small>${esc(m.a)}</small></span></a>`).join('')}</div>` };
  }
  function bYoutube() {
    const i = cur.yt, Y = (social && social.yt || []).slice(i * 6, i * 6 + 6); if (Y.length < 3) return null; cur.yt++;
    return { unico: ocio ? 0 : 1, html: `${cab(i ? 'Más tendencias en YouTube' : 'En YouTube Colombia', btnVer('Más en Social', irSeccion('p-social')), '#ff0033')}<div class="so-car fd-car">${Y.map(v => `<a class="fd-yt" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener"><span style="background-image:url('https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg')"><i>▶</i></span><b>${esc(recorta(v.t, 80))}</b></a>`).join('')}</div>` };
  }
  function bPlaylist() {
    const P = shuffle((social && social.playlists || []).filter(p => p.id && !usados.has('pl:' + p.id))).slice(0, 5); if (P.length < 3) return null;
    P.forEach(p => usados.add('pl:' + p.id));
    const a = act((b, i) => { const p = P[i]; metrica('feed_playlist'); abrirHoja(p.t, c => { c.innerHTML = `<iframe class="sp-emb" src="https://open.spotify.com/embed/playlist/${encodeURIComponent(p.id)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe><p class="faint" style="font-size:13px;margin-top:10px">Sin sesión en Spotify se escuchan avances de 30 segundos. <a href="https://open.spotify.com/playlist/${encodeURIComponent(p.id)}" target="_blank" rel="noopener" style="color:var(--a3)">Abrir en Spotify ↗</a></p>`; }); });
    return { html: `${cab(ocio && ocio.k === 'festivo' ? 'Música para el festivo' : 'Música para el fin de semana', btnVer('Más música', irSeccion('p-social')), '#1db954')}<div class="so-car fd-car">${P.map((p, i) => `<button class="fd-pl" data-fa="${a}" data-i="${i}"><span${p.img ? ` style="background-image:${cssUrl(p.img)}"` : ''}><em>${esc(p.g || 'Spotify')}</em><i>▶</i></span><b>${esc(p.t)}</b><small>Escuchar aquí</small></button>`).join('')}</div>` };
  }
  function bX() {
    const X = (social && social.x || []).filter(x => x.t && x.t.length < 40).slice(0, 10); if (X.length < 4) return null;
    return { unico: 1, html: `${cab('De qué se habla en X', btnVer('Más en Social', irSeccion('p-social')), '#9aa8ff')}<div class="fd-x">${X.map(x => `<a href="https://x.com/search?q=${encodeURIComponent(x.t)}" target="_blank" rel="noopener">${esc(x.t)}${x.n ? `<small>${esc(fmtN(x.n))}</small>` : ''}</a>`).join('')}</div>` };
  }
  function bTuDia() {
    const filas = [];
    if (climaUlt && ciudad) filas.push(`<span class="fd-td-ic">${ICO[climaUlt.ic] || ''}</span><span><b>${climaUlt.t}°</b> en ${esc(ciudad.nombre)} · ${esc(climaUlt.desc.toLowerCase())}</span>`);
    try { const f = proximosFestivos(hoy0(), 1)[0], d = diaN(f.d) - diaN(hoy0()); filas.push(`<span class="fd-td-ic">◆</span><span>${d === 0 ? 'Hoy es festivo' : `Festivo ${d === 1 ? 'mañana' : `en ${d} días`}`}: <b>${esc(f.n)}</b> <small>${esc(fCorta(f.d))}</small></span>`); } catch {}
    if (!filas.length) return null;
    return { unico: 1, html: `<button class="cardx fd-td" data-fa="${act(irSeccion('p-hoy'))}"><small class="fd-td-k">Tu día</small>${filas.map(f => `<span class="fd-td-f">${f}</span>`).join('')}<span class="fd-pie">Reloj, alarmas, clima y festivos <i>›</i></span></button>` };
  }
  function bDato() {
    if (!DATOS.length) return null;
    const pinta = () => esc(DATOS[cur.dato % DATOS.length]);
    const a = act(b => { cur.dato++; const p = b.closest('.fd-dato').querySelector('p'); p.classList.remove('fd-entra'); void p.offsetWidth; p.innerHTML = pinta(); p.classList.add('fd-entra'); metrica('feed_dato'); });
    const html = `<div class="cardx fd-dato"><small>¿Sabías que…?</small><p>${pinta()}</p><button class="btn" data-fa="${a}">Otro dato ↻</button></div>`;
    cur.dato++; return { html };
  }
  function bFoto() {
    const i = destacado && destacado.img; if (!i) return null;
    return { unico: 1, html: `${cab('Foto del día', '', '#5cc8ff')}<a class="fd-foto" href="${esc(i.url || '#')}" target="_blank" rel="noopener" style="${fondo(i.th, '#5cc8ff')}"><span><b>${esc(recorta(i.desc || 'Foto del día en Wikimedia Commons', 160))}</b><small>${esc(i.autor)}${i.lic ? ' · ' + esc(i.lic) : ''}</small></span></a>` };
  }
  function bVersiculo() { const h = htmlVersiculo(); return h ? { unico: 1, html: `<div data-vers>${h}</div>` } : null; }

  // v54: los otros deportes también salen en el inicio (tenis, NBA/Fórmula 1 y ciclismo)
  const aDep = id => () => { metrica('feed_ir:dep_' + id); irTab('p-deportes'); irDeporte(id); };
  const otrosFrescos = () => otros.t && Date.now() - otros.t < 6 * 36e5;
  function bTenis() {
    if (!otrosFrescos()) return null;
    const ahora = Date.now(), est = m => m.st === 'in' ? 0 : m.st === 'pre' ? 1 : 2;
    const T = otros.tenis.filter(m => pesoTenis(m) >= 1);   // v104: en el inicio solo latinos, figuras y grandes torneos
    let L = T.filter(m => m.st === 'in' || (m.st === 'pre' && new Date(m.f) - ahora < 36 * 36e5) || (m.st === 'post' && ahora - new Date(m.f) < 30 * 36e5))
      .sort((a, b) => est(a) - est(b) || pesoTenis(b) - pesoTenis(a) || (est(a) === 2 ? b.f.localeCompare(a.f) : a.f.localeCompare(b.f))).slice(0, 4);
    if (!L.length) L = T.filter(m => m.st === 'post' && ahora - new Date(m.f) < 4 * 864e5).sort((a, b) => b.f.localeCompare(a.f)).slice(0, 3);   // v70: si no hay nada hoy, los últimos resultados
    if (!L.length) return null;
    const vivos = T.filter(m => m.st === 'in').length;
    return { html: `${cab(vivos ? `Tenis · ${vivos} en vivo` : 'Tenis', btnVer('Ver tenis', aDep('tenis')), '#b5e61d')}
      <div class="cardx fd-fut" data-fa="${act(aDep('tenis'))}">${L.map(m => `<div class="fd-pt">${filaTenis(m, true)}</div>`).join('')}</div>` };
  }
  function bMasDep() {
    if (!otrosFrescos()) return null;
    const ahora = Date.now(), est = p => p.st === 'in' ? 0 : p.st === 'pre' ? 1 : 2, ventana = p => { const t = new Date(p.f).getTime(); return p.st === 'in' || (p.st === 'pre' && t - ahora < 30 * 36e5) || (p.st === 'post' && ahora - t < 16 * 36e5); };
    // v70: uno por liga (NBA, NFL, NHL, MLB) para que se vea variedad y no solo baloncesto
    const L = [['nba', 'NBA'], ['nfl', 'NFL'], ['nhl', 'NHL'], ['mlb', 'MLB']].map(([k, l]) => { const p = (otros[k] || []).filter(ventana).sort((a, b) => est(a) - est(b) || (est(a) === 2 ? b.f.localeCompare(a.f) : a.f.localeCompare(b.f)))[0]; return p ? { p, l } : null; })
      .filter(Boolean).sort((a, b) => est(a.p) - est(b.p) || a.p.f.localeCompare(b.p.f)).slice(0, 3);
    const f = otros.f1, car = f && f.ses ? f.ses.find(s => s.carrera) : null;
    let f1 = '';
    if (car && Math.abs(new Date(car.f) - ahora) < 4 * 864e5) {
      const vivoF1 = f.ses.find(s => s.st === 'in');
      f1 = `<div class="fd-f1"><small>Fórmula 1</small><b>${esc(f.n)}</b><span>${vivoF1 ? `${esc(vivoF1.tipo)} en vivo` : car.st === 'post' && car.top[0] ? `Ganó ${esc(car.top[0].n)}` : `Carrera ${esc(etiquetaDia(car.f).toLowerCase())} · ${esc(horaCorta(car.f))}`}</span></div>`;
    }
    let ufc = '';
    const ev = otros.ufc.find(e => Math.abs(new Date(e.f) - ahora) < 2 * 864e5), m = ev && ev.peleas[0];
    if (m) { const g = m.a.win ? m.a : m.b.win ? m.b : null; ufc = `<div class="fd-f1"><small>UFC</small><b>${esc(ev.n)}</b><span>${m.st === 'in' ? 'Pelea estelar en vivo' : m.st === 'post' && g ? `Pelea estelar: ganó ${esc(g.full || g.n)}` : `${esc(m.a.n)} vs. ${esc(m.b.n)} · ${esc(etiquetaDia(m.f).toLowerCase())} ${esc(horaCorta(m.f))}`}</span></div>`; }
    if (!L.length && !f1 && !ufc) return null;
    const vivos = L.filter(x => x.p.st === 'in').length;
    return { html: `${cab(vivos ? `Más deportes · ${vivos} en vivo` : 'Más deportes', btnVer('Ver más', aDep('mas')), '#ff9f43')}
      <div class="cardx fd-fut" data-fa="${act(aDep('mas'))}">${f1}${ufc}${L.map(x => `<div class="fd-pt"><small>${x.l}${x.p.st === 'pre' && etiquetaDia(x.p.f) !== 'Hoy' ? ' · ' + esc(etiquetaDia(x.p.f)) : ''}</small>${filaPartido(x.p)}</div>`).join('')}</div>` };
  }
  function bCiclismo() {
    const { en, prox } = ciclismoAhora(), c = en[0] || (prox[0] && diaN(diaLocal(prox[0].i)) - diaN(hoy0()) <= 60 ? prox[0] : null);
    const notas = itemsCat('deporte').filter(x => RE_DEP.ciclismo.test(x.title + ' ' + x.summary) && !usados.has(x.link)).slice(0, 2);
    const ult = cicRes.l.find(r => diaN(hoy0()) - diaN(diaLocal(r.f)) <= 14);   // v70: último podio si fue en las dos últimas semanas
    if (!c && !notas.length && !ult) return null;
    notas.forEach(x => usados.add(x.link));
    return { html: `${cab('Ciclismo', btnVer('Ver ciclismo', aDep('ciclismo')), '#f7b731')}
      <div class="cardx fd-cic" data-fa="${act(aDep('ciclismo'))}">${ult ? filaCic(ult) : ''}${c ? `<div class="cic on"><span class="cic-k">${en[0] ? 'EN CARRERA' : esc(faltan(c))}</span><span><b>${esc(c.n)}</b><small>${esc(c.p)} · ${esc(fechaCic(c))}</small></span></div>` : ''}
      ${notas.map(x => `<div class="fd-cn"><b>${esc(recorta(x.title, 110))}</b><small>${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</small></div>`).join('')}</div>` };
  }
  // tipo: [peso, separación mínima entre dos del mismo tipo, generador, solo una vez]
  const TIPOS = {
    tema: [6, 1, bTema], contado: [3, 99, bContado, 1], dolar: [2, 99, bDolar, 1], oro: [1.5, 99, bOro, 1], calc: [1, 99, bCalc, 1], dinero: [1, 99, bDinero, 1], futbol: [2, 99, bFutbol, 1], tenis: [2, 99, bTenis, 1], masdep: [2, 99, bMasDep, 1], ciclismo: [1, 99, bCiclismo, 1], netflix: [2, 7, bNetflix], podcast: [1.5, 6, bPodcast],
    juego: [2, 6, bJuego], efe: [2, 6, bEfe], virales: [2, 6, bVirales], musica: [1, 99, bMusica, 1], youtube: [1, 99, bYoutube, 1],
    x: [1, 99, bX, 1], playlist: [0, 5, bPlaylist], tudia: [2, 99, bTuDia, 1], dato: [1, 8, bDato], foto: [1, 99, bFoto, 1], versiculo: [1, 99, bVersiculo, 1],
  };
  // modo ocio: [multiplicador o peso nuevo, separación mínima, ¿puede repetirse?]
  const OCIO = { netflix: [3, 3, 1], podcast: [2.5, 4, 1], musica: [4, 4, 1], youtube: [4, 4, 1], playlist: [0, 5, 1], virales: [1.5, 5, 1] };
  function siguiente() {
    const n = hist.length, prev = n ? hist[n - 1].t : '', prev2 = n > 1 ? hist[n - 2].t : '';
    const fuera = new Set();
    for (let intento = 0; intento < 20; intento++) {
      const cand = [];
      for (const t in TIPOS) {
        let [peso, sep, , uno] = TIPOS[t];
        if (ocio && OCIO[t]) { const [m, s2, rep] = OCIO[t]; peso = t === 'playlist' ? 3 : peso * m; sep = s2; if (rep) uno = 0; }
        if (!(peso > 0)) continue;
        if (fuera.has(t) || t === prev || (uno && unicos.has(t))) continue;
        const ultVez = hist.map(h => h.t).lastIndexOf(t); if (ultVez >= 0 && n - ultVez <= sep) continue;
        let w = peso;
        if (t === 'tema') w = ocio ? (prev2 === 'tema' ? peso : peso * 2.5) : prev2 === 'tema' ? peso * 2 : peso * 4;       // entre semana, más o menos un bloque de noticias de cada dos
        if (ocio && t === 'netflix' && n >= 1 && n <= 4 && !hist.some(h => h.t === 'netflix')) w = 60;   // el fin de semana, una serie o película sale entre los primeros
        if (t === 'contado' && n < 3) w = n === 2 ? 999 : 4;                // "lo que todos están contando" sale entre los primeros
        if (t === 'juego' && n >= 3 && !hist.some(h => h.t === 'juego') && JG().some(x => x.nuevo && !usados.has('jg:' + x.a))) w = n >= 5 ? 999 : peso * 4;   // un juego nuevo sale pronto, hacia el bloque 5
        cand.push([t, w]);
      }
      if (!cand.length) return null;
      let r = Math.random() * cand.reduce((s, x) => s + x[1], 0), t = cand[0][0];
      for (const [k, w] of cand) { if ((r -= w) <= 0) { t = k; break; } }
      let b = null; try { b = TIPOS[t][2](); } catch { b = null; }
      if (!b) { fuera.add(t); continue; }
      if (TIPOS[t][3]) unicos.add(t);
      return { t, ...b };
    }
    return null;
  }
  const verEntrar = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('fd-in'); verEntrar.unobserve(x.target); } }), { root: scroller, rootMargin: '0px 0px -8% 0px' });
  function cargarMas(k) {
    if (terminado || !noti) return;
    for (let i = 0; i < k; i++) {
      if (hist.length >= MAX) { terminar(); return; }
      const b = siguiente(); if (!b) { terminar(); return; }
      hist.push({ t: b.t, c: b.c });
      const sec = document.createElement('section'); sec.className = 'fd-b' + (quieto ? ' fd-in' : ''); sec.dataset.t = b.t; sec.innerHTML = b.html;
      lista.appendChild(sec);
      if (b.luego) try { b.luego(); } catch {}
      $$('.so-car', sec).forEach(c => marcarDesliza(c));
      if (!quieto) verEntrar.observe(sec);
    }
  }
  function terminar() {
    if (terminado) return; terminado = true; cola.hidden = true;
    const ir = id => act(irSeccion(id));
    const fin = document.createElement('section'); fin.className = 'fd-b fd-in fd-final';
    fin.innerHTML = `<b>Estás al día.</b><span>Vuelve en un rato: esto se mezcla distinto cada vez que entras.</span>
      <div class="fd-atajos"><button data-fa="${ir('p-finanzas')}">Finanzas</button><button data-fa="${ir('p-deportes')}">Deportes</button><button data-fa="${ir('p-social')}">Social</button><button data-fa="${ir('p-hoy')}">Tu día</button><button data-fa="${ir('p-juegos')}">Juegos</button></div>
      <button class="btn pri" data-fa="${act(() => scroller.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }))}">Volver arriba</button>`;
    lista.appendChild(fin);
  }
  // Carga más cuando el final se acerca; si después de cargar sigue cerca (pantalla alta), carga otra tanda.
  function cerca() { if (terminado || !raiz.offsetParent) return false; const r = cola.getBoundingClientRect(), sr = scroller.getBoundingClientRect(); return r.top < sr.bottom + 1400; }
  function alimentar() { let v = 0; while (cerca() && v++ < 4) cargarMas(3); }
  new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) alimentar(); }, { root: scroller, rootMargin: '0px 0px 1400px 0px' }).observe(cola);
  function rehacer() {
    if (tabActual === 'p-noticias' && scroller.scrollTop > 200) return false;
    empezar(); lista.innerHTML = ''; cola.hidden = false; cargarMas(3); requestAnimationFrame(alimentar); return true;
  }
  const verPend = () => { if (pend && (tabActual !== 'p-noticias' || scroller.scrollTop <= 200)) rehacer(); };
  scroller.addEventListener('scroll', verPend, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) verPend(); });
  document.addEventListener('tab', e => { if (e.detail === 'p-noticias') { verPend(); requestAnimationFrame(alimentar); } });
  raiz.addEventListener('click', e => {
    const b = e.target.closest('[data-fa]'); if (!b || !raiz.contains(b)) return;
    const f = acc[+b.dataset.fa]; if (f) f(b, +(b.dataset.i || 0));
  });
  return {
    // v127: el scroll se armaba con lo guardado en el teléfono al abrir y nunca se rehacía cuando llegaban las
    // noticias nuevas del servidor. Ahora, si el scroll quedó armado con datos más viejos que los que hay, se rehace
    // (o queda pendiente hasta que la persona vuelva arriba, para no moverle lo que está leyendo).
    datos() {
      if (hist.length && RED.notiT > baseT + 60e3) { if (rehacer()) return; pend = true; }
      if (terminado && hist.length < MAX) { terminado = false; cola.hidden = false; const f = lista.querySelector('.fd-final'); if (f) f.remove(); }
      if (!hist.length) cargarMas(3); requestAnimationFrame(alimentar);
    },
    reiniciar() { return rehacer(); },
    // v126: los bloques de deportes ya puestos en el scroll se vuelven a armar con los datos de ahora.
    // Antes se pintaban una sola vez y un partido terminado seguía "EN VIVO" en el inicio.
    refrescarDep() {
      for (const sec of lista.querySelectorAll('section.fd-b[data-t="futbol"], section.fd-b[data-t="tenis"], section.fd-b[data-t="masdep"]')) {
        let b = null; try { b = TIPOS[sec.dataset.t][2](); } catch { b = null; }
        if (!b) { sec.hidden = true; continue; }
        sec.hidden = false; sec.innerHTML = b.html; if (b.luego) try { b.luego(); } catch {}
      }
    },
  };
})();

{ const cn = store.get('cacheNoti', null); if (cn && Date.now() - cn.t < 7 * 864e5) { RED.notiT = cn.t; try { aplicarNoti(deFeeds(cn.f)); } catch {} } }
/* ---------- sin señal ---------- */
function pintarSinRed() {
  const el = $('#sinRed'); if (!el) return;
  const off = sinSenal(); el.hidden = !off; if (!off) return;
  const t = RED.notiT ? new Date(RED.notiT) : null;
  const hora = t ? t.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) : '';
  const cuando = !t ? '' : ymd(t) === ymd(new Date()) ? `de hoy, ${hora}` : ymd(t) === ymd(addD(hoy0(), -1)) ? `de ayer, ${hora}` : `del ${fCorta(t)}, ${hora}`;
  const frase = t ? `Estás viendo lo guardado ${cuando}` : 'Todavía no hay noticias guardadas';
  el.innerHTML = `<span><b>Sin conexión.</b> ${esc(frase)}${/\.$/.test(frase) ? '' : '.'} Los juegos y herramientas funcionan igual.</span>`;
}
addEventListener('offline', pintarSinRed);
addEventListener('online', () => {   // volvió la señal: se actualiza todo sin recargar
  RED.caida = false; pintarSinRed();
  try { cargarNoticias(); cargarFinanzas(); cargarSocial(); cargarDeportes(true); cargarClima(); cargarIndicadores(); cargarVersiculo(); if (!destacado) cargarDestacado(); } catch {}
});
pintarSinRed();
try { saneaOtros(); } catch {}   // v126: lo guardado en el teléfono pasa por la regla del "en vivo" antes de pintarse
try { armaDep(); if (Object.keys(depDatos.ligas).length) pintarDeportes(); else depDatos = null; } catch { depDatos = null; }
setInterval(() => { if (!document.hidden) revisarVivos(); }, 60e3);
document.addEventListener('tab', e => { if (e.detail === 'p-finanzas' && typeof pintarGrafico === 'function') try { pintarGrafico(); } catch {} });
cargarClima(); cargarFinanzas(); cargarNoticias(); cargarDestacado(); cargarDeportes(); cargarIndicadores(); pintarMiEq(); pintarResumen(); cargarSocial(); cargarVersiculo();
if (tabActual === 'p-juegos') abrirJuegosTab();
setInterval(cargarFinanzas, 60 * 60e3);
setInterval(cargarClima, 30 * 60e3);
setInterval(cargarNoticias, 15 * 60e3);
(function refrescoDep() {
  const t = Date.now(), ps = depDatos ? Object.values(depDatos.ligas).flat() : [];
  let vivo = ps.some(p => p.st === 'in'); try { vivo = vivo || vivosOtros() > 0; } catch {}
  const pronto = ps.some(p => p.st === 'pre' && Math.abs(new Date(p.f) - t) < 20 * 60e3);
  setTimeout(() => { (document.hidden ? Promise.resolve() : cargarDeportes(true)).finally(refrescoDep); }, vivo || pronto ? 60e3 : 5 * 60e3);
})();
window.__appOk = true; try { sessionStorage.removeItem('portal:reparado'); $('#falla').hidden = true; } catch {}

/* ---------- v63 · cada sección abre en su categoría principal ----------
   Al entrar a una sección (o volver a la app) se ve su pestaña principal, no la última que se usó:
   Noticias en Destacadas, Deportes en Fútbol, Finanzas en Dólar 1M, Social en "Para hoy" y podcasts más escuchados. */
document.addEventListener('tab', e => {
  const id = e.detail;
  try { labModo = 'neto'; } catch {}
  try {
    if (id === 'p-noticias' && catActual !== 'destacadas') elegirCat('destacadas');
    if (id === 'p-deportes') {
      const b = $('#dDep'); if (b) b.classList.remove('fijo');
      depLiga = 'hoy'; depVista = 'prox';
      const notCambio = depNot !== 'nac'; depNot = 'nac'; $$('#dNotSeg button').forEach(x => x.classList.toggle('on', x.dataset.n === 'nac'));
      if (depDep !== 'futbol') irDeporte('futbol'); else { pintarDeportes(); if (notCambio) mazoDep.cargar(); }
      if (b) b.scrollLeft = 0;
    }
    if (id === 'p-social') {
      if (nfLista !== 'hoy') { nfLista = 'hoy'; if (social) pintarNetflix(social); }
      if (podLista !== 'top') { podLista = 'top'; if (social) pintarPodcasts(social); }
      $$('#sNf .so-car, #sPod .so-car').forEach(c => { c.scrollLeft = 0; });
    }
  } catch {}
});
