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
  blu:           { n: 'Blu Radio',        u: 'https://www.bluradio.com/content-sitemap-latest.xml' },
  nuevosiglo:    { n: 'El Nuevo Siglo',   u: 'https://www.elnuevosiglo.com.co/rss.xml' },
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
  valora:        { n: 'Valora Analitik',  u: 'https://www.valoraanalitik.com/feed/' },
  semanaeco:     { n: 'Semana',           u: 'https://www.semana.com/arc/outboundfeeds/rss/category/economia/?outputType=xml' },
  semanadep:     { n: 'Semana',           u: 'https://www.semana.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml' },
  genbeta:       { n: 'Genbeta',          u: 'https://www.genbeta.com/feedburner.xml' },
  tiempotec:     { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/tecnosfera_novedades-tecnologia.xml' },
  xatakaredes:   { n: 'Xataka',           u: 'https://www.xataka.com/tag/redes-sociales/rss2.xml' },
  pubentre:      { n: 'Publimetro',       u: 'https://www.publimetro.co/arc/outboundfeeds/rss/category/entretenimiento/?outputType=xml' },
  infovir:       { n: 'Infobae',          u: 'https://www.infobae.com/arc/outboundfeeds/rss/category/virales/?outputType=xml' },
  colombtend:    { n: 'El Colombiano',    u: 'https://www.elcolombiano.com/rss/tendencias.xml' },
  infotend:      { n: 'Infobae',          u: 'https://www.infobae.com/arc/outboundfeeds/rss/category/tendencias/?outputType=xml' },
  heraldotend:   { n: 'El Heraldo',       u: 'https://www.elheraldo.co/arc/outboundfeeds/rss/category/tendencias/?outputType=xml' },
  minuentre:     { n: 'Minuto30',         u: 'https://www.minuto30.com/entretenimiento/feed/' },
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
  { id: 'colombia',    n: 'Colombia',    f: ['eltiempo', 'semana', 'espectador', 'caracoltv', 'rcn', 'blu', 'nuevosiglo', 'caracolradio', 'infobaecol', 'colombiano', 'heraldo', 'elpaiscali', 'silla', 'orillas', 'vanguardia', 'pubnoti', 'minutotreinta', 'occidente', 'radional'] },
  { id: 'mundo',       n: 'Mundo',       f: ['bbc', 'elpais', 'elpaisint', 'cnn', 'dw', 'francia', 'infobaeam', 'elmundo', 'europapress', 'eltmundo', 'colombmundo', 'eltlatam', 'infobaelat', 'lanacion', 'clarin', 'universalmx', 'latercera', 'eluniverso'] },
  { id: 'deporte',     n: 'Deporte',     f: ['eltiempodep', 'eltdepfut', 'semanadep', 'md', 'marca', 'elpdep', 'ascol', 'heraldodep', 'vanguardiadep', 'pubdep', 'astenis', 'mdtenis'] },
  { id: 'farandula',   n: 'Farándula',   f: ['semgente', 'm20gente', 'elpgente', 'elptv', 'eltentret'] },
  { id: 'cine',        n: 'Cine',        f: ['eltcine', 'espinof', 'cinemania'] },
  { id: 'tecnologia',  n: 'Tecnología',  f: ['xataka', 'elpaistec', 'tecnosfera', 'tiempotec', 'genbeta'] },
  { id: 'ia',          n: 'IA',          f: ['xatakaia', 'elpaisia', 'wwwhatia'] },
  { id: 'ciencia',     n: 'Ciencia',     f: ['elpaiscien', 'bbccien', 'nasa'] },
  { id: 'salud',       n: 'Salud',       f: ['eltiemposalud', 'bbcsalud', 'elpaissalud'] },
  { id: 'finanzas',    n: 'Finanzas',    f: ['larepublica', 'portafolio', 'valora', 'semanaeco', 'elpaiseco', 'colombneg'] },
  { id: 'geopolitica', n: 'Geopolítica', f: ['eom'] },
  { id: 'social',      n: 'Redes',       f: ['colombtend', 'infovir', 'pubentre', 'xatakaredes', 'infotend', 'heraldotend', 'minuentre'], oculta: true },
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
  set(k, v) { try { localStorage.setItem('portal:' + k, JSON.stringify(v)); } catch (e) { fallo(e); } },
  del(k) { try { localStorage.removeItem('portal:' + k); } catch (e) { fallo(e); } },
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
  try { history.pushState({ hoja: hojas.length }, ''); } catch (e) { fallo(e); }
  render(cuerpo, el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  return cuerpo;
}
function quitarHoja() {
  const h = hojas.pop(); if (!h) return;
  try { h.alCerrar && h.alCerrar(); } catch (e) { fallo(e); }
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
  try { if (!navigator.sendBeacon || !navigator.sendBeacon('m.php', new Blob([body], { type: 'text/plain' }))) fetch('m.php', { method: 'POST', body, keepalive: true }).catch(() => {}); } catch { /* sin red: se pierde este envío */ }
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
  } catch { /* nunca falla quien reporta */ }
}
/* v131: los errores que el código atrapa a propósito (para que una sección que falla no tumbe las demás) antes se
   perdían en silencio: la sección se quedaba mostrando lo viejo y nadie se enteraba. Ahora se siguen atrapando, pero
   se reportan al panel con fallo(e). Se ignoran los que son normales en un teléfono (sin espacio, sin permiso, cancelado). */
const FALLO_NORMAL = /^(QuotaExceededError|SecurityError|AbortError|NotAllowedError|NotSupportedError|InvalidStateError|DataCloneError|NotFoundError)$/;
function fallo(e) {
  try {
    if (!e || FALLO_NORMAL.test(e.name || '') || (e.name === 'TypeError' && /fetch|network|Load failed/i.test(e.message || ''))) return;   // sin señal también es normal
    const lugar = String(e.stack || '').split('\n').find(l => /\.js/.test(l)) || '', m = lugar.match(/([^/(\s]+\.js[^:)]*):(\d+):(\d+)/);
    anotarError('Atrapado: ' + (e.message || e), m ? m[1] : '', m ? +m[2] : 0, m ? +m[3] : 0);
  } catch { /* nunca falla quien reporta */ }
}
addEventListener('error', e => { if (e && e.message) anotarError(e.message, e.filename, e.lineno, e.colno); });
addEventListener('unhandledrejection', e => { const r = e && e.reason; if (r && r.name === 'AbortError') return; anotarError('Promesa: ' + (r && (r.message || r) || '?'), (r && r.stack || '').split('\n')[1] || '', 0, 0); });
addEventListener('appinstalled', () => metrica('instalada'));
metrica('visita'); if (matchMedia('(display-mode: standalone)').matches) metrica('modo_app');

