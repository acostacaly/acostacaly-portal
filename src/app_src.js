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
};
const CATS = [
  { id: 'destacadas',  n: 'Destacadas' },
  { id: 'colombia',    n: 'Colombia',    f: ['eltiempo', 'semana'] },
  { id: 'mundo',       n: 'Mundo',       f: ['bbc', 'elpais', 'elpaisint'] },
  { id: 'deporte',     n: 'Deporte',     f: ['eltiempodep', 'eltdepfut', 'md', 'marca', 'elpdep'] },
  { id: 'farandula',   n: 'Farándula',   f: ['semgente', 'm20gente', 'elpgente', 'elptv', 'eltentret'] },
  { id: 'cine',        n: 'Cine',        f: ['eltcine', 'espinof', 'cinemania'] },
  { id: 'tecnologia',  n: 'Tecnología',  f: ['xataka', 'elpaistec', 'tecnosfera'] },
  { id: 'ia',          n: 'IA',          f: ['xatakaia', 'elpaisia', 'wwwhatia'] },
  { id: 'ciencia',     n: 'Ciencia',     f: ['elpaiscien', 'bbccien', 'nasa'] },
  { id: 'salud',       n: 'Salud',       f: ['eltiemposalud', 'bbcsalud', 'elpaissalud'] },
  { id: 'finanzas',    n: 'Finanzas',    f: ['larepublica', 'portafolio', 'elpaiseco'] },
  { id: 'geopolitica', n: 'Geopolítica', f: ['eom'] },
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
const MET = { id: store.get('mid', null), q: [], t0: performance.now() };
if (!MET.id) { MET.id = Math.random().toString(36).slice(2, 12); store.set('mid', MET.id); store.set('mid0', ymd(new Date())); }
function metrica(ev, v) { MET.q.push(v === undefined ? ev : [ev, Math.round(v)]); if (MET.q.length >= 40) enviarMet(); }
function enviarMet() {
  if (!MET.q.length || !location.protocol.startsWith('http')) return;
  const body = JSON.stringify({ id: MET.id, d0: store.get('mid0', ''), ev: MET.q.splice(0) });
  try { if (!navigator.sendBeacon || !navigator.sendBeacon('m.php', new Blob([body], { type: 'text/plain' }))) fetch('m.php', { method: 'POST', body, keepalive: true }).catch(() => {}); } catch {}
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') enviarMet(); });
setInterval(enviarMet, 30e3);
addEventListener('error', () => metrica('error_js'));
addEventListener('appinstalled', () => metrica('instalada'));
metrica('visita'); if (matchMedia('(display-mode: standalone)').matches) metrica('modo_app');

/* =========================================================
   MENÚ Y PÁGINAS
   ========================================================= */
const scroller = $('#bloques');
document.documentElement.classList.add('tabs');
const TAB_HASH = { 'p-noticias': 'noticias', 'p-finanzas': 'finanzas', 'p-deportes': 'deportes', 'p-hoy': 'hoy', 'p-juegos': 'juegos' };
let tabActual = '';
function irTab(id, sub) {
  if (!TAB_HASH[id]) id = 'p-noticias';
  const cambio = id !== tabActual; tabActual = id;
  if (cambio) {
    $$('.pag').forEach(p => p.classList.toggle('vis', p.dataset.menu === id));
    $$('#menu button[data-ir]').forEach(b => b.classList.toggle('on', b.dataset.ir === id));
    scroller.scrollTop = 0;
    try { history.replaceState(history.state, '', id === 'p-noticias' ? location.pathname + location.search : '#' + TAB_HASH[id]); } catch {}
    metrica('tab:' + TAB_HASH[id]);
    document.dispatchEvent(new CustomEvent('tab', { detail: id }));
  }
  const p = sub && document.getElementById(sub);
  if (p && p.dataset.menu === id && p !== $('.pag.vis')) requestAnimationFrame(() => scroller.scrollTo({ top: scroller.scrollTop + p.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 6, behavior: 'smooth' }));
}
function irA(p) { irTab(p.dataset.menu, p.id); }
$('#menu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.mas) return abrirMas();
  if (b.dataset.ir === tabActual) { scroller.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  irTab(b.dataset.ir);
});
{ const h = location.hash.slice(1), id = Object.keys(TAB_HASH).find(k => TAB_HASH[k] === h); irTab(id || 'p-noticias'); }

/* ---------- tema / instalar ---------- */
function ponerTema(t) { document.documentElement.dataset.theme = t; store.set('tema', t); $('meta[name=theme-color]').content = t === 'dark' ? '#0e0e0c' : '#f4f2ec'; }
ponerTema(document.documentElement.dataset.theme || 'dark');
let promptInstalar = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptInstalar = e; });
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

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
  $('#tHora').textContent = `${hh} ${ap}`;
  $('#hH').textContent = hh; $('#hS').textContent = pad(now.getSeconds()); $('#hAp').textContent = ap;
  if (ymd(now) !== ultimoDia) {
    const primera = !ultimoDia; ultimoDia = ymd(now);
    const total = diaN(new Date(y + 1, 0, 1)) - diaN(new Date(y, 0, 1)), doy = diaN(now) - diaN(new Date(y, 0, 1)) + 1;
    $('#hFecha').textContent = cap(now.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    $('#hDatos').innerHTML = `<span>Día <b>${doy}</b> de ${total}</span><span>Semana <b>${semanaISO(now)}</b></span><span>Faltan <b>${total - doy}</b> días para ${y + 1}</span><span><b>${Math.round(doy / total * 100)} %</b> del año</span>`;
    $('#hProg').style.width = (doy / total * 100).toFixed(1) + '%';
    pintarFestivo(); pintarCielo(); pintarRetoCard(); pintarCinta();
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
    <button class="link-b" id="verCal">Calendario y todos los festivos ${IC.flecha}</button>`;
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
      <button class="btn-lg" id="ciuGeo" style="margin-top:10px">Usar mi ubicación</button>${ciudad ? '<button class="sec" id="ciuCaps" style="margin-top:6px;width:100%">Volver al clima de las capitales</button>' : ''}<div id="ciuRes" style="margin-top:8px"></div>`;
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
let catActual = store.get('cat', 'destacadas'); if (!CATS.some(c => c.id === catActual)) catActual = 'destacadas';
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
const conCats = (feed, x) => { const c = clasificar(feed, x); x.cats = c; x.cat = c[0]; return x; };
const deFeeds = feeds => { const out = {}; for (const k in feeds) if (FEEDS[k]) out[k] = feeds[k].map(x => conCats(k, normaliza(k, x))); return out; };
function guardarCacheNoti(feeds) {
  const c = {}; for (const k in feeds) c[k] = feeds[k].slice(0, 14).map(x => ({ title: x.title, link: x.link, date: x.date, image: x.image, summary: String(x.summary || '').slice(0, 260) }));
  store.set('cacheNoti', { t: Date.now(), f: c });
}
async function cargarNoticias() {
  let porFeed = null;
  if (location.protocol.startsWith('http')) {
    try { const j = await getJSON('noticias.php?todo=1', 25000); if (j.feeds) { porFeed = deFeeds(j.feeds); guardarCacheNoti(j.feeds); } } catch {}
  }
  if (!porFeed) {   // respaldo sin servidor: rss2json
    porFeed = {};
    await Promise.allSettled(Object.keys(FEEDS).map(async k => {
      const j = await getJSON('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(FEEDS[k].u), 10000);
      if (j.status !== 'ok') return;
      porFeed[k] = j.items.map(x => conCats(k, normaliza(k, { title: limpiaTxt(x.title), link: x.link, date: x.pubDate ? x.pubDate.replace(' ', 'T') + 'Z' : null,
        image: x.thumbnail || (x.enclosure && x.enclosure.link && !/audio|video/.test(x.enclosure.type || '') ? x.enclosure.link : '') || primeraImg(x.description) || primeraImg(x.content),
        summary: recorta(limpiaTxt(x.description || x.content), 320) })));
    }));
  }
  aplicarNoti(porFeed);
}
function aplicarNoti(porFeed) {
  noti = porFeed; todasNotas = Object.values(noti).flat();
  try { agrupar(); pintarMasContado(); } catch {}
  if (!MET.ttfc && todasNotas.length) { MET.ttfc = 1; metrica('ttfc', performance.now() - MET.t0); }
  armarCola(); if (mazoDep) mazoDep.cargar(); if (typeof pintarDepNoticias === 'function') pintarDepNoticias(); pintarFinNotis(); pintarCinta(); if (abrirTitulares.repinta) abrirTitulares.repinta();
}
let todasNotas = [];
function itemsCat(id) {
  if (!noti) return [];
  const vist = new Set(), out = [];
  const gVis = new Set();
  const add = x => { if (!x.title || !x.link || vist.has(x.link)) return; const g = grupoDe.get(x.link); if (g && gVis.has(g)) return; if (g) gVis.add(g); vist.add(x.link); out.push(x); };
  const deCat = c => todasNotas.filter(x => x.cats && x.cats.includes(c)).sort((a, b) => (b.date || 0) - (a.date || 0));
  if (id === 'destacadas') {
    CATS.filter(c => c.f && c.id !== 'geopolitica').forEach(c => deCat(c.id).filter(x => x.image && x.cat === c.id).slice(0, 2).forEach(x => add({ ...x, cat: c.id })));
  } else deCat(id).forEach(x => add({ ...x, cat: id }));
  return out.sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, id === 'destacadas' ? 26 : 40);
}
function pintarCats() {
  $('#cats').innerHTML = CATS.map(c => `<button data-c="${c.id}" class="${c.id === catActual ? 'on' : ''}">${c.n}</button>`).join('');
}
$('#cats').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.c === catActual) return;
  catActual = b.dataset.c; store.set('cat', catActual);
  $$('#cats button').forEach(x => x.classList.toggle('on', x === b));
  b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  armarCola();
});
/* ---------- Clasificador de temas: evita que se cuelen noticias de otra categoría ---------- */
const GENERALES = new Set(['eltiempo', 'semana', 'bbc', 'elpais', 'elpaisint', 'larepublica', 'eltentret']);
const TEMAS = {
  deporte: ['futbol', 'futbolista', 'gol', 'goles', 'golazo', 'liga betplay', 'dimayor', 'seleccion colombia', 'champions', 'libertadores', 'sudamericana', 'premier league', 'laliga', 'la liga', 'bundesliga', 'serie a de italia', 'tenis', 'tenista', 'ciclismo', 'ciclista', 'tour de francia', 'giro de italia', 'nba', 'formula 1', 'f1', 'gran premio', 'mundial de clubes', 'eliminatorias', 'millonarios', 'atletico nacional', 'america de cali', 'junior de barranquilla', 'independiente santa fe', 'deportivo cali', 'real madrid', 'fc barcelona', 'barca', 'atletico de madrid', 'manchester', 'liverpool', 'chelsea', 'arsenal', 'juventus', 'psg', 'bayern', 'messi', 'cristiano ronaldo', 'mbappe', 'james rodriguez', 'luis diaz', 'egan bernal', 'entrenador', 'director tecnico', 'fichaje', 'delantero', 'arquero', 'portero', 'mediocampista', 'estadio', 'hinchas', 'medalla de oro', 'juegos olimpicos', 'boxeo', 'ufc', 'beisbol', 'mlb', 'nfl', 'atletismo', 'patinaje'],
  farandula: ['farandula', 'actriz', 'cantante', 'reality', 'influencer', 'influenciadora', 'celebridad', 'famosa', 'famoso', 'presentadora', 'presentador', 'boda', 'divorcio', 'romance', 'shakira', 'karol g', 'j balvin', 'maluma', 'feid', 'bad bunny', 'kardashian', 'taylor swift', 'princesa', 'reina letizia', 'familia real', 'alfombra roja', 'telenovela', 'protagonista', 'concierto', 'gira', 'grammy', 'latin grammy', 'videoclip', 'rapero', 'reggaeton', 'miss universo', 'la casa de los famosos'],
  cine: ['pelicula', 'peliculas', 'cine', 'cineasta', 'estreno', 'estrenos', 'taquilla', 'netflix', 'hbo', 'disney+', 'prime video', 'apple tv', 'trailer', 'oscar', 'premios oscar', 'globos de oro', 'cannes', 'festival de cine', 'director de cine', 'saga', 'secuela', 'marvel', 'star wars', 'documental', 'episodio', 'showrunner', 'anime', 'serie de television', 'miniserie', 'reparto', 'guion'],
  tecnologia: ['tecnologia', 'tecnologica', 'iphone', 'android', 'smartphone', 'apple', 'samsung', 'xiaomi', 'microsoft', 'windows', 'software', 'ciberseguridad', 'hacker', 'hackers', 'ciberataque', 'videojuego', 'videojuegos', 'consola', 'playstation', 'xbox', 'nintendo', 'redes sociales', 'whatsapp', 'tiktok', 'instagram', 'chip', 'chips', 'semiconductores', 'gadget', 'portatil', 'robot', 'startup', 'elon musk', 'spacex', 'tesla'],
  ia: ['inteligencia artificial', 'ia', 'chatgpt', 'openai', 'gemini', 'claude', 'anthropic', 'copilot', 'llm', 'modelo de lenguaje', 'modelos de lenguaje', 'ia generativa', 'deepseek', 'nvidia', 'aprendizaje automatico', 'machine learning', 'agentes de ia', 'sam altman'],
  ciencia: ['cientificos', 'cientifico', 'investigadores', 'estudio revela', 'nasa', 'telescopio', 'astronomia', 'astronomos', 'planeta', 'galaxia', 'asteroide', 'fosil', 'fosiles', 'especie', 'especies', 'dinosaurio', 'evolucion', 'genetica', 'adn', 'fisica', 'quimica', 'biologia', 'oceano', 'glaciar', 'cambio climatico', 'volcan', 'arqueologos', 'arqueologia'],
  salud: ['salud', 'medico', 'medicos', 'medica', 'hospital', 'clinica', 'enfermedad', 'enfermedades', 'cancer', 'vacuna', 'vacunacion', 'eps', 'paciente', 'pacientes', 'diabetes', 'virus', 'dengue', 'nutricion', 'dieta', 'obesidad', 'cardiaco', 'colesterol', 'ansiedad', 'depresion', 'salud mental', 'sintomas', 'tratamiento', 'medicamento', 'medicamentos', 'pandemia'],
  finanzas: ['dolar', 'peso colombiano', 'inflacion', 'banco de la republica', 'tasas de interes', 'tasa de interes', 'bolsa de valores', 'economia', 'economico', 'economica', 'pib', 'impuestos', 'reforma tributaria', 'petroleo', 'ecopetrol', 'mercados', 'inversion', 'inversionistas', 'credito', 'bancos', 'banca', 'empresas', 'exportaciones', 'aranceles', 'desempleo', 'salario minimo', 'presupuesto', 'deuda', 'bitcoin', 'criptomonedas'],
  geopolitica: ['otan', 'guerra', 'ucrania', 'rusia', 'putin', 'zelenski', 'china', 'xi jinping', 'taiwan', 'aranceles', 'sanciones', 'diplomacia', 'diplomatico', 'onu', 'consejo de seguridad', 'gaza', 'israel', 'hamas', 'iran', 'corea del norte', 'cumbre', 'trump', 'casa blanca', 'union europea', 'bruselas', 'migrantes', 'tratado'],
};
const _norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const _esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TEMAS_RE = Object.fromEntries(Object.entries(TEMAS).map(([k, l]) => [k, new RegExp('(^|[^a-z0-9])(' + l.map(_esc).join('|') + ')(?=$|[^a-z0-9])', 'g')]));
function puntajes(x) {
  const t = _norm(x.title), s = _norm(x.summary), out = {};
  for (const k in TEMAS_RE) out[k] = ((t.match(TEMAS_RE[k]) || []).length * 2) + (s.match(TEMAS_RE[k]) || []).length;
  return out;
}
function clasificar(feed, x) {
  const def = catDeFeed[feed], p = puntajes(x), cats = new Set();
  let best = null; for (const k in p) if (k !== def && (!best || p[k] > p[best])) best = k;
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

/* ---------- Mazo de tarjetas reutilizable (inicio y deportes) ----------
   Deslizar a la izquierda → siguiente noticia. Deslizar a la derecha → la anterior. */
function crearMazo({ el, cont, bPrev, bNext, bGuar, bAbrir, lista, nombre, clave }) {
  const M = { items: [], pos: 0 };
  let volando = false, tocado = false;
  const tarj = (x, k) => {
    const img = x.image ? `<div class="tarj-img" style="background-image:${cssUrl(x.image)}"><span class="tarj-cat">${esc(nomCat(x.cat))}</span></div>`
      : `<div class="tarj-img sin"><span class="tarj-cat">${esc(nomCat(x.cat))}</span><span>${esc(x.src.charAt(0))}</span></div>`;
    return `<article class="tarj" data-k="${k}">${img}<div class="tarj-txt"><div class="tarj-meta">${esc(x.src)}${x.date ? ` · <span class="hace">${esc(hace(x.date))}</span>` : ''}</div><h3>${esc(x.title)}</h3>${x.summary ? `<p>${esc(x.summary)}</p>` : ''}</div>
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
      el.innerHTML = `<div class="mazo-vacio"><h3>${M.items.length ? 'Estás al día' : 'Sin noticias por ahora'}</h3><p>${M.items.length ? `Ya pasaste todas las noticias de ${esc(nombre())}.` : 'Intenta de nuevo en unos minutos.'}</p>
        ${M.items.length ? '<button class="btn" data-rever>Volver al inicio</button>' : ''}</div>`;
      const r = el.querySelector('[data-rever]'); if (r) r.onclick = () => { M.pos = 0; M.pintar(); };
      contador(); return;
    }
    el.innerHTML = rest.map((x, i) => tarj(x, i)).reverse().join('');
    const top = el.querySelector('.tarj[data-k="0"]');
    if (entra) { top.classList.add('entra'); requestAnimationFrame(() => requestAnimationFrame(() => top.classList.remove('entra'))); }
    activar(top); contador(); pista();
  };
  M.cargar = () => {
    const items = lista();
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
      const nueva = M.items[M.pos + 2];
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
  if (bNext) bNext.onclick = () => M.sig();
  if (bPrev) bPrev.onclick = () => M.ant();
  if (bAbrir) bAbrir.onclick = () => { const x = M.items[M.pos]; if (x) abrirLector(x, M.items, M.pos); };
  if (bGuar) bGuar.onclick = () => { const x = M.items[M.pos]; if (!x) return; alternarGuardada(x); tocado = true; marcaGuar(); };
  return M;
}

let mazoDep = null;
const mazoIni = crearMazo({ el: $('#mazo'), cont: $('#nCont'), bPrev: $('#nPrev'), bNext: $('#nNext'), bGuar: $('#nGuar'), bAbrir: $('#nAbrir'),
  lista: () => itemsCat(catActual), nombre: () => nomCat(catActual), clave: 'ini' });
function armarCola() { mazoIni.cargar(); }
function pintarMazo() { mazoIni.pintar(); }
$('#nTodos').onclick = () => abrirTitulares(catActual === 'destacadas' ? 'todas' : catActual);
/* ---------- Lector y lista de titulares (v4) ---------- */
let leidas = store.get('leidas', {});
(() => { const lim = Date.now() - 10 * 864e5; for (const k in leidas) if (leidas[k] < lim) delete leidas[k]; store.set('leidas', leidas); })();
const marcarLeida = x => { leidas[x.link] = Date.now(); store.set('leidas', leidas); };
const esGuardada = x => guardadas.some(z => z.link === x.link);
function alternarGuardada(x) {
  const ya = esGuardada(x);
  guardadas = ya ? guardadas.filter(z => z.link !== x.link) : [x, ...guardadas].slice(0, 80);
  store.set('guardadas', guardadas); toast(ya ? 'Quitada de guardadas' : 'Guardada');
  return !ya;
}
const COLCAT = { colombia: '#ff9a5c', mundo: '#5cc8ff', deporte: '#ff4757', farandula: '#ff7eb6', cine: '#b89cff', tecnologia: '#9aa8ff', ia: '#34e0b4', ciencia: '#22d3ee', salud: '#7be495', finanzas: '#2dd4bf', geopolitica: '#a3aec2' };
const dominio = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const favUrl = u => { const d = dominio(u); return d ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=64` : ''; };
const normTxt = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function imgNota(x, clase) {
  const c = COLCAT[x.cat] || '#7f7c72';
  const ph = `<span class="ph" style="--c:${c}">${esc((nomCat(x.cat) || x.src || '·').slice(0, 2))}</span>`;
  if (!x.image) return `<div class="${clase} sin">${ph}</div>`;
  return `<div class="${clase}">${ph}<img loading="lazy" decoding="async" alt="" src="${esc(x.image)}" onload="this.classList.add('ok')" onerror="this.remove()"></div>`;
}
const metaNota = (x, nuevo) => `<span class="fuente"><img alt="" src="${esc(favUrl(x.link))}" onerror="this.remove()">${esc(x.src)}</span>${x.date ? `<span>·</span><span class="hace">${esc(hace(x.date))}</span>` : ''}${nuevo ? '<i class="nuevo">Nuevo</i>' : ''}`;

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
        ${x.summary ? `<p>${esc(x.summary)}</p>` : ''}
        <div class="acc2"><a class="btn-lg pri" href="${esc(x.link)}" target="_blank" rel="noopener">Leer completa ${IC.flecha}</a>
          <button class="btn-lg ico" id="lGuar" aria-label="Guardar">${esGuardada(x) ? IC.guardado : IC.guardar}</button>
          <button class="btn-lg ico wa" id="lWa" aria-label="Compartir por WhatsApp">${IC_WA}</button>
          <button class="btn-lg ico" id="lComp" aria-label="Compartir">${IC.compartir}</button></div>
        <div class="aviso">Resumen publicado por ${esc(x.src)}. La nota completa abre en su sitio.</div>
        ${sig ? `<button class="sig" id="lSig"><span class="lbl">Siguiente · ${(i + 2)} de ${lista.length}</span>
          <span class="sig-c">${imgNota(sig, 'sig-i')}<span class="sig-t">${esc(sig.title)}</span></span></button>` : ''}
      </article>`;
      $('#lGuar').onclick = () => { $('#lGuar').innerHTML = alternarGuardada(x) ? IC.guardado : IC.guardar; };
      $('#lWa').onclick = () => porWhatsApp(`${x.title}\n${x.link}`);
      $('#lComp').onclick = async () => { if (navigator.share) { try { await navigator.share({ title: x.title, url: x.link }); return; } catch {} } copiar(x.link); };
      if (sig) $('#lSig').onclick = () => { pinta(sig, i + 1); c.scrollTop = 0; };
    };
    pinta(x, idx || 0);
  });
}

function abrirTitulares(ini) {
  let sel = ini || 'todas', q = '';
  const vistoAntes = store.get('titVisto', 0);
  abrirHoja('Titulares', c => {
    const chips = () => [{ id: 'todas', n: 'Todo' }, { id: 'guardadas', n: 'Guardadas', k: guardadas.length }, ...CATS.filter(x => x.f)];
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

    const todas = () => { const v = new Set(); return CATS.filter(x => x.f).flatMap(x => itemsCat(x.id)).filter(x => !v.has(x.link) && v.add(x.link)).sort((a, b) => (b.date || 0) - (a.date || 0)); };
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
        CATS.filter(x => x.f).forEach(cat => {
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
function trmEn(fecha) { if (!trm) return null; const r = trm.find(x => x.de <= fecha && x.a >= fecha) || trm.find(x => x.de <= fecha); return r ? r.v : null; }
function euEn(fecha) { if (!eurusd) return null; let v = null; for (const p of eurusd) { if (p.d <= fecha) v = p.v; else break; } return v; }
async function cargarFinanzas() {
  const desde = ymd(addD(hoy0(), -372));
  const pT = datos('trm1a', `https://www.datos.gov.co/resource/32sa-8pi3.json?$select=valor,vigenciadesde,vigenciahasta&$where=vigenciadesde%3E%27${desde}%27&$order=vigenciadesde%20DESC&$limit=420`, 60,
    j => j.map(r => ({ v: +r.valor, de: r.vigenciadesde.slice(0, 10), a: r.vigenciahasta.slice(0, 10) })));
  const pE = datos('eurusd1a', `https://api.frankfurter.dev/v1/${desde}..?from=EUR&to=USD`, 360, j => Object.entries(j.rates).map(([d, r]) => ({ d, v: r.USD })).sort((a, b) => a.d < b.d ? -1 : 1));
  const [rT, rE] = await Promise.allSettled([pT, pE]);
  if (rT.status === 'fulfilled') trm = rT.value;
  if (rE.status === 'fulfilled') eurusd = rE.value;
  pintarFinanzas(); pintarCinta();
}
let fx = null; // tasas por USD: {usd, eur, cop}
function pintarFinanzas() {
  if (!trm) { $('#tasas').innerHTML = '<p class="err" style="grid-column:1/-1">No se pudo cargar la TRM. Se reintenta en unos minutos.</p>'; return; }
  const hoy = ymd(new Date());
  let i = trm.findIndex(r => r.de <= hoy && r.a >= hoy); if (i < 0) i = trm.findIndex(r => r.de <= hoy); if (i < 0) i = 0;
  const act = trm[i], ant = trm[i + 1], man = i > 0 && trm[i - 1].de > hoy ? trm[i - 1] : null;
  const euHoy = eurusd ? eurusd[eurusd.length - 1] : null, euAnt = eurusd ? eurusd[eurusd.length - 2] : null;
  fx = { usd: 1, cop: act.v, eur: euHoy ? 1 / euHoy.v : null };
  const fd = s => { const [, M, D] = s.split('-'); return `${+D} ${MES_C[M - 1]}`; };
  $('#fFecha').textContent = `TRM vigente ${fd(act.de)}${act.a !== act.de ? ' – ' + fd(act.a) : ''}`;
  const pct = (a, b) => b ? (a / b - 1) * 100 : 0;
  const vDiv = (p, inv) => { const cls = p > 0.005 ? (inv ? 'neg' : 'pos') : p < -0.005 ? (inv ? 'pos' : 'neg') : 'muted'; return `<span class="${cls}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${nf(Math.abs(p))} %</span>`; };
  const eurCop = euHoy ? act.v * euHoy.v : null, eurCopAnt = euAnt && ant ? ant.v * euAnt.v : null;
  $('#tasas').innerHTML = `
    <div class="tasa"><div class="k">Dólar · TRM</div><div class="v">$${nf(act.v)}</div><div class="d">${ant ? vDiv(pct(act.v, ant.v), true) : ''}${man ? ` <span class="faint">mañana ${nf(man.v, 0)}</span>` : ''}</div></div>
    <div class="tasa"><div class="k">Euro · con TRM</div><div class="v">${eurCop ? '$' + nf(eurCop) : '—'}</div><div class="d">${eurCop && eurCopAnt ? vDiv(pct(eurCop, eurCopAnt), true) : ''}</div></div>
    <div class="tasa"><div class="k">Euro / dólar</div><div class="v">${euHoy ? nf(euHoy.v, 4) : '—'}</div><div class="d">${euHoy && euAnt ? vDiv(pct(euHoy.v, euAnt.v)) : ''}</div></div>`;
  $('#convNota').textContent = `TRM oficial: 1 USD = $${nf(act.v)}${eurCop ? ` · 1 EUR = $${nf(eurCop)}` : ''} COP. Escribe en cualquier moneda.`;
  { const v0 = store.get('convV', 1); if (v0 === null) $$('#conv .fm input').forEach(i => { i.value = ''; i.placeholder = '0'; }); else convDesde(store.get('convM', 'usd'), v0, true); }
  pintarGrafico();
}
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
  if (!eurusd || !trm) return [];
  return eurusd.map(p => { const t = trmEn(p.d); return t ? { d: p.d, v: t * p.v } : null; }).filter(Boolean);
}
function pintarGrafico() {
  const lim = ymd(addD(hoy0(), -gRango));
  const s = serieGraf().filter(p => p.d >= lim && p.d <= ymd(new Date()));
  const box = $('#gSvg');
  if (s.length < 2) { box.innerHTML = '<p class="err" style="padding-top:30px">Sin datos suficientes para este rango.</p>'; $('#gInfo').innerHTML = ''; $('#gEj').innerHTML = ''; return; }
  const W = 600, H = 200, vs = s.map(p => p.v), mn = Math.min(...vs), mx = Math.max(...vs), rg = (mx - mn) || 1;
  const X = i => i / (s.length - 1) * W, Y = v => H - 8 - (v - mn) / rg * (H - 20);
  const line = s.map((p, i) => `${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
  const dec = gPar === 'eurusd' ? 4 : 2, pre = gPar === 'eurusd' ? '' : '$';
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
$('#gPar').onclick = e => { const b = e.target.closest('button'); if (!b) return; gPar = b.dataset.p; $$('#gPar button').forEach(x => x.classList.toggle('on', x === b)); pintarGrafico(); };
$('#gRango').onclick = e => { const b = e.target.closest('button'); if (!b) return; gRango = +b.dataset.r; $$('#gRango button').forEach(x => x.classList.toggle('on', x === b)); pintarGrafico(); };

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
    if (climaUlt && ciudad) it.push(`${esc(ciudad.nombre)} <b>${climaUlt.t}°</b> ${climaUlt.desc.toLowerCase()}`);
    const hoy = hoy0(), f = proximosFestivos(hoy, 1)[0], fa = diaN(f.d) - diaN(hoy);
    it.push(`Próximo festivo: <b>${esc(f.n)}</b> · ${fCorta(f.d)} (${enDias(fa)})`);
    const r = retoInfo(); it.push(`Reto del día <b>#${r.n} · ${JUEGOS[r.tipo].t}</b>`);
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
let destacado = null;
async function cargarDestacado() {
  const intentar = d => datos('feat-' + ymd(d), `https://api.wikimedia.org/feed/v1/wikipedia/es/featured/${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`, 180, j => {
    const i = j.image;
    return {
      img: i && i.thumbnail ? { th: i.thumbnail.source, w: i.image?.width || 0, desc: (i.description?.text || '').replace(/\s+/g, ' ').trim(), autor: (i.artist?.text || '').replace(/\s+/g, ' ').trim(), lic: i.license?.type || '', url: i.file_page || '' } : null,
      efes: (j.onthisday || []).map(e => ({ y: e.year, t: e.text, u: e.pages?.[0]?.content_urls?.desktop?.page || '', th: e.pages?.[0]?.thumbnail?.source || '' })),
    };
  });
  try { destacado = await intentar(hoy0()); if (!destacado.img) throw 0; }
  catch { try { destacado = await intentar(addD(hoy0(), -1)); } catch {} }
  pintarEfes(); pintarFoto();
}
function pintarEfes() {
  const E = destacado?.efes || [], h = new Date();
  $('#efeFecha').textContent = `${h.getDate()} de ${h.toLocaleDateString('es-CO', { month: 'long' })}`;
  $('#efes').innerHTML = E.length ? E.map(e => `<a class="efe" href="${esc(e.u || '#')}" target="_blank" rel="noopener">${e.th ? `<div class="img" style="background-image:${cssUrl(e.th)}"></div>` : ''}
      <div class="tx"><div class="y">${e.y} · hace ${h.getFullYear() - e.y} años</div><p>${esc(cap(e.t))}</p></div></a>`).join('')
    : '<p class="err">Sin efemérides por ahora.</p>';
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
   JUEGOS + RETO DEL DÍA
   ========================================================= */
let J = null, limpiar = () => {};
const JUEGOS = {
  calculo: { t: 'Cálculo', ic: '+−', d: 'Resuelve todas las operaciones que puedas en 60 segundos. Escribe la respuesta: si es correcta, pasa sola.', c: 'Agilidad mental', u: 'aciertos' },
  orden:   { t: 'Orden', ic: '1·2', d: 'Memoriza dónde están los números. Toca el 1 y los demás se ocultan: sigue en orden. Tres errores y se acaba.', c: 'Memoria de trabajo', u: 'números' },
  colores: { t: 'Colores', ic: 'Aa', d: 'Elige el color de la tinta, no lo que dice la palabra. 30 segundos.', c: 'Atención y control', u: 'puntos' },
};
const RETO_EPOCA = new Date(2026, 10, 25);
const retoInfo = () => { const h = hoy0(), n = diaN(h) - diaN(RETO_EPOCA) + 1, tipo = ['calculo', 'orden', 'colores', 'memoria', 'trivia'][((n % 5) + 5) % 5]; return { n, tipo, fecha: ymd(h), seed: +ymd(h).replace(/-/g, '') }; };
function racha() { const jug = store.get('retoHist', {}); let d = hoy0(), c = 0; if (jug[ymd(d)] === undefined) d = addD(d, -1); while (jug[ymd(d)] !== undefined) { c++; d = addD(d, -1); } return c; }
function pintarRetoCard() {
  const r = retoInfo(), g = JUEGOS[r.tipo], s = store.get('retoHist', {})[r.fecha], rc = racha();
  $('#retoCard').innerHTML = `<div class="tag">Reto del día #${r.n} · ${g.t}</div><h3>${s !== undefined ? `Hoy hiciste ${s} ${g.u}` : 'El mismo reto para todos'}</h3>
    <p>${s !== undefined ? 'Vuelve mañana por un reto nuevo. Mientras tanto, practica libre.' : g.c + ' · un solo intento al día.'}</p>
    <div class="fila"><span class="rach">${rc ? `Racha: ${plural(rc, 'día')}` : 'Juega a diario para sumar racha'}</span><button class="btn pri" id="retoBtn">${s !== undefined ? 'Ver resultado' : 'Jugar el reto'}</button></div>`;
  $('#retoBtn').onclick = () => abrirJuego('reto');
  const recs = id => store.get('rec:' + id, 0);
  $('#jgrid').innerHTML = Object.entries(JUEGOS).map(([id, g]) => `<button class="jc" data-j="${id}"><span class="ic">${g.ic}</span><b>${g.t}</b><small>${g.c}</small><span class="r">${recs(id) ? 'Récord ' + recs(id) : 'Sin récord'}</span></button>`).join('');
  $('#jgrid').onclick = e => { const b = e.target.closest('.jc'); if (b) b.dataset.j === 'palabra' ? abrirPalabra(false) : abrirJuego(b.dataset.j); };
  try { pintarPalCard(); pintarStatsJuegos(); } catch {}
}
function abrirJuego(id) {
  metrica('juego:' + (id === 'reto' ? 'reto_' + retoInfo().tipo : id));
  const reto = id === 'reto', r = retoInfo(), tipo = reto ? r.tipo : id;
  abrirHoja(reto ? `Reto del día #${r.n}` : JUEGOS[tipo].t, c => { c.innerHTML = '<div class="juego" id="juego"></div>'; J = c.querySelector('#juego'); introJuego(id); }, () => { limpiar(); limpiar = () => {}; pintarRetoCard(); pintarCinta(); });
}
const lanzar = (id, rng, reto) => id === 'palabra' ? jPalabra(rng, false) : ({ calculo: jCalculo, orden: jOrden, colores: jColores, memoria: jMemoria, trivia: jTrivia })[id](rng, reto);
function introJuego(id) {
  limpiar(); limpiar = () => {};
  if (id === 'reto') {
    const r = retoInfo(), g = JUEGOS[r.tipo], hist = store.get('retoHist', {});
    if (hist[r.fecha] !== undefined) return pantallaFin(r.tipo, hist[r.fecha], '', true);
    J.innerHTML = `<div class="j-intro"><div class="tag">Reto #${r.n} · ${g.t}</div><h3>Un solo intento</h3><p>${g.d}</p><button class="btn pri" id="jIr">Empezar</button>
      <div class="rec">${racha() ? `Racha: ${plural(racha(), 'día')}` : 'Juega cada día para sumar racha'}</div></div>`;
    $('#jIr').onclick = () => lanzar(r.tipo, mulberry32(r.seed), true);
    return;
  }
  const g = JUEGOS[id], rec = store.get('rec:' + id, 0);
  J.innerHTML = `<div class="j-intro"><div class="tag">Práctica libre</div><h3>${g.t}</h3><p>${g.d}</p><button class="btn pri" id="jIr">Empezar</button><div class="rec">${rec ? `Récord: ${rec} ${g.u}` : 'Aún sin récord'}</div></div>`;
  $('#jIr').onclick = () => lanzar(id, Math.random, false);
}
function pantallaFin(id, score, extra, reto) {
  limpiar(); limpiar = () => {};
  const g = JUEGOS[id];
  if (reto) {
    const r = retoInfo(), hist = store.get('retoHist', {});
    if (hist[r.fecha] === undefined) { hist[r.fecha] = score; store.set('retoHist', hist); }
    const s = hist[r.fecha], txt = `Reto diario #${r.n} · ${g.t}: ${s} ${g.u}${racha() > 1 ? ` · racha de ${racha()} días` : ''}\n${location.origin}/`;
    J.innerHTML = `<div class="fin"><div class="tag" style="font-family:var(--mono);font-size:11px;letter-spacing:.12em;color:var(--accent);margin-bottom:12px">RETO #${r.n} · ${g.t.toUpperCase()}</div>
      <div class="score">${s}</div><div class="k">${g.u}${extra} · racha: ${plural(racha(), 'día')}<br>Nuevo reto mañana a las 12:00 a. m.</div>
      <div class="acc2"><button class="btn pri" id="jComp">Compartir resultado</button><button class="btn" id="jLibre">Practicar ${g.t}</button></div></div>`;
    $('#jComp').onclick = async () => { if (navigator.share) { try { await navigator.share({ text: txt }); return; } catch {} } copiar(txt); };
    $('#jLibre').onclick = () => introJuego(id);
    return;
  }
  const rec = store.get('rec:' + id, 0), nuevo = score > rec; if (nuevo) store.set('rec:' + id, score);
  J.innerHTML = `<div class="fin"><div class="score">${score}</div><div class="k">${g.u}${extra} · ${nuevo ? '<span style="color:var(--accent)">¡nuevo récord!</span>' : 'récord: ' + rec}</div>
    <div class="acc2"><button class="btn pri" id="jOtra">Otra vez</button></div></div>`;
  $('#jOtra').onclick = () => lanzar(id, Math.random, false); $('#jOtra').focus();
}
/*@@JUEGOS@@*/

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
const LIGAS_DEP = [
  { id: 'hoy', n: 'Todas' },
  { id: 'col.1', n: 'Liga BetPlay', g: 'Colombia' },
  { id: 'col.copa', n: 'Copa Colombia', g: 'Colombia' },
  { id: 'conmebol.libertadores', n: 'Libertadores', g: 'Sudamérica' },
  { id: 'conmebol.sudamericana', n: 'Sudamericana', g: 'Sudamérica' },
  { id: 'uefa.champions', n: 'Champions', g: 'Europa' },
  { id: 'eng.1', n: 'Premier', g: 'Europa' },
  { id: 'esp.1', n: 'LaLiga', g: 'Europa' },
  { id: 'ita.1', n: 'Serie A', g: 'Europa' },
  { id: 'ger.1', n: 'Bundesliga', g: 'Europa' },
];
const nomLiga = id => (LIGAS_DEP.find(l => l.id === id) || {}).n || '';
let depDatos = null, depLiga = store.get('depLiga', 'hoy'), depVista = 'prox', depTablas = {}, depNot = 'nac';
if (!LIGAS_DEP.some(l => l.id === depLiga)) depLiga = 'hoy';

const ESPN = 'https://site.api.espn.com/apis';
// Compacta un partido de ESPN igual que deportes.php (respaldo si el servidor no responde)
function compactaPartido(e) {
  const c = (e.competitions || [])[0] || {}; let loc = null, vis = null;
  const eq = k => ({ n: k.team.shortDisplayName || k.team.displayName, full: k.team.displayName, ab: k.team.abbreviation, logo: k.team.logo || '', g: k.score === undefined || k.score === '' ? null : k.score, win: !!k.winner });
  (c.competitors || []).forEach(k => { if (k.homeAway === 'home') loc = eq(k); else vis = eq(k); });
  if (!loc || !vis) return null;
  const ty = (e.status || {}).type || {};
  return { id: e.id, f: e.date, st: ty.state || 'pre', det: ty.shortDetail || ty.detail || '', min: (e.status || {}).displayClock || '', loc, vis, sede: (c.venue || {}).fullName || '', nota: ((c.notes || [])[0] || {}).headline || '' };
}
async function cargarDeportes(forzar) {
  try {
    if (!location.protocol.startsWith('http')) throw 0;
    const j = await getJSON('deportes.php?partidos=1' + (forzar ? '&_=' + Date.now() : ''), 20000);
    if (!j.ligas) throw 0;
    depDatos = j; guardarCacheDep();
  } catch {
    // Respaldo directo (solo la liga elegida y el mes actual/siguiente)
    const ids = depLiga === 'hoy' ? LIGAS_DEP.filter(l => l.g).map(l => l.id) : [depLiga];
    const d = new Date(), m0 = d.getFullYear() * 100 + d.getMonth() + 1, m1 = d.getMonth() === 11 ? (d.getFullYear() + 1) * 100 + 1 : m0 + 1;
    const ligas = {};
    await Promise.allSettled(ids.flatMap(l => [m0, m1].map(async m => {
      const j = await getJSON(`${ESPN}/site/v2/sports/soccer/${l}/scoreboard?dates=${m}`, 12000);
      (ligas[l] = ligas[l] || []).push(...(j.events || []).map(compactaPartido).filter(Boolean));
    })));
    for (const l in ligas) ligas[l].sort((a, b) => a.f.localeCompare(b.f));
    if (!Object.keys(ligas).length && !depDatos) { $('#dPartidos').innerHTML = '<p class="err">No se pudieron cargar los partidos. Revisa tu conexión.</p>'; return; }
    depDatos = { ligas: { ...(depDatos ? depDatos.ligas : {}), ...ligas }, act: new Date().toISOString() };
  }
  pintarDeportes();
}
function guardarCacheDep() {
  if (!depDatos) return; const a = Date.now() - 6 * 864e5, b = Date.now() + 14 * 864e5, ligas = {};
  for (const l in depDatos.ligas) ligas[l] = depDatos.ligas[l].filter(p => { const t = new Date(p.f).getTime(); return t > a && t < b; });
  store.set('cacheDep', { act: depDatos.act, ligas });
}
async function cargarTabla(l) {
  if (depTablas[l] && Date.now() - depTablas[l].t < 15 * 60e3) return depTablas[l].d;
  let d = null;
  try { if (!location.protocol.startsWith('http')) throw 0; d = await getJSON('deportes.php?tabla=' + encodeURIComponent(l), 15000); if (!d.grupos) throw 0; }
  catch {
    const j = await getJSON(`${ESPN}/v2/sports/soccer/${l}/standings`, 12000);
    const hijos = j.children || [{ name: j.name, standings: j.standings }];
    d = { grupos: hijos.map(g => ({ n: g.name, filas: ((g.standings || {}).entries || []).map(en => { const s = {}; (en.stats || []).forEach(x => s[x.name] = x.displayValue); return { pos: +s.rank || 0, n: en.team.shortDisplayName || en.team.displayName, logo: ((en.team.logos || [])[0] || {}).href || '', pj: s.gamesPlayed, g: s.wins, e: s.ties, p: s.losses, dg: s.pointDifferential, pts: s.points, nota: (en.note || {}).description || '', color: (en.note || {}).color || '' }; }).sort((a, b) => (a.pos || 99) - (b.pos || 99)) })).filter(g => g.filas.length) };
  }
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
  const eq = (t, otro) => `<div class="pt-eq${p.st === 'post' && t.win ? ' gana' : ''}${p.st === 'post' && otro.win ? ' pierde' : ''}">
      ${t.logo ? `<img src="${esc(t.logo)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '<i></i>'}<span>${esc(t.n)}</span><b>${p.st === 'pre' || t.g === null ? '' : esc(t.g)}</b></div>`;
  const estado = p.st === 'in' ? `<span class="vivo">EN VIVO</span><small>${esc(p.min || p.det)}</small>`
    : p.st === 'post' ? `<span class="fin">${/pen|AET|ET/i.test(p.det) ? esc(p.det) : 'Final'}</span>`
    : `<span class="hora">${esc(horaCorta(p.f))}</span>${/postp|aplaz|susp|canc/i.test(p.det) ? `<small class="aviso">${esc(p.det)}</small>` : ''}`;
  return `<div class="pt${p.st === 'in' ? ' en-vivo' : ''}"><div class="pt-est">${estado}</div><div class="pt-eqs">${eq(p.loc, p.vis)}${eq(p.vis, p.loc)}</div>
    ${conLiga || p.nota || p.comp ? `<div class="pt-nota">${esc([conLiga ? nomLiga(conLiga) : '', p.comp || '', p.nota].filter(Boolean).join(' · '))}</div>` : ''}</div>`;
}
function grupoPorDia(lista, conLiga) {
  let html = '', dia = '';
  lista.forEach(({ p, l }) => { const k = etiquetaDia(p.f); if (k !== dia) { dia = k; html += `<div class="pt-dia">${k}</div>`; } html += filaPartido(p, conLiga ? l : null); });
  return html;
}
function partidosDe(l) { return ((depDatos && depDatos.ligas[l]) || []).map(p => ({ p, l })); }
function pintarLigas() {
  $('#dLigas').innerHTML = LIGAS_DEP.map(l => {
    const vivos = depDatos ? (l.id === 'hoy' ? LIGAS_DEP.filter(x => x.g).flatMap(x => partidosDe(x.id)) : partidosDe(l.id)).filter(x => x.p.st === 'in').length : 0;
    return `<button data-l="${l.id}" class="${l.id === depLiga ? 'on' : ''}">${l.n}${vivos ? ' <i class="pv"></i>' : ''}</button>`;
  }).join('');
}
async function pintarDeportes() {
  pintarLigas(); try { pintarMiEq(); pintarResumen(); } catch {}
  const liga = LIGAS_DEP.find(l => l.id === depLiga);
  $('#dAct').textContent = liga.g ? liga.g : 'Fútbol · todas las ligas';
  const sinTabla = liga.id === 'hoy' || liga.sinTabla;
  if (sinTabla && depVista === 'tabla') depVista = 'res';
  $$('#dVista button').forEach(b => { b.classList.toggle('on', b.dataset.v === depVista); b.hidden = b.dataset.v === 'tabla' && sinTabla; });
  $$('#dVista button[data-v="res"]').forEach(b => b.textContent = 'Resultados recientes');
  $$('#dVista button[data-v="prox"]').forEach(b => b.textContent = 'Próximos partidos');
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
  if (liga.id === 'hoy') {
    // Todas: primero Colombia, luego Sudamérica y Europa
    const GR = ['Colombia', 'Sudamérica', 'Europa'];
    const bloques = GR.map(g => {
      const todos = LIGAS_DEP.filter(l => l.g === g).flatMap(l => partidosDe(l.id));
      const lista = depVista === 'res'
        ? todos.filter(x => x.p.st === 'in' || (x.p.st === 'post' && ahora - new Date(x.p.f) < 4 * 864e5)).sort((a, b) => (a.p.st === 'in' ? 0 : 1) - (b.p.st === 'in' ? 0 : 1) || new Date(b.p.f) - new Date(a.p.f)).slice(0, 12)
        : todos.filter(x => x.p.st === 'pre' && new Date(x.p.f) - ahora < 8 * 864e5 && new Date(x.p.f) > ahora - 3 * 3600e3).sort((a, b) => a.p.f.localeCompare(b.p.f)).slice(0, 12);
      return lista.length ? `<div class="pt-grupo"><h4>${g}</h4>${grupoPorDia(lista, true)}</div>` : '';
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
  if (depDatos && !depDatos.ligas[depLiga] && depLiga !== 'hoy') cargarDeportes(); else pintarDeportes();
});
$('#dVista').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; depVista = b.dataset.v; pintarDeportes(); });

// Noticias deportivas en tarjetas (mismo gesto que el inicio)
const FEEDS_NAC = new Set(['eltiempodep', 'eltdepfut', 'eltiempo', 'semana']);
const RE_COL = /colombi|betplay|dimayor|millonarios|atl[eé]tico nacional|am[eé]rica de cali|junior|santa fe|deportivo cali|medell[ií]n|once caldas|tolima|bucaramanga|pereira|james rodr|luis d[ií]az|egan bernal|nairo/i;
function notasDep() {
  const items = itemsCat('deporte');
  return items.filter(x => { const nac = FEEDS_NAC.has(x.feed) || RE_COL.test(x.title + ' ' + x.summary); return depNot === 'nac' ? nac : !nac; });
}
mazoDep = crearMazo({ el: $('#dMazo'), cont: $('#dCont'), bPrev: $('#dPrev'), bNext: $('#dNext'), bGuar: $('#dGuar'), bAbrir: $('#dAbrir'),
  lista: notasDep, nombre: () => depNot === 'nac' ? 'deportes nacionales' : 'deportes internacionales', clave: 'dep' });
$('#dNotSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.n === depNot) return; depNot = b.dataset.n; $$('#dNotSeg button').forEach(x => x.classList.toggle('on', x === b)); mazoDep.cargar(); });

/* =========================================================
   v8 · TANDA 2: compartir, lo más contado, mi equipo, resumen del día,
   indicadores de Colombia
   ========================================================= */
// ---------- compartir por WhatsApp ----------
const IC_WA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.8.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>';
function porWhatsApp(texto) { metrica('compartir_wa'); window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener'); }

// ---------- lo que todos están contando ----------
const STOP = new Set('para como pero porque cuando donde desde hasta entre sobre tras ante contra este esta estos estas ese esa esos esas aquel otro otra otros otras todo toda todos todas cada mismo misma solo tambien ademas aunque segun mientras luego antes despues ahora hace tiene tienen tuvo habia haber sera seria puede pueden dijo dice dicen tras durante sera fueron estan esta estar sido siendo cual cuales quien quienes cuanto mucho mucha muchos muchas poco pocos menos mayor nueva nuevo nuevas nuevos primer primera ultimo ultima años anos dias horas semana millones parte caso casos video fotos asi esto eso alli aqui este'.split(' '));
const fichas = t => new Set(sinTilde(t).replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w)));
let grupos = [], grupoDe = new Map();
function agrupar() {
  grupos = []; grupoDe = new Map();
  const lim = Date.now() - 30 * 3600e3;
  const notas = todasNotas.filter(x => x.title && x.date && x.date > lim).sort((a, b) => b.date - a.date);
  for (const x of notas) {
    const f = fichas(x.title); if (f.size < 2) continue;
    let mejor = null, mj = 0;
    for (const g of grupos) {
      let c = 0; f.forEach(w => { if (g.f.has(w)) c++; });
      const j = c / Math.min(f.size, g.f0);
      if (c >= 2 && j >= 0.45 && j > mj) { mj = j; mejor = g; }
    }
    if (mejor) { mejor.items.push(x); mejor.src.add(x.src); grupoDe.set(x.link, mejor); }
    else { const g = { f, f0: f.size, items: [x], src: new Set([x.src]) }; grupos.push(g); grupoDe.set(x.link, g); }
  }
}
function masContado() {
  const top = grupos.filter(g => g.src.size >= 3).sort((a, b) => b.src.size - a.src.size || b.items[0].date - a.items[0].date).slice(0, 5);
  return top.length >= 2 ? top : grupos.filter(g => g.src.size >= 2).sort((a, b) => b.src.size - a.src.size || b.items[0].date - a.items[0].date).slice(0, 5);
}
function pintarMasContado() {
  const el = $('#nMas'); if (!el) return;
  const top = masContado();
  if (!top.length) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<div class="lbl"><span>Lo que todos están contando</span><span class="faint" style="font-size:11.5px">últimas 30 horas</span></div>
    ${top.map((g, i) => { const x = g.items.find(y => y.image) || g.items[0];
      return `<button class="mc" data-i="${i}"><span class="mc-n">${i + 1}</span><span class="mc-t"><b>${esc(x.title)}</b><small>En ${g.src.size} medios · ${esc([...g.src].slice(0, 3).join(', '))}${g.src.size > 3 ? '…' : ''}</small></span>${x.image ? `<img src="${esc(x.image)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</button>`; }).join('')}`;
  el.onclick = e => { const b = e.target.closest('.mc'); if (!b) return; const g = top[+b.dataset.i], l = [...new Map(g.items.map(y => [y.src, y])).values()]; metrica('mas_contado'); abrirLector(l[0], l, 0); };
}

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
  for (const l of LIGAS_DEP.filter(x => x.g)) for (const p of (depDatos.ligas[l.id] || [])) for (const t of [p.loc, p.vis]) if (!m.has(t.full)) m.set(t.full, { n: t.full, c: t.n, logo: t.logo, g: l.g, liga: l.n });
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
function pintarMiEq() {
  const el = $('#dMiEq'); if (!el) return;
  if (!miEq) { el.innerHTML = `<div class="me-vacio"><div><b>Mi equipo</b><small>Elige tu club y ve siempre su próximo partido y su último resultado.</small></div><button class="btn pri" id="meElegir">Elegir equipo</button></div>`; $('#meElegir').onclick = elegirEquipo; return; }
  const i = infoEquipo();
  const res = x => { const p = x.p, mio = local(p) ? p.loc : p.vis, otro = local(p) ? p.vis : p.loc, gm = +mio.g, go = +otro.g, r = gm > go ? ['G', 'gana'] : gm < go ? ['P', 'pierde'] : ['E', 'empata'];
    return `<span class="me-r ${r[1]}">${r[0]}</span> ${esc(mio.n)} ${esc(mio.g)} – ${esc(otro.g)} ${esc(otro.n)} <small>${etiquetaDia(p.f)} · ${nomLiga(x.l)}</small>`; };
  el.innerHTML = `<div class="me-top">${miEq.logo ? `<img src="${esc(miEq.logo)}" alt="">` : ''}<b>${esc(miEq.n)}</b><button class="link-b" id="meCam" style="margin:0 0 0 auto">Cambiar</button></div>
    ${i.vivo ? `<div class="me-f vivo"><span class="k">EN VIVO</span><span>${esc(i.vivo.p.loc.n)} ${esc(i.vivo.p.loc.g ?? '')} – ${esc(i.vivo.p.vis.g ?? '')} ${esc(i.vivo.p.vis.n)} <small>${esc(i.vivo.p.min || i.vivo.p.det)}</small></span></div>` : ''}
    <div class="me-f"><span class="k">Próximo</span><span>${i.prox ? `${esc(textoProx(i.prox))} <small>${nomLiga(i.prox.l)}</small>` : '<span class="faint">Sin partidos programados por ahora</span>'}</span></div>
    <div class="me-f"><span class="k">Último</span><span>${i.ult ? res(i.ult) : '<span class="faint">Sin resultados recientes</span>'}</span></div>
    ${i.prox ? `<button class="me-wa" id="meWa">${IC_WA}Avisar por WhatsApp</button>` : ''}`;
  $('#meCam').onclick = elegirEquipo;
  if ($('#meWa')) $('#meWa').onclick = () => porWhatsApp(`⚽ ${miEq.n} juega ${textoProx(i.prox)} (${nomLiga(i.prox.l)}). Visto en ${location.origin}/#deportes`);
}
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
    $('#meLista').onclick = e => { const b = e.target.closest('.me-op'); if (!b) return; const t = lista.find(x => x.n === b.dataset.n); miEq = { n: t.n, c: t.c, logo: t.logo }; store.set('miEq', miEq); metrica('mi_equipo'); pintarMiEq(); pintarResumen(); history.back(); };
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
GRUPOS_MAS.splice(3, 0, ['Trabajo', ['laboral']]);

/* =========================================================
   v8 · FASE 3: PALABRA DEL DÍA, MEMORIA Y TRIVIA
   ========================================================= */
const PALABRAS = 'ABEJA ABONO ACERO ACTOR AGUJA ALAMO ALDEA ALETA ALTAR ALZAR AMIGO ANCHO ANGEL ANIMO ANTES APODO ARBOL ARENA AREPA ARETE ARROZ ASADO ASTRO ATAJO ATLAS AUDAZ AUTOR AVENA AVISO AYUDA BAHIA BALON BANCO BANDA BARCO BARRO BELLO BICHO BINGO BOLSA BOMBA BORDE BRAZO BREVE BRISA BROMA BRUJA BUENA BUQUE BURRO CABLE CABRA CACAO CAIDA CALDO CALLE CALMA CALOR CAMPO CANAL CANOA CANTO CAPAZ CARNE CARRO CARTA CASCO CAUSA CAZAR CEBRA CERCA CERDO CESTA CHICO CHIVA CICLO CIELO CIFRA CINCO CIRCO CLARO CLASE CLAVE CLIMA COBRE COCHE COFRE COLOR COMER CORAL CORTE COSTA CREMA CRUCE CUERO CUEVA CULPA CURSO DANZA DEBIL DECIR DELTA DESEO DIOSA DISCO DOLOR DONDE DOSIS DRAMA DUCHA DUEÑO DULCE DUQUE ENANO ENERO ENVIO ERROR ETAPA EXITO EXTRA FALDA FALSO FALTA FANGO FAROL FAUNA FELIZ FERIA FIBRA FICHA FIERA FINCA FIRMA FLACO FLORA FONDO FORMA FRESA FRUTA FUEGO GAFAS GALLO GANAR GARZA GASTO GENTE GLOBO GOLPE GORDO GORRA GRADO GRANO GRASA GRAVE GRITO GRUPO GUAPO HABIL HACER HACHA HIELO HIMNO HOGAR HONGO HORNO HOTEL HUEVO HUMOR IGUAL JABON JARRA JAULA JOVEN JUEGO JUGAR JULIO JUNIO JUNTO JUSTO LABIO LAPIZ LARGO LATIR LAVAR LECHE LEJOS LENTO LEONA LETRA LIBRO LIDER LIMON LINEA LISTO LLAMA LLAVE LLENO LOCAL LUCHA LUGAR LUNES MADRE MANGO MARCO MAREO MARZO MAYOR MEDIO MEJOR MENOR MENTA MENTE METAL METRO MIEDO MIRAR MISMO MITAD MOLER MONTE MORAL MORIR MOSCA MOTOR MOVER MUCHO MUJER MUNDO MUSEO MUSGO NACER NADAR NAIPE NARIZ NEGRO NIEVE NOCHE NORTE NOVIA NUEVO NUNCA OLIVA ORDEN OREJA OTOÑO PADRE PAGAR PALMA PANAL PAPEL PARAR PARCE PARED PARTE PASAR PASTA PATIO PAUSA PAVOR PECHO PEDAL PEGAR PEINE PELEA PENAL PERLA PERRO PESCA PIANO PICAR PIEZA PILAR PINTA PINZA PISTA PLACA PLANO PLATA PLATO PLAYA PLAZA PLUMA POBRE PODER POEMA POETA POLLO POLVO PONER PRADO PRESA PRIMA PRISA PULPO PUNTO QUESO RADIO RAMPA RAZON RECTA REGLA REINA RELOJ REMAR RENTA RESTO RIFLE RIVAL ROBAR ROBLE RODAR ROLLO RONDA ROSAL RUANA RUBIO RUEDA RUIDO RUMBO SABIO SABOR SACAR SALIR SALSA SALTO SALUD SANTO SAUCE SECAR SELVA SERIE SEÑAL SEÑOR SIGLO SIGNO SILLA SOBRE SORDO SUAVE SUBIR SUCIO SUDOR SUELO SUEÑO TABLA TALLA TALLO TANGO TARDE TAREA TECHO TECLA TEJER TELAR TEMOR TENAZ TENIS TENOR TERCO TIBIO TIGRE TINTA TINTO TIRAR TOCAR TOMAR TONTO TORRE TORTA TOSCO TOTAL TRAGO TRAJE TRAMA TRAPO TRATO TRAZO TRIBU TRIGO TROPA TRUCO TUMBA TURNO UNIDO UNTAR USADO VAGON VALLE VALOR VAPOR VEJEZ VELOZ VENTA VERDE VIAJE VICIO VIDEO VIEJO VIGOR VIOLA VIRUS VISOR VISTA VIUDO VIVIR VOLAR VOTAR YEGUA YERNO ZANJA ZARPA ZORRO ZURDO'.split(' ');
Object.assign(JUEGOS, {
  palabra: { t: 'Palabra', ic: 'Ab', d: 'Adivina la palabra de 5 letras en 6 intentos. Verde: letra en su lugar. Amarillo: está en la palabra, en otro lugar.', c: 'Vocabulario', u: 'intentos' },
  memoria: { t: 'Memoria', ic: '◐◑', d: 'Encuentra las 8 parejas con el menor número de jugadas y en el menor tiempo.', c: 'Memoria visual', u: 'puntos' },
  trivia: { t: 'Trivia', ic: '?', d: '5 preguntas sobre Colombia y el mundo. Responde rápido: el tiempo también suma.', c: 'Cultura general', u: 'puntos' },
});
const PAL_EPOCA = new Date(2026, 10, 30);
const palInfo = () => { const n = diaN(hoy0()) - diaN(PAL_EPOCA) + 1; return { n, fecha: ymd(hoy0()), p: PALABRAS[(((n * 97) % PALABRAS.length) + PALABRAS.length) % PALABRAS.length] }; };
function rachaPal() { const h = store.get('palHist', {}); let d = hoy0(), c = 0; if (!h[ymd(d)]) d = addD(d, -1); while (h[ymd(d)] && h[ymd(d)].ok) { c++; d = addD(d, -1); } return c; }
function pintarPalCard() {
  const el = $('#palCard'); if (!el) return;
  const i = palInfo(), h = store.get('palHist', {})[i.fecha], r = rachaPal();
  el.innerHTML = `<div class="tag">Palabra del día #${i.n}</div><h3>${h ? (h.ok ? `La adivinaste en ${h.t} ${h.t === 1 ? 'intento' : 'intentos'}` : 'Hoy no salió') : '5 letras, 6 intentos'}</h3>
    <p>${h ? 'Mañana hay una palabra nueva.' : 'La misma palabra para todos. Compártela sin decir cuál es.'}</p>
    <div class="fila"><span class="rach">${r ? `Racha: ${plural(r, 'día')}` : 'Adivina a diario para sumar racha'}</span><button class="btn pri" id="palBtn">${h ? 'Ver resultado' : 'Jugar'}</button></div>`;
  $('#palBtn').onclick = () => abrirPalabra(true);
}
function pintarStatsJuegos() {
  const el = $('#jStats'); if (!el) return;
  const reto = Object.keys(store.get('retoHist', {})).length, pal = Object.keys(store.get('palHist', {})).length;
  el.textContent = reto + pal ? `${plural(reto + pal, 'reto')} jugados` : 'Entrena el cerebro';
}
function abrirPalabra(diaria) {
  const i = palInfo();
  abrirHoja(diaria ? `Palabra del día #${i.n}` : 'Palabra · práctica', c => { c.innerHTML = '<div class="juego" id="juego"></div>'; J = c.querySelector('#juego'); jPalabra(null, diaria); },
    () => { limpiar(); limpiar = () => {}; pintarPalCard(); pintarStatsJuegos(); });
}
function jPalabra(rng, diaria) {
  limpiar(); limpiar = () => {};
  const info = palInfo(), hist = store.get('palHist', {});
  const sol = diaria ? info.p : PALABRAS[Math.floor((rng || Math.random)() * PALABRAS.length)];
  const prog = store.get('palProg', null);
  let filas = diaria && hist[info.fecha] ? hist[info.fecha].f.slice() : diaria && prog && prog.fecha === info.fecha ? prog.f.slice() : [], act = '', fin = diaria && !!hist[info.fecha];
  const eval_ = g => { const r = Array(5).fill('n'), q = sol.split(''); for (let k = 0; k < 5; k++) if (g[k] === q[k]) { r[k] = 'v'; q[k] = null; }
    for (let k = 0; k < 5; k++) if (r[k] !== 'v') { const j = q.indexOf(g[k]); if (j >= 0) { r[k] = 'a'; q[j] = null; } } return r; };
  const TEC = ['QWERTYUIOP', 'ASDFGHJKLÑ', '⏎ZXCVBNM⌫'];
  const pinta = () => {
    const est = {}; filas.forEach(g => eval_(g).forEach((r, k) => { const l = g[k], o = { v: 3, a: 2, n: 1 }; if (!est[l] || o[r] > o[est[l]]) est[l] = r; }));
    const rows = [...Array(6).keys()].map(k => { const g = filas[k], e = g ? eval_(g) : null, t = g || (k === filas.length && !fin ? act.padEnd(5) : '     ');
      return `<div class="pl-f">${[...Array(5).keys()].map(j => `<span class="pl-c ${e ? 'e-' + e[j] : t[j].trim() ? 'llena' : ''}">${t[j].trim()}</span>`).join('')}</div>`; }).join('');
    const gano = filas.length && filas[filas.length - 1] === sol;
    J.innerHTML = `<div class="pl"><div class="pl-g">${rows}</div>
      ${fin ? `<div class="pl-fin"><b>${gano ? '¡Bien!' : `Era <span class="mono">${sol}</span>`}</b><span>${gano ? `La encontraste en ${filas.length} ${filas.length === 1 ? 'intento' : 'intentos'}.` : 'Se acabaron los intentos.'}</span>
        <div class="acc2">${diaria ? '<button class="btn pri" id="plComp">Compartir resultado</button>' : ''}<button class="btn" id="plOtra">${diaria ? 'Practicar con otra' : 'Otra palabra'}</button></div></div>` : ''}
      <div class="pl-t">${TEC.map(f => `<div>${[...f].map(l => `<button data-l="${l}" class="${l === '⏎' || l === '⌫' ? 'esp' : ''} ${est[l] ? 'e-' + est[l] : ''}">${l === '⏎' ? 'Enviar' : l}</button>`).join('')}</div>`).join('')}</div></div>`;
    if (fin) {
      if ($('#plComp')) $('#plComp').onclick = () => { const txt = `Palabra del día #${info.n}: ${gano ? filas.length : 'X'}/6\n${filas.map(g => eval_(g).map(r => r === 'v' ? '🟩' : r === 'a' ? '🟨' : '⬛').join('')).join('\n')}\n${location.origin}/#juegos`; porWhatsApp(txt); };
      $('#plOtra').onclick = () => jPalabra(Math.random, false);
    }
  };
  const tecla = l => {
    if (fin) return;
    if (l === '⌫') act = act.slice(0, -1);
    else if (l === '⏎') {
      if (act.length < 5) { toast('Faltan letras'); return; }
      filas.push(act); act = '';
      const gano = filas[filas.length - 1] === sol;
      if (gano || filas.length === 6) {
        fin = true; metrica('juego:palabra' + (diaria ? '_dia' : ''));
        if (diaria) { hist[info.fecha] = { ok: gano, t: filas.length, f: filas }; store.set('palHist', hist); }
        else if (gano) { const rec = store.get('rec:palabra', 0); if (!rec || filas.length < rec) store.set('rec:palabra', filas.length); }
      }
      if (diaria && !fin) store.set('palProg', { fecha: info.fecha, f: filas });
    } else if (act.length < 5) act += l;
    pinta();
  };
  J.onclick = e => { const b = e.target.closest('.pl-t button'); if (b) tecla(b.dataset.l); };
  const fisica = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toUpperCase();
    if (k === 'ENTER') { e.preventDefault(); tecla('⏎'); } else if (k === 'BACKSPACE') { e.preventDefault(); tecla('⌫'); } else if (/^[A-ZÑ]$/.test(k)) tecla(k); };
  document.addEventListener('keydown', fisica);
  limpiar = () => document.removeEventListener('keydown', fisica);
  pinta();
}
function jMemoria(rng, reto) {
  const SIM = ['★', '♥', '♦', '♣', '♠', '☀', '☂', '♫', '✿', '☾', '⚑', '✈'];
  const sel = shuffle(SIM, rng).slice(0, 8), cartas = shuffle([...sel, ...sel], rng);
  let abiertas = [], hechas = 0, jug = 0, bloq = false; const t0 = Date.now();
  J.innerHTML = `<div class="j-hud"><span id="mJ">0 jugadas</span><span id="mT">0 s</span></div><div class="mem" id="mG">${cartas.map((s, i) => `<button class="mc2" data-i="${i}"><span>${s}</span></button>`).join('')}</div>`;
  const iv = setInterval(() => { if ($('#mT')) $('#mT').textContent = Math.round((Date.now() - t0) / 1000) + ' s'; }, 500);
  limpiar = () => clearInterval(iv);
  $('#mG').onclick = e => {
    const b = e.target.closest('.mc2'); if (!b || bloq || b.classList.contains('ab') || b.classList.contains('ok')) return;
    b.classList.add('ab'); abiertas.push(b);
    if (abiertas.length < 2) return;
    jug++; $('#mJ').textContent = plural(jug, 'jugada');
    const [a, c] = abiertas; abiertas = [];
    if (cartas[a.dataset.i] === cartas[c.dataset.i]) { a.classList.add('ok'); c.classList.add('ok'); hechas++;
      if (hechas === 8) { const s = Math.round((Date.now() - t0) / 1000); clearInterval(iv); setTimeout(() => pantallaFin('memoria', Math.max(10, 1000 - (jug - 8) * 30 - s * 5), ` · ${plural(jug, 'jugada')} en ${s} s`, reto), 500); } }
    else { bloq = true; setTimeout(() => { a.classList.remove('ab'); c.classList.remove('ab'); bloq = false; }, 750); }
  };
}
// Preguntas: [pregunta, respuesta correcta, distractor, distractor, distractor]
const TRIVIA = [
  ['¿Qué fecha se celebra la independencia de Colombia?', '20 de julio', '7 de agosto', '12 de octubre', '11 de noviembre'],
  ['¿En qué fecha fue la Batalla de Boyacá?', '7 de agosto de 1819', '20 de julio de 1810', '24 de junio de 1821', '9 de diciembre de 1824'],
  ['¿Cuál es el ave nacional de Colombia?', 'El cóndor de los Andes', 'El colibrí', 'El tucán', 'La guacamaya'],
  ['¿Cuál es el árbol nacional de Colombia?', 'La palma de cera', 'El guayacán', 'La ceiba', 'El roble'],
  ['¿Cuál es la flor nacional de Colombia?', 'La orquídea', 'La rosa', 'El girasol', 'La heliconia'],
  ['¿En qué año recibió Gabriel García Márquez el Nobel de Literatura?', '1982', '1967', '1975', '1990'],
  ['¿Cuál es la capital del Quindío?', 'Armenia', 'Pereira', 'Manizales', 'Ibagué'],
  ['¿Cuál es la capital de Risaralda?', 'Pereira', 'Armenia', 'Manizales', 'Cartago'],
  ['¿Cuál es la capital de Santander?', 'Bucaramanga', 'Cúcuta', 'San Gil', 'Tunja'],
  ['¿Cuál es la capital de Boyacá?', 'Tunja', 'Duitama', 'Sogamoso', 'Villa de Leyva'],
  ['¿Cuál es la capital de Nariño?', 'Pasto', 'Ipiales', 'Tumaco', 'Popayán'],
  ['¿Cuál es la capital del Huila?', 'Neiva', 'Florencia', 'Pitalito', 'Ibagué'],
  ['¿Cuántos departamentos tiene Colombia?', '32', '30', '28', '34'],
  ['¿Qué ciudad celebra el carnaval declarado patrimonio por la UNESCO?', 'Barranquilla', 'Cartagena', 'Santa Marta', 'Pasto'],
  ['¿En qué ciudad se celebra la Feria de las Flores?', 'Medellín', 'Bogotá', 'Cali', 'Rionegro'],
  ['¿Dónde se celebra el Festival de la Leyenda Vallenata?', 'Valledupar', 'Riohacha', 'Santa Marta', 'Montería'],
  ['¿En qué departamento está el desierto de la Tatacoa?', 'Huila', 'La Guajira', 'Tolima', 'Cesar'],
  ['¿En qué municipio está la Catedral de Sal?', 'Zipaquirá', 'Nemocón', 'Chía', 'Guatavita'],
  ['¿En qué municipio está la Piedra del Peñol?', 'Guatapé', 'Santa Fe de Antioquia', 'Jardín', 'Rionegro'],
  ['¿Qué río es conocido como el "río de los cinco colores"?', 'Caño Cristales', 'Río Magdalena', 'Río Cauca', 'Río Atrato'],
  ['¿Qué departamentos forman el Eje Cafetero?', 'Caldas, Risaralda y Quindío', 'Antioquia, Caldas y Tolima', 'Quindío, Valle y Tolima', 'Risaralda, Chocó y Caldas'],
  ['¿En qué año la UNESCO declaró patrimonio el Paisaje Cultural Cafetero?', '2011', '2003', '2015', '1998'],
  ['¿Qué colombiano ganó el Tour de Francia en 2019?', 'Egan Bernal', 'Nairo Quintana', 'Rigoberto Urán', 'Esteban Chaves'],
  ['¿En qué deporte ganó Mariana Pajón dos oros olímpicos?', 'BMX', 'Ciclismo de ruta', 'Patinaje', 'Pesas'],
  ['¿En qué prueba ganó Caterine Ibargüen el oro en Río 2016?', 'Salto triple', 'Salto largo', 'Salto alto', '100 metros'],
  ['¿Quién fue el goleador del Mundial de Brasil 2014?', 'James Rodríguez', 'Thomas Müller', 'Lionel Messi', 'Neymar'],
  ['¿En qué ciudad nació Shakira?', 'Barranquilla', 'Cartagena', 'Bogotá', 'Santa Marta'],
  ['¿Qué artista colombiano es famoso por sus figuras voluminosas?', 'Fernando Botero', 'Alejandro Obregón', 'Débora Arango', 'Omar Rayo'],
  ['¿Quién escribió la novela "María"?', 'Jorge Isaacs', 'José Eustasio Rivera', 'Tomás Carrasquilla', 'Rafael Pombo'],
  ['¿Quién escribió "La vorágine"?', 'José Eustasio Rivera', 'Jorge Isaacs', 'Gabriel García Márquez', 'José Asunción Silva'],
  ['¿Qué ciudad colombiana es conocida como "La Ciudad Amurallada"?', 'Cartagena', 'Popayán', 'Santa Marta', 'Mompox'],
  ['¿En qué sierra está Ciudad Perdida (Teyuna)?', 'Sierra Nevada de Santa Marta', 'Serranía de la Macarena', 'Sierra Nevada del Cocuy', 'Serranía del Perijá'],
  ['¿De qué material se teje el sombrero vueltiao?', 'Caña flecha', 'Paja toquilla', 'Fique', 'Iraca'],
  ['¿Cuál es el orden de los colores de la bandera de Colombia, de arriba abajo?', 'Amarillo, azul y rojo', 'Amarillo, rojo y azul', 'Azul, amarillo y rojo', 'Rojo, azul y amarillo'],
  ['¿Qué islas colombianas están en el mar Caribe?', 'San Andrés y Providencia', 'Gorgona y Malpelo', 'Islas del Rosario y Gorgona', 'Malpelo y San Andrés'],
  ['¿En qué océano está la isla Gorgona?', 'Pacífico', 'Atlántico', 'Índico', 'Mar Caribe'],
  ['¿Cuál es el planeta más grande del sistema solar?', 'Júpiter', 'Saturno', 'Neptuno', 'La Tierra'],
  ['¿Cuál es el planeta más cercano al Sol?', 'Mercurio', 'Venus', 'Marte', 'La Tierra'],
  ['¿Cuál es el océano más grande del mundo?', 'Pacífico', 'Atlántico', 'Índico', 'Ártico'],
  ['¿Cuántos huesos tiene el cuerpo humano adulto?', '206', '186', '226', '312'],
  ['¿Cuál es el símbolo químico del oro?', 'Au', 'Or', 'Ag', 'Go'],
  ['¿Cuál es el símbolo químico del hierro?', 'Fe', 'Hi', 'Ir', 'H'],
  ['¿Qué gas es el más abundante en el aire que respiramos?', 'Nitrógeno', 'Oxígeno', 'Dióxido de carbono', 'Hidrógeno'],
  ['¿Qué metal es líquido a temperatura ambiente?', 'Mercurio', 'Plomo', 'Estaño', 'Aluminio'],
  ['¿Quién escribió "Don Quijote de la Mancha"?', 'Miguel de Cervantes', 'Lope de Vega', 'Francisco de Quevedo', 'Garcilaso de la Vega'],
  ['¿Quién pintó la Mona Lisa?', 'Leonardo da Vinci', 'Miguel Ángel', 'Rafael', 'Botticelli'],
  ['¿En qué año llegó Cristóbal Colón a América?', '1492', '1498', '1500', '1519'],
  ['¿Cuál es el país más grande de Sudamérica?', 'Brasil', 'Argentina', 'Perú', 'Colombia'],
  ['¿Cuál es la capital de Perú?', 'Lima', 'Cusco', 'Arequipa', 'Quito'],
  ['¿Cuál es la capital de Ecuador?', 'Quito', 'Guayaquil', 'Cuenca', 'Lima'],
  ['¿Cuál es la capital de Australia?', 'Canberra', 'Sídney', 'Melbourne', 'Perth'],
  ['¿Cuál es la capital de Canadá?', 'Ottawa', 'Toronto', 'Montreal', 'Vancouver'],
  ['¿Cuál es el río más caudaloso del mundo?', 'Amazonas', 'Nilo', 'Misisipi', 'Yangtsé'],
  ['¿Cuál es el animal terrestre más rápido?', 'El guepardo', 'El león', 'El antílope', 'El caballo'],
  ['¿Cuál es el animal más grande que existe?', 'La ballena azul', 'El elefante africano', 'El tiburón ballena', 'La jirafa'],
  ['¿Cuántos lados tiene un hexágono?', '6', '5', '7', '8'],
  ['¿Cuántos minutos tiene un día?', '1.440', '1.240', '1.400', '2.400'],
  ['¿Cuál es la fórmula química del agua?', 'H₂O', 'CO₂', 'O₂', 'H₂O₂'],
  ['¿Qué país tiene forma de bota?', 'Italia', 'Grecia', 'Portugal', 'Chile'],
  ['¿Cuál es la montaña más alta del mundo?', 'El Everest', 'El K2', 'El Aconcagua', 'El Kilimanjaro'],
  ['¿Cuál es la montaña más alta de América?', 'El Aconcagua', 'El Chimborazo', 'El Denali', 'El Huascarán'],
  ['¿Qué moneda usa Colombia?', 'El peso', 'El sol', 'El bolívar', 'El colón'],
  ['¿Con qué países limita Colombia por tierra?', 'Venezuela, Brasil, Perú, Ecuador y Panamá', 'Venezuela, Brasil, Perú y Ecuador', 'Venezuela, Perú, Ecuador, Panamá y Bolivia', 'Brasil, Perú, Ecuador y Panamá'],
  ['¿Qué océano baña la costa del Chocó?', 'Pacífico', 'Atlántico', 'Mar Caribe', 'Índico'],
  ['¿En qué departamento está el Parque Tayrona?', 'Magdalena', 'La Guajira', 'Atlántico', 'Cesar'],
  ['¿Qué ciudad es la capital del Valle del Cauca?', 'Cali', 'Palmira', 'Buenaventura', 'Tuluá'],
];
const triviaDe = rng => shuffle(TRIVIA, rng).slice(0, 5).map(q => ({ q: q[0], ok: q[1], ops: shuffle(q.slice(1), rng) }));
function jTrivia(rng, reto) {
  const qs = triviaDe(rng); let k = 0, pts = 0, aciertos = 0, t0, iv;
  const sig = () => {
    clearInterval(iv);
    if (k >= qs.length) return pantallaFin('trivia', pts, ` · ${aciertos} de ${qs.length} correctas`, reto);
    const q = qs[k]; t0 = Date.now();
    J.innerHTML = `<div class="j-barra"><i id="tB" style="width:100%"></i></div><div class="j-hud"><span>Pregunta ${k + 1} de ${qs.length}</span><span>${pts} puntos</span></div>
      <div class="tv-q">${esc(q.q)}</div><div class="tv-o">${q.ops.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
    iv = setInterval(() => { const f = Math.max(0, 1 - (Date.now() - t0) / 15000); if ($('#tB')) $('#tB').style.width = f * 100 + '%'; if (f <= 0) responde(-1); }, 100);
    limpiar = () => clearInterval(iv);
    J.querySelector('.tv-o').onclick = e => { const b = e.target.closest('button'); if (b) responde(+b.dataset.i); };
  };
  const responde = i => {
    clearInterval(iv); const q = qs[k], bs = J.querySelectorAll('.tv-o button'); if (!bs.length || J.querySelector('.tv-o.listo')) return;
    J.querySelector('.tv-o').classList.add('listo');
    bs.forEach((b, j) => { if (q.ops[j] === q.ok) b.classList.add('bien'); else if (j === i) b.classList.add('mal'); });
    if (i >= 0 && q.ops[i] === q.ok) { aciertos++; pts += 100 + Math.round(Math.max(0, 15000 - (Date.now() - t0)) / 150); }
    k++; setTimeout(sig, 1300);
  };
  sig();
}

{ const cn = store.get('cacheNoti', null); if (cn && Date.now() - cn.t < 3 * 864e5) { try { aplicarNoti(deFeeds(cn.f)); } catch {} } }
{ const cd = store.get('cacheDep', null); if (cd && cd.ligas) { depDatos = cd; pintarDeportes(); } }
document.addEventListener('tab', e => { if (e.detail === 'p-finanzas' && typeof pintarGrafico === 'function') try { pintarGrafico(); } catch {} });
cargarClima(); cargarFinanzas(); cargarNoticias(); cargarDestacado(); cargarDeportes(); cargarIndicadores(); pintarMiEq(); pintarRetoCard(); pintarResumen();
setInterval(cargarFinanzas, 60 * 60e3);
setInterval(cargarClima, 30 * 60e3);
setInterval(cargarNoticias, 15 * 60e3);
(function refrescoDep() { const vivo = depDatos && Object.values(depDatos.ligas).some(l => l.some(p => p.st === 'in')); setTimeout(() => { cargarDeportes(true).finally(refrescoDep); }, vivo ? 90e3 : 10 * 60e3); })();
window.__appOk = true; try { sessionStorage.removeItem('portal:reparado'); } catch {}
