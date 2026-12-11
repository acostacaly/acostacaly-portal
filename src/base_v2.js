'use strict';
/* =========================================================
   Hoy · portal diario
   ========================================================= */

const FEEDS = {
  eltiempo:       { n: 'El Tiempo',        u: 'https://www.eltiempo.com/rss/colombia.xml' },
  semana:         { n: 'Semana',           u: 'https://www.semana.com/arc/outboundfeeds/rss/?outputType=xml' },
  bbc:            { n: 'BBC Mundo',        u: 'https://feeds.bbci.co.uk/mundo/rss.xml' },
  elpais:         { n: 'El País',          u: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/america/portada' },
  larepublica:    { n: 'La República',     u: 'https://www.larepublica.co/rss/' },
  portafolio:     { n: 'Portafolio',       u: 'https://www.portafolio.co/rss/economia.xml' },
  xataka:         { n: 'Xataka',           u: 'https://www.xataka.com/index.xml' },
  muyinteresante: { n: 'Muy Interesante',  u: 'https://www.muyinteresante.com/feed/' },
  nasa:           { n: 'NASA Ciencia',     u: 'https://ciencia.nasa.gov/feed/' },
};
const SECCIONES = {
  'Colombia':   ['eltiempo', 'semana'],
  'Mundo':      ['bbc', 'elpais'],
  'Economía':   ['larepublica', 'portafolio'],
  'Tecnología': ['xataka'],
  'Ciencia':    ['nasa', 'muyinteresante'],
};
const MONEDAS = ['usd','eur','cop','mxn','brl','ars','clp','pen','uyu','pyg','bob','crc','gtq','dop','pab','cad','gbp','chf','jpy','cny','krw','inr','aud','nzd','sek','nok','dkk','pln','try','zar','aed','sar','ils','hkd','sgd','thb','btc','eth'];
const CIUDADES = [
  ['Nueva York','America/New_York'],['Los Ángeles','America/Los_Angeles'],['Chicago','America/Chicago'],['Miami','America/New_York'],['Toronto','America/Toronto'],
  ['Ciudad de México','America/Mexico_City'],['Bogotá','America/Bogota'],['Lima','America/Lima'],['Caracas','America/Caracas'],['Santiago','America/Santiago'],
  ['Buenos Aires','America/Argentina/Buenos_Aires'],['São Paulo','America/Sao_Paulo'],['Panamá','America/Panama'],['Santo Domingo','America/Santo_Domingo'],
  ['Londres','Europe/London'],['Madrid','Europe/Madrid'],['París','Europe/Paris'],['Berlín','Europe/Berlin'],['Roma','Europe/Rome'],['Lisboa','Europe/Lisbon'],
  ['Moscú','Europe/Moscow'],['Estambul','Europe/Istanbul'],['Dubái','Asia/Dubai'],['Nueva Delhi','Asia/Kolkata'],['Bangkok','Asia/Bangkok'],['Singapur','Asia/Singapore'],
  ['Hong Kong','Asia/Hong_Kong'],['Shanghái','Asia/Shanghai'],['Seúl','Asia/Seoul'],['Tokio','Asia/Tokyo'],['Sídney','Australia/Sydney'],['Auckland','Pacific/Auckland'],
  ['Johannesburgo','Africa/Johannesburg'],['El Cairo','Africa/Cairo'],['Lagos','Africa/Lagos'],['Honolulu','Pacific/Honolulu'],['UTC','UTC'],
];
const DATOS = [
  'Los pulpos tienen tres corazones y sangre azul: su oxígeno viaja en hemocianina, una proteína con cobre.',
  'Colombia es el país con más especies de aves del mundo: más de 1.900 registradas.',
  'En Venus un día dura más que un año: tarda 243 días terrestres en girar sobre sí mismo y 225 en darle la vuelta al Sol.',
  'Botánicamente, el banano es una baya. La fresa no lo es.',
  'La Torre Eiffel puede crecer hasta unos 15 cm en verano por la dilatación del hierro.',
  'El café es originario de Etiopía; llegó a América en el siglo XVIII.',
  'Caño Cristales, en La Macarena, se pone rojo por una planta acuática: la Macarenia clavigera.',
  'Un rayo puede calentar el aire a unos 30.000 °C, cerca de cinco veces la temperatura de la superficie del Sol.',
  'Los colibríes son las únicas aves capaces de volar hacia atrás de forma sostenida.',
  'La luz del Sol tarda unos 8 minutos y 20 segundos en llegar a la Tierra.',
  'Las jirafas tienen el mismo número de vértebras en el cuello que los humanos: siete.',
  'El punto de la Tierra más alejado de su centro no es la cima del Everest, sino la del Chimborazo, en Ecuador.',
  'El cerebro pesa cerca del 2 % del cuerpo, pero consume alrededor del 20 % de su energía.',
  'Los tiburones existen desde hace más de 400 millones de años: son más antiguos que los árboles.',
  'En la Universidad de Oxford ya se enseñaba antes de que se fundara Tenochtitlan, capital del Imperio azteca.',
  'Cleopatra vivió más cerca en el tiempo de la llegada a la Luna que de la construcción de la Gran Pirámide.',
  'El sonido viaja unas cuatro veces más rápido en el agua que en el aire.',
  'Los flamencos son rosados por los pigmentos de las algas y crustáceos que comen.',
  'Un año en Neptuno equivale a unos 165 años terrestres.',
  'Los koalas pueden dormir entre 18 y 22 horas al día.',
  'La Gran Muralla China no se ve a simple vista desde la Luna.',
  'El español es la segunda lengua materna más hablada del mundo, después del chino mandarín.',
  'Los mayas y los aztecas usaban granos de cacao como moneda.',
  'Humanos y chimpancés comparten cerca del 98 % de su ADN.',
  'Hay más partidas posibles de ajedrez que átomos en el universo observable.',
  'El hielo flota porque el agua aumenta cerca de un 9 % su volumen al congelarse.',
  'La Luna se aleja de la Tierra unos 3,8 cm cada año.',
  'Las huellas de los astronautas en la Luna pueden durar millones de años: allí no hay viento ni lluvia que las borre.',
  'La Catedral de Sal de Zipaquirá está construida dentro de una mina, a unos 180 metros bajo tierra.',
  'El cerebro no siente dolor: su tejido no tiene receptores para ello.',
  'Tetris fue creado en 1984 por Alekséi Pázhitnov, un ingeniero soviético.',
  'Las nutrias marinas se toman de las patas mientras duermen para que la corriente no las separe.',
  'El río Amazonas descarga más agua que los siguientes siete ríos más caudalosos juntos.',
  'Colombia es el único país de Sudamérica con costas en el Pacífico y en el Caribe.',
  'El corazón de una ballena azul puede pesar cerca de 180 kg.',
  'La miel bien sellada prácticamente no se daña: su baja humedad y su acidez impiden que crezcan bacterias.',
  'Una cucharadita de estrella de neutrones pesaría miles de millones de toneladas en la Tierra.',
  'El primer mensaje de texto (SMS) se envió en 1992 y decía “Merry Christmas”.',
  'Las abejas pueden reconocer rostros humanos en experimentos de laboratorio.',
  'El agua de mar cubre cerca del 71 % de la superficie terrestre, pero solo una pequeña parte del océano profundo ha sido explorada en detalle.',
  'La Antártida es el desierto más grande del mundo: casi no llueve ni nieva en su interior.',
  'Un caracol puede tener miles de dientes microscópicos en su lengua, llamada rádula.',
  'La palabra “robot” viene del checo “robota”, que significa trabajo forzado.',
  'El ojo de un avestruz es más grande que su cerebro.',
  'Los árboles de un bosque pueden intercambiar nutrientes a través de redes de hongos en sus raíces.',
  'El número cero como cifra con valor propio se desarrolló en la India hacia el siglo V.',
  'La Gran Mancha Roja de Júpiter es una tormenta más grande que la Tierra, observada desde hace siglos.',
  'Las ranas no beben agua por la boca: la absorben a través de la piel.',
  'El monte Everest crece unos milímetros cada año por el choque de placas tectónicas.',
  'El Salto Ángel, en Venezuela, es la cascada más alta del mundo: unos 979 metros.',
];

/* =========================================================
   UTILIDADES
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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
const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
function hace(fecha) {
  const s = (fecha - Date.now()) / 1000, a = Math.abs(s);
  if (a < 3600) return rtf.format(Math.round(s / 60), 'minute');
  if (a < 86400) return rtf.format(Math.round(s / 3600), 'hour');
  return rtf.format(Math.round(s / 86400), 'day');
}
const store = {
  get(k, def) { try { const v = localStorage.getItem('portal:' + k); return v === null ? def : JSON.parse(v); } catch { return def; } },
  set(k, v) { try { localStorage.setItem('portal:' + k, JSON.stringify(v)); } catch {} },
};
async function getJSON(url, ms = 9000) {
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
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
async function copiar(txt) { try { await navigator.clipboard.writeText(txt); toast('Copiado'); } catch { toast('No se pudo copiar'); } }
function sparkSVG(vals, W = 300, H = 56, area = true, grad = 'g' + Math.random().toString(36).slice(2, 7)) {
  const v = vals.filter(x => isFinite(x)); if (v.length < 2) return '';
  const mn = Math.min(...v), mx = Math.max(...v), rg = mx - mn || 1;
  const pts = vals.map((x, i) => [i / (vals.length - 1) * W, H - 3 - (x - mn) / rg * (H - 6)]).filter((p, i) => isFinite(vals[i]));
  const line = pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' '), last = pts[pts.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${area ? `<defs><linearGradient id="${grad}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".22"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs><polygon points="${pts[0][0]},${H} ${line} ${last[0]},${H}" fill="url(#${grad})"/>` : ''}<polyline points="${line}" fill="none" stroke="var(--accent)" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><circle cx="${last[0]}" cy="${last[1]}" r="${area ? 3 : 2.2}" fill="var(--accent)"/></svg>`;
}

/* ---------- tooltip ---------- */
const tip = $('#tip');
document.addEventListener('mouseover', e => {
  const el = e.target.closest('[data-tip]'); if (!el) return;
  tip.textContent = el.dataset.tip; tip.classList.add('on');
  const r = el.getBoundingClientRect(), w = tip.offsetWidth;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  tip.style.top = (r.top - 34) + 'px';
});
document.addEventListener('mouseout', e => { if (e.target.closest('[data-tip]')) tip.classList.remove('on'); });

/* ---------- tema / instalar ---------- */
function pintarTema() { const t = document.documentElement.dataset.theme; $('#tema').textContent = t === 'dark' ? 'Tema claro' : 'Tema oscuro'; $('meta[name=theme-color]').content = t === 'dark' ? '#0e0e0c' : '#f3f1ea'; }
$('#tema').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store.set('tema', t); pintarTema(); };
pintarTema();
let promptInstalar = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptInstalar = e; $('#instalar').hidden = false; });
$('#instalar').onclick = async () => { if (!promptInstalar) return; promptInstalar.prompt(); await promptInstalar.userChoice; promptInstalar = null; $('#instalar').hidden = true; };
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

/* =========================================================
   FESTIVOS DE COLOMBIA
   ========================================================= */
function pascua(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mes - 1, dia);
}
const lunesSig = d => { const w = d.getDay(); return w === 1 ? d : addD(d, (8 - w) % 7); };
const _fest = {};
function festivos(y) {
  if (_fest[y]) return _fest[y];
  const P = pascua(y), F = (m, d) => new Date(y, m - 1, d), L = (m, d) => lunesSig(F(m, d));
  const lista = [
    [F(1, 1), 'Año Nuevo'], [L(1, 6), 'Reyes Magos'], [L(3, 19), 'San José'],
    [addD(P, -3), 'Jueves Santo'], [addD(P, -2), 'Viernes Santo'], [F(5, 1), 'Día del Trabajo'],
    [addD(P, 43), 'Ascensión del Señor'], [addD(P, 64), 'Corpus Christi'], [addD(P, 71), 'Sagrado Corazón'],
    [L(6, 29), 'San Pedro y San Pablo'], [F(7, 20), 'Independencia de Colombia'], [F(8, 7), 'Batalla de Boyacá'],
    [L(8, 15), 'Asunción de la Virgen'], [L(10, 12), 'Diversidad Étnica y Cultural'], [L(11, 1), 'Todos los Santos'],
    [L(11, 11), 'Independencia de Cartagena'], [F(12, 8), 'Inmaculada Concepción'], [F(12, 25), 'Navidad'],
    // Ley 2578 de 2026: Virgen de Chiquinquirá (9 de julio), se traslada al lunes como los demás
    ...(y >= 2026 ? [[L(7, 9), 'Virgen de Chiquinquirá']] : []),
  ].map(([d, n]) => ({ d, n })).sort((a, b) => a.d - b.d);
  const mapa = new Map(lista.map(f => [ymd(f.d), f.n]));
  return (_fest[y] = { lista, mapa });
}
const festivoDe = d => festivos(d.getFullYear()).mapa.get(ymd(d));
const finde = d => d.getDay() === 0 || d.getDay() === 6;
const noLaboral = d => finde(d) || !!festivoDe(d);

function proximoPuente(desde) {
  let d = desde;
  while (noLaboral(addD(d, -1)) && noLaboral(d)) d = addD(d, -1);
  for (let i = 0; i < 500; i++) {
    if (noLaboral(d)) {
      const ini = d; let fin = d; const fest = [];
      while (noLaboral(fin)) { const f = festivoDe(fin); if (f) fest.push({ d: fin, n: f }); fin = addD(fin, 1); }
      fin = addD(fin, -1);
      const len = diaN(fin) - diaN(ini) + 1;
      if (len >= 3 && fest.length && diaN(fin) >= diaN(desde)) return { ini, fin, len, fest };
      d = addD(fin, 1);
    } else d = addD(d, 1);
  }
  return null;
}
function proximosFestivos(desde, n) {
  const y = desde.getFullYear();
  return festivos(y).lista.concat(festivos(y + 1).lista).filter(f => diaN(f.d) >= diaN(desde)).slice(0, n);
}
const enDias = n => n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`;

function renderPuente() {
  const hoy = hoy0(), p = proximoPuente(hoy), h = diaN(hoy);
  const quedan = festivos(hoy.getFullYear()).lista.filter(f => diaN(f.d) >= h).length;
  $('#puenteAnio').textContent = `Quedan ${plural(quedan, 'festivo')} en ${hoy.getFullYear()}`;
  if (!p) { $('#puente').innerHTML = '<p class="err">Sin datos.</p>'; return; }
  const falta = diaN(p.ini) - h, enCurso = falta <= 0;
  const rango = p.ini.getMonth() === p.fin.getMonth()
    ? `${DIA_C[p.ini.getDay()]} ${p.ini.getDate()} – ${DIA_C[p.fin.getDay()]} ${p.fin.getDate()} ${MES_C[p.fin.getMonth()]}`
    : `${fCorta(p.ini)} – ${fCorta(p.fin)}`;
  const prox = proximosFestivos(hoy, 6);
  const antes = prox.find(f => diaN(f.d) < diaN(p.ini));
  let nota = '';
  if (antes) {
    const w = antes.d.getDay();
    const extra = w === 2 ? ` Cae martes: si tomas el lunes ${addD(antes.d, -1).getDate()}, son <b>4 días</b>.` : w === 4 ? ` Cae jueves: si tomas el viernes ${addD(antes.d, 1).getDate()}, son <b>4 días</b>.` : w === 3 ? ' Cae miércoles.' : '';
    nota = `<div class="nota-p">Antes hay festivo: <b>${esc(antes.n)}</b>, ${fCorta(antes.d)} (${enDias(diaN(antes.d) - h)}).${extra}</div>`;
  }
  $('#puente').innerHTML = `
    <div class="puente-big">${rango}</div>
    <div class="puente-meta"><b>${p.len} días</b> · ${esc(p.fest.map(f => f.n).join(' y '))}</div>
    <div class="cuenta-big">${enCurso ? '<span class="n">Ya</span><span class="t">estás en puente. Disfrútalo.</span>' : `<span class="n">${falta}</span><span class="t">${falta === 1 ? 'día' : 'días'} para que empiece</span>`}</div>
    ${nota}
    <div class="lista-f">${prox.filter(f => !p.fest.some(x => ymd(x.d) === ymd(f.d))).slice(0, 4).map(f =>
      `<div class="lf"><span>${esc(f.n)}</span><span class="d">${fCorta(f.d)} · ${enDias(diaN(f.d) - h)}</span></div>`).join('')}</div>`;
  const chip = $('#chipPuente');
  chip.querySelector('.v').textContent = enCurso ? 'En curso' : (falta === 1 ? 'Mañana' : `En ${falta} días`);
  chip.querySelector('.s').textContent = `${rango} · ${p.len} días`;
}

/* ---------- calendario ---------- */
let calY, calM;
function renderCal() {
  const hoy = hoy0(), ini = new Date(calY, calM, 1), off = (ini.getDay() + 6) % 7, dias = new Date(calY, calM + 1, 0).getDate();
  $('#calMes').textContent = cap(ini.toLocaleDateString('es-CO', { month: 'long' })) + ' ' + calY;
  let html = ['L','M','M','J','V','S','D'].map(d => `<span class="dw">${d}</span>`).join('');
  const celdas = Math.ceil((off + dias) / 7) * 7;
  for (let i = 0; i < celdas; i++) {
    const d = new Date(calY, calM, 1 - off + i), f = festivoDe(d), fuera = d.getMonth() !== calM;
    const cls = ['d', fuera && 'fuera', finde(d) && 'finde', f && 'fest', ymd(d) === ymd(hoy) && 'hoy'].filter(Boolean).join(' ');
    html += `<span class="${cls}"${f ? ` data-tip="${esc(f)}"` : ''}>${d.getDate()}</span>`;
  }
  $('#cal').innerHTML = html;
  const fm = festivos(calY).lista.filter(f => f.d.getMonth() === calM);
  $('#calF').innerHTML = fm.length ? fm.map(f => `<span><b>${pad(f.d.getDate())}</b>${esc(f.n)}</span>`).join('') : '<span>Sin festivos este mes.</span>';
}
$('#calPrev').onclick = () => { calM--; if (calM < 0) { calM = 11; calY--; } renderCal(); };
$('#calNext').onclick = () => { calM++; if (calM > 11) { calM = 0; calY++; } renderCal(); };
$('#calHoy').onclick = () => { const h = new Date(); calY = h.getFullYear(); calM = h.getMonth(); renderCal(); };

/* =========================================================
   CABECERA: FECHA, HORA, FOTO DEL DÍA
   ========================================================= */
function semanaISO(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const w = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - w); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 864e5 + 1) / 7);
}
let ultimoDia = '';
function tic() {
  const now = new Date(), y = now.getFullYear();
  const hora = now.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
  const total = diaN(new Date(y + 1, 0, 1)) - diaN(new Date(y, 0, 1)), doy = diaN(now) - diaN(new Date(y, 0, 1)) + 1;
  $('#hSub').textContent = `${hora} · Semana ${semanaISO(now)} · Día ${doy} de ${total} · Faltan ${total - doy} días para ${y + 1}`;
  if (ymd(now) !== ultimoDia) {
    const primera = !ultimoDia; ultimoDia = ymd(now);
    $('#fecha').textContent = cap(now.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }));
    calY = now.getFullYear(); calM = now.getMonth();
    renderPuente(); renderCal(); renderCielo();
    if (!primera) { cargarDestacado(); pintarDato(true); introJuego(juegoActual); pintarChipReto(); }
  }
  if (now.getSeconds() % 30 === 0) relojesTick();
}

let destacado = null;
async function cargarDestacado() {
  const intentar = async d => datos('feat-' + ymd(d), `https://api.wikimedia.org/feed/v1/wikipedia/es/featured/${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`, 180, j => {
    const i = j.image;
    return {
      img: i && i.thumbnail ? { th: i.thumbnail.source, w: i.image?.width || 0, desc: (i.description?.text || '').replace(/\s+/g, ' ').trim(), autor: (i.artist?.text || '').replace(/\s+/g, ' ').trim(), lic: i.license?.type || '', url: i.file_page || '' } : null,
      leidos: (j.mostread?.articles || []).filter(a => a.titles && !/:/.test(a.titles.normalized)).slice(0, 10).map(a => ({ t: a.titles.normalized, d: a.description || '', v: a.views, u: a.content_urls?.desktop?.page || '' })),
      leidosFecha: j.mostread?.date || '',
      efes: (j.onthisday || []).map(e => ({ y: e.year, t: e.text, u: e.pages?.[0]?.content_urls?.desktop?.page || '', th: e.pages?.[0]?.thumbnail?.source || '' })),
    };
  });
  try { destacado = await intentar(hoy0()); if (!destacado.img) throw 0; }
  catch { try { destacado = await intentar(addD(hoy0(), -1)); } catch { destacado = destacado || null; } }
  pintarFoto(); pintarLeidos(); pintarEfes();
}
function pintarFoto() {
  const i = destacado?.img; if (!i) return;
  const ancho = innerWidth > 1300 ? 1920 : innerWidth > 700 ? 1280 : 960;
  const grande = i.w >= ancho ? i.th.replace(/\/(\d+)px-/, `/${ancho}px-`) : i.th;
  const bg = $('#heroBg'), img = new Image();
  img.onload = () => { bg.style.backgroundImage = `url("${img.src}")`; bg.classList.add('on'); };
  img.onerror = () => { if (img.src !== i.th) img.src = i.th; };
  img.src = grande;
  const desc = i.desc.length > 110 ? i.desc.slice(0, 110).replace(/\s+\S*$/, '') + '…' : i.desc;
  const cred = `Foto del día: ${desc}${i.autor ? ' · ' + i.autor : ''}${i.lic ? ' · ' + i.lic : ''}`;
  const a = $('#credito'); a.textContent = cred; a.title = i.desc; if (i.url) a.href = i.url;
  $('#pieFoto').innerHTML = i.url ? `Foto: <a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.autor || 'Wikimedia Commons')}</a>${i.lic ? ' · ' + esc(i.lic) : ''}` : '';
}
function pintarLeidos() {
  const L = destacado?.leidos || [];
  if (destacado?.leidosFecha) { const d = deYmd(destacado.leidosFecha.slice(0, 10)); $('#leidosFecha').textContent = fCorta(d); }
  const comp = new Intl.NumberFormat('es-CO', { notation: 'compact', maximumFractionDigits: 1 });
  $('#leidos').innerHTML = L.length ? L.slice(0, 8).map((a, i) => `<a class="leido" href="${esc(a.u)}" target="_blank" rel="noopener"><span class="r">${i + 1}</span>
    <span class="t">${esc(a.t)}${a.d ? `<small>${esc(a.d)}</small>` : ''}</span><span class="v">${comp.format(a.v)}</span></a>`).join('') : '<p class="err">Sin datos por ahora.</p>';
}
let efeSel = 0;
function pintarEfes() {
  const E = destacado?.efes || [], h = new Date();
  $('#efeFecha').textContent = `${h.getDate()} de ${h.toLocaleDateString('es-CO', { month: 'long' })}`;
  if (!E.length) { $('#efe').innerHTML = '<p class="err">Sin efemérides por ahora.</p>'; return; }
  efeSel = Math.min(efeSel, E.length - 1);
  const e = E[efeSel];
  $('#efe').innerHTML = `<div class="efe-dest"><div><div class="y">${e.y} · hace ${h.getFullYear() - e.y} años</div>
      <p>${e.u ? `<a href="${esc(e.u)}" target="_blank" rel="noopener">${esc(cap(e.t))}</a>` : esc(cap(e.t))}</p></div>
      ${e.th ? `<img src="${esc(e.th)}" alt="" loading="lazy">` : ''}</div>
    <div class="efe-mas">${E.map((x, i) => i === efeSel ? '' : `<button data-i="${i}"><span class="yy">${x.y}</span><span>${esc(cap(x.t.length > 120 ? x.t.slice(0, 120).replace(/\s+\S*$/, '') + '…' : x.t))}</span></button>`).join('')}</div>`;
}
$('#efe').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { efeSel = +b.dataset.i; pintarEfes(); } });

/* =========================================================
   CLIMA
   ========================================================= */
const ICO = {
  sol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  luna: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg>',
  parcial: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 4.2v1.3M3.7 9H5M5.2 5.7l.9.9M12.6 6.6l.9-.9"/><path d="M5.6 11.3a3.6 3.6 0 0 1 6.3-3.1"/><path d="M8 19.5h9a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6 1.3A2.9 2.9 0 0 0 8 19.5z"/></svg>',
  nube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M7 18.5h10.5a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.7A3.2 3.2 0 0 0 7 18.5z"/></svg>',
  niebla: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 9h16M3 13h18M5 17h14"/></svg>',
  lluvia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14.5h10.5a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.7A3.2 3.2 0 0 0 7 14.5z"/><path d="M8.5 17.5l-1 2.5M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5"/></svg>',
  tormenta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14.5h10.5a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.7A3.2 3.2 0 0 0 7 14.5z"/><path d="M12.5 15.5l-2 3.5h3l-2 3.5"/></svg>',
};
const WMO = c => c === 0 ? ['Despejado', 'sol'] : c === 1 ? ['Mayormente despejado', 'sol'] : c === 2 ? ['Parcialmente nublado', 'parcial'] :
  c === 3 ? ['Nublado', 'nube'] : c <= 48 ? ['Niebla', 'niebla'] : c <= 57 ? ['Llovizna', 'lluvia'] : c === 61 ? ['Lluvia leve', 'lluvia'] :
  c === 63 ? ['Lluvia moderada', 'lluvia'] : c <= 67 ? ['Lluvia fuerte', 'lluvia'] : c <= 77 ? ['Nieve', 'nube'] : c === 80 ? ['Chubascos leves', 'lluvia'] :
  c <= 82 ? ['Chubascos', 'lluvia'] : c <= 86 ? ['Nieve', 'nube'] : ['Tormenta', 'tormenta'];
let ciudad = store.get('ciudad', null);

async function cargarClima() {
  const chip = $('#chipClima');
  if (!ciudad) {
    $('#climaLugar').textContent = '';
    $('#climaCuerpo').innerHTML = `<div class="clima-vacio"><h3>¿Dónde estás?</h3><p>Busca tu ciudad o usa tu ubicación para ver el clima y el pronóstico. Se guarda solo en este navegador.</p></div>`;
    chip.querySelector('.v').textContent = '—'; chip.querySelector('.s').textContent = 'Elige tu ciudad';
    renderCielo(); return;
  }
  $('#climaLugar').textContent = ciudad.nombre;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${ciudad.lat}&longitude=${ciudad.lon}` +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=5';
  try {
    const j = await datos('clima:' + ciudad.lat.toFixed(2) + ',' + ciudad.lon.toFixed(2), url, 20);
    const c = j.current, [desc, ic0] = WMO(c.weather_code), ic = !c.is_day && ic0 === 'sol' ? 'luna' : ic0;
    $('#climaCuerpo').innerHTML = `
      <div class="clima-hoy">${ICO[ic]}<div class="t">${Math.round(c.temperature_2m)}°</div>
        <div><div class="d">${desc}</div><div class="s">Sensación ${Math.round(c.apparent_temperature)}° · Máx ${Math.round(j.daily.temperature_2m_max[0])}° Mín ${Math.round(j.daily.temperature_2m_min[0])}°<br>Humedad ${c.relative_humidity_2m} % · Viento ${Math.round(c.wind_speed_10m)} km/h</div></div></div>
      <div class="dias">${j.daily.time.slice(1, 5).map((t, k) => {
        const i = k + 1, [d, ico] = WMO(j.daily.weather_code[i]), f = deYmd(t);
        return `<div class="dia" data-tip="${d}"><div class="n">${DIA_C[f.getDay()]}</div>${ICO[ico]}
          <div class="r">${Math.round(j.daily.temperature_2m_max[i])}° <span>${Math.round(j.daily.temperature_2m_min[i])}°</span></div>
          <div class="ll">${j.daily.precipitation_probability_max[i] ?? 0} %</div></div>`;
      }).join('')}</div>`;
    chip.querySelector('.v').textContent = `${Math.round(c.temperature_2m)}° · ${desc}`;
    chip.querySelector('.s').textContent = ciudad.nombre;
    renderCielo(j.daily.sunrise[0].slice(11, 16), j.daily.sunset[0].slice(11, 16));
  } catch {
    $('#climaCuerpo').innerHTML = '<p class="err">Sin datos del clima por ahora.</p>';
    renderCielo();
  }
}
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
function renderCielo(sale, pone) {
  const l = faseLunar();
  $('#cielo').innerHTML = `${svgLuna(l.p)}<div><b>${l.nombre}</b> · ${Math.round(l.ilum * 100)} %${sale ? `<br>Sol: sale ${h12(sale)} · se oculta ${h12(pone)}` : ''}</div>`;
}
function elegirCiudad(c) { ciudad = c; store.set('ciudad', c); $('#sugs').hidden = true; $('#ciudadIn').value = ''; cargarClima(); }
let sugT, sugLista = [];
$('#ciudadIn').addEventListener('input', e => {
  clearTimeout(sugT); const q = e.target.value.trim();
  if (q.length < 2) { $('#sugs').hidden = true; return; }
  sugT = setTimeout(async () => {
    try {
      const j = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=es`);
      sugLista = (j.results || []).map(r => ({ nombre: r.name, region: [r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude }));
      $('#sugs').innerHTML = sugLista.length ? sugLista.map((r, i) => `<button type="button" data-i="${i}">${esc(r.nombre)} <small>${esc(r.region)}</small></button>`).join('') : '<button type="button" disabled><small>Sin resultados</small></button>';
      $('#sugs').hidden = false;
    } catch { $('#sugs').hidden = true; }
  }, 280);
});
$('#ciudadIn').addEventListener('keydown', e => { if (e.key === 'Enter' && sugLista[0] && !$('#sugs').hidden) { e.preventDefault(); elegirCiudad(sugLista[0]); } if (e.key === 'Escape') $('#sugs').hidden = true; });
$('#sugs').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) elegirCiudad(sugLista[+b.dataset.i]); });
document.addEventListener('click', e => { if (!e.target.closest('.ciudad')) $('#sugs').hidden = true; });
$('#geoBtn').onclick = () => {
  if (!navigator.geolocation) return toast('Tu navegador no permite ubicación');
  $('#geoBtn').textContent = 'Buscando…';
  navigator.geolocation.getCurrentPosition(async pos => {
    const lat = +pos.coords.latitude.toFixed(4), lon = +pos.coords.longitude.toFixed(4);
    let nombre = 'Tu ubicación';
    try { const j = await getJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=es`, 6000); nombre = j.city || j.locality || j.principalSubdivision || nombre; } catch {}
    $('#geoBtn').textContent = 'Mi ubicación';
    elegirCiudad({ nombre, lat, lon });
  }, () => { $('#geoBtn').textContent = 'Mi ubicación'; toast('No se pudo obtener la ubicación'); }, { timeout: 10000, maximumAge: 3600e3 });
};

/* =========================================================
   TRM
   ========================================================= */
let trmFilas = null;
function trmEn(fecha) {
  if (!trmFilas) return null;
  const r = trmFilas.find(x => x.de <= fecha && x.a >= fecha) || trmFilas.find(x => x.de <= fecha);
  return r ? r.v : null;
}
async function cargarTRM() {
  const cuerpo = $('#trmCuerpo');
  try {
    trmFilas = await datos('trm', 'https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde%20DESC&$limit=60', 60,
      j => j.map(r => ({ v: +r.valor, de: r.vigenciadesde.slice(0, 10), a: r.vigenciahasta.slice(0, 10) })));
    const hoy = ymd(new Date());
    let i = trmFilas.findIndex(r => r.de <= hoy && r.a >= hoy); if (i < 0) i = trmFilas.findIndex(r => r.de <= hoy); if (i < 0) i = 0;
    const act = trmFilas[i], ant = trmFilas[i + 1], man = i > 0 && trmFilas[i - 1].de > hoy ? trmFilas[i - 1] : null;
    const dif = ant ? act.v - ant.v : 0, pct = ant ? dif / ant.v * 100 : 0;
    const serie = trmFilas.slice(i, i + 30).reverse();
    const fd = s => { const [, M, D] = s.split('-'); return `${+D} ${MES_C[M - 1]}`; };
    $('#trmFecha').textContent = act.de === act.a ? `vigente ${fd(act.de)}` : `${fd(act.de)} – ${fd(act.a)}`;
    const vs = serie.map(x => x.v);
    cuerpo.innerHTML = `
      <div class="trm-valor">$${nf(act.v)}<small>COP</small></div>
      <div class="var">${ant ? `<span class="${dif > 0 ? 'sube' : dif < 0 ? 'baja' : ''}">${dif > 0 ? '▲' : dif < 0 ? '▼' : '='} ${nf(Math.abs(dif))} (${nf(Math.abs(pct))} %)</span> <span class="faint">vs. anterior</span>` : ''}</div>
      <div class="spark">${sparkSVG(vs)}</div>
      <div class="spark-ej"><span>${fd(serie[0].de)}</span><span>mín ${nf(Math.min(...vs), 0)} · máx ${nf(Math.max(...vs), 0)}</span><span>hoy</span></div>
      <div class="fila-mon">
        <div class="mini"><div class="k">${man ? 'TRM de mañana' : 'TRM anterior'}</div><div class="v">${man ? '$' + nf(man.v) : ant ? '$' + nf(ant.v) : '—'}</div></div>
        <div class="mini"><div class="k">Variación 30 registros</div><div class="v ${vs[vs.length - 1] >= vs[0] ? 'sube' : 'baja'}">${vs[vs.length - 1] >= vs[0] ? '+' : '−'}${nf(Math.abs((vs[vs.length - 1] / vs[0] - 1) * 100))} %</div></div>
      </div>`;
    const chip = $('#chipTrm');
    chip.querySelector('.v').textContent = '$' + nf(act.v);
    chip.querySelector('.s').textContent = ant ? `${dif > 0 ? '▲' : dif < 0 ? '▼' : '='} ${nf(Math.abs(pct))} % · ${man ? 'mañana $' + nf(man.v, 0) : 'vs. anterior'}` : '';
    calcRender();
  } catch {
    cuerpo.innerHTML = '<p class="err">No se pudo cargar la TRM ahora. Se reintenta en unos minutos.</p>';
  }
}

/* =========================================================
   CALCULADORA MULTI-MONEDA
   ========================================================= */
const nomMoneda = (() => { let dn = null; try { dn = new Intl.DisplayNames(['es'], { type: 'currency' }); } catch {} const extra = { BTC: 'bitcóin', ETH: 'ether' };
  return c => { const u = c.toUpperCase(); if (extra[u]) return extra[u]; try { const n = dn && dn.of(u); return n && n !== u ? n : u; } catch { return u; } }; })();
const calc = { monto: store.get('cMonto', '100'), base: store.get('cBase', 'usd'), destinos: store.get('cDest', ['cop', 'eur', 'mxn', 'gbp', 'brl']), usarTrm: store.get('cTrm', true) };
const FX_DIAS = [30, 26, 22, 18, 14, 10, 7, 4, 1];
let fx = null; // { ultimo: {fecha, m}, hist: [{fecha, m}] }
const fxRecorte = j => { const m = {}; MONEDAS.forEach(c => { if (j.usd && j.usd[c]) m[c] = j.usd[c]; }); return { fecha: j.date, m }; };
async function fxDia(tag) {
  const urls = [`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${tag}/v1/currencies/usd.json`, `https://${tag}.currency-api.pages.dev/v1/currencies/usd.json`];
  for (const u of urls) { try { return fxRecorte(await getJSON(u, 8000)); } catch {} }
  throw new Error('fx');
}
async function cargarFX() {
  const hoy = hoy0();
  let ultimo = store.get('fx:latest', null);
  if (!ultimo || Date.now() - ultimo.t > 3 * 3600e3) { try { ultimo = { t: Date.now(), d: await fxDia('latest') }; store.set('fx:latest', ultimo); } catch { if (!ultimo) ultimo = null; } }
  const hist = await Promise.all(FX_DIAS.map(async k => {
    const tag = ymd(addD(hoy, -k)), c = store.get('fx:' + tag, null);
    if (c) return c;
    try { const d = await fxDia(tag); store.set('fx:' + tag, d); return d; } catch { return null; }
  }));
  // limpieza de fechas viejas
  try { Object.keys(localStorage).filter(k => /^portal:fx:\d{4}-/.test(k) && k.slice(10) < ymd(addD(hoy, -40))).forEach(k => localStorage.removeItem(k)); } catch {}
  fx = { ultimo: ultimo && ultimo.d, hist: hist.filter(Boolean) };
  calcRender();
}
function tasa(code, snap) { // unidades de `code` por 1 USD
  if (code === 'usd') return 1;
  if (code === 'cop' && calc.usarTrm && trmFilas) { const t = trmEn(snap.fecha); if (t) return t; }
  return snap.m[code];
}
function calcControles() {
  const opts = MONEDAS.map(c => `<option value="${c}"${c === calc.base ? ' selected' : ''}>${c.toUpperCase()} · ${esc(nomMoneda(c))}</option>`).join('');
  $('#cBase').innerHTML = opts;
  $('#cMonto').value = calc.monto;
  $('#usarTrm').checked = calc.usarTrm;
  const libres = MONEDAS.filter(c => c !== calc.base && !calc.destinos.includes(c));
  $('#cChips').innerHTML = calc.destinos.filter(c => c !== calc.base).map(c => `<span class="chm">${c.toUpperCase()}<button type="button" data-q="${c}" aria-label="Quitar ${c.toUpperCase()}">×</button></span>`).join('') +
    `<select class="campo" id="cAdd" aria-label="Añadir moneda"><option value="">+ Añadir moneda</option>${libres.map(c => `<option value="${c}">${c.toUpperCase()} · ${esc(nomMoneda(c))}</option>`).join('')}</select>`;
  $('#cAdd').onchange = e => { if (e.target.value) { calc.destinos.push(e.target.value); store.set('cDest', calc.destinos); calcControles(); calcRender(); } };
}
$('#cChips').addEventListener('click', e => { const b = e.target.closest('button[data-q]'); if (!b) return; calc.destinos = calc.destinos.filter(c => c !== b.dataset.q); store.set('cDest', calc.destinos); calcControles(); calcRender(); });
$('#cMonto').addEventListener('input', e => { calc.monto = e.target.value; store.set('cMonto', calc.monto); calcRender(); });
$('#cBase').addEventListener('change', e => { calc.base = e.target.value; store.set('cBase', calc.base); calcControles(); calcRender(); });
$('#usarTrm').addEventListener('change', e => { calc.usarTrm = e.target.checked; store.set('cTrm', calc.usarTrm); calcRender(); });
const parseMonto = s => { s = String(s || '').trim().replace(/\s/g, ''); if (/,\d{1,6}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(/,/g, ''); const n = parseFloat(s); return isFinite(n) ? n : 0; };
function calcRender() {
  if (!fx || !fx.ultimo) { if (fx) $('#cTabla').innerHTML = '<p class="err">No se pudieron cargar las tasas de cambio.</p>'; return; }
  const B = calc.base, monto = parseMonto(calc.monto), U = fx.ultimo;
  const cross = (snap, c) => { const tb = tasa(B, snap), tc = tasa(c, snap); return tb && tc ? tc / tb : NaN; };
  const hist = fx.hist.slice().sort((a, b) => a.fecha < b.fecha ? -1 : 1);
  const hace = k => { const f = ymd(addD(hoy0(), -k)); return hist.filter(s => s.fecha <= f).pop() || hist[0]; };
  const filas = calc.destinos.filter(c => c !== B).map(c => {
    const now = cross(U, c), h7 = hace(7), h30 = hace(30);
    const v7 = h7 ? (now / cross(h7, c) - 1) * 100 : NaN, v30 = h30 ? (now / cross(h30, c) - 1) * 100 : NaN;
    const serie = hist.map(s => cross(s, c)).concat(now);
    return { c, now, eq: monto * now, v7, v30, serie };
  });
  const pv = v => isFinite(v) ? `<span class="${v > 0.005 ? 'pos' : v < -0.005 ? 'neg' : ''}">${v > 0 ? '+' : v < 0 ? '−' : ''}${nf(Math.abs(v))} %</span>` : '<span class="faint">—</span>';
  $('#cTabla').innerHTML = filas.length ? `<table class="tabla"><thead><tr><th>Moneda</th><th>Equivale</th><th class="tasa">1 ${B.toUpperCase()} =</th><th>7 días</th><th>30 días</th><th class="sp">Tendencia</th></tr></thead><tbody>${filas.map(f =>
      `<tr><td><b>${f.c.toUpperCase()}</b><small>${esc(nomMoneda(f.c))}</small></td><td class="eq">${nfAuto(f.eq)}</td><td class="tasa">${nfAuto(f.now)}</td><td>${pv(f.v7)}</td><td>${pv(f.v30)}</td><td class="sp">${sparkSVG(f.serie, 90, 26, false)}</td></tr>`).join('')}</tbody></table>`
    : '<p class="err" style="margin-top:14px">Añade al menos una moneda para comparar.</p>';
  const ok = filas.filter(f => isFinite(f.v30));
  let txt = '';
  if (ok.length === 1) {
    const f = ok[0];
    txt = `En 30 días, 1 ${B.toUpperCase()} pasó de <b>${nfAuto(f.now / (1 + f.v30 / 100))}</b> a <b>${nfAuto(f.now)} ${f.c.toUpperCase()}</b> (${pv(f.v30)}). En la última semana: ${pv(f.v7)}.`;
  } else if (ok.length > 1) {
    const s = ok.slice().sort((a, b) => b.v30 - a.v30), mx = s[0], mn = s[s.length - 1];
    if (mn.v30 > 0) txt = `En 30 días, el <b>${B.toUpperCase()}</b> se fortaleció frente a todas las monedas comparadas; más frente al <b>${mx.c.toUpperCase()}</b> (${pv(mx.v30)}) y menos frente al <b>${mn.c.toUpperCase()}</b> (${pv(mn.v30)}).`;
    else if (mx.v30 < 0) txt = `En 30 días, el <b>${B.toUpperCase()}</b> se debilitó frente a todas las monedas comparadas; más frente al <b>${mn.c.toUpperCase()}</b> (${pv(mn.v30)}) y menos frente al <b>${mx.c.toUpperCase()}</b> (${pv(mx.v30)}).`;
    else txt = `En 30 días, el <b>${B.toUpperCase()}</b> ganó más frente al <b>${mx.c.toUpperCase()}</b> (${pv(mx.v30)}) y perdió más frente al <b>${mn.c.toUpperCase()}</b> (${pv(mn.v30)}).`;
    const vol = ok.map(f => { const v = f.serie.filter(isFinite); const r = v.slice(1).map((x, i) => Math.abs(x / v[i] - 1)); return { c: f.c, m: r.reduce((a, b) => a + b, 0) / (r.length || 1) }; }).sort((a, b) => b.m - a.m)[0];
    if (vol) txt += ` La más volátil del periodo: <b>${vol.c.toUpperCase()}</b>.`;
  }
  $('#cAnalisis').innerHTML = txt;
  $('#cLeyenda').textContent = `Variación de 1 ${B.toUpperCase()} expresado en cada moneda: positivo significa que el ${B.toUpperCase()} compra más. Tasas de mercado de cierre diario (${fx.ultimo.fecha})${calc.usarTrm ? '; COP con la TRM oficial' : ''}.`;
}

/* =========================================================
   HERRAMIENTAS
   ========================================================= */
let herrActual = 'habiles';
const H = {};
function abrirHerr(id) {
  herrActual = id; $$('#hTabs button').forEach(b => b.classList.toggle('on', b.dataset.h === id));
  H[id]();
}
$('#hTabs').onclick = e => { const b = e.target.closest('button'); if (b) abrirHerr(b.dataset.h); };

// --- Días hábiles ---
let habModo = 'entre';
H.habiles = () => {
  const h = hoy0();
  $('#herr').innerHTML = `
    <div class="seg" id="habSeg"><button data-m="entre" class="${habModo === 'entre' ? 'on' : ''}">Entre dos fechas</button><button data-m="sumar" class="${habModo === 'sumar' ? 'on' : ''}">Sumar días hábiles</button></div>
    ${habModo === 'entre' ? `
    <div class="fila"><label>Desde<input type="date" class="campo" id="hb1" value="${ymd(h)}"></label><label>Hasta<input type="date" class="campo" id="hb2" value="${ymd(addD(h, 30))}"></label>
      <label style="flex-direction:row;align-items:center;gap:7px;padding-bottom:9px"><input type="checkbox" id="hbSig" checked style="accent-color:var(--accent)"> Contar desde el día siguiente</label></div>`
    : `<div class="fila"><label>Fecha inicial<input type="date" class="campo" id="hb1" value="${ymd(h)}"></label><label>Días hábiles<input type="number" class="campo" id="hbN" value="10" min="1" max="1000" style="width:110px"></label></div>`}
    <div class="res" id="hbRes"></div>
    <div class="leyenda-c">Descuenta sábados, domingos y festivos de Colombia (Ley Emiliani y Semana Santa incluidas).</div>`;
  $('#habSeg').onclick = e => { const b = e.target.closest('button'); if (b) { habModo = b.dataset.m; H.habiles(); } };
  $$('#herr input').forEach(i => i.addEventListener('input', calcHabiles));
  calcHabiles();
};
function calcHabiles() {
  const out = $('#hbRes'), v1 = $('#hb1').value; if (!v1) return;
  const d1 = deYmd(v1);
  if (habModo === 'entre') {
    const v2 = $('#hb2').value; if (!v2) return;
    let a = d1, b = deYmd(v2), inv = false; if (b < a) { [a, b] = [b, a]; inv = true; }
    const ini = $('#hbSig').checked ? addD(a, 1) : a;
    let hab = 0, fs = 0; const fest = [];
    for (let d = ini; diaN(d) <= diaN(b); d = addD(d, 1)) { const f = festivoDe(d); if (finde(d)) fs++; else if (f) fest.push({ d, n: f }); else hab++; }
    const cal = Math.max(0, diaN(b) - diaN(ini) + 1);
    out.innerHTML = `<div class="big">${hab}<small>${hab === 1 ? 'día hábil' : 'días hábiles'}</small></div>
      <div class="det">${inv ? 'Fechas invertidas. ' : ''}Del <b>${fCortaA(ini)}</b> al <b>${fCortaA(b)}</b>: ${plural(cal, 'día')} calendario, ${plural(fs, 'día')} de fin de semana${fest.length ? ` y ${plural(fest.length, 'festivo')}: ${fest.map(f => `${esc(f.n)} (${f.d.getDate()} ${MES_C[f.d.getMonth()]})`).join(', ')}` : ', sin festivos entre semana'}.</div>`;
  } else {
    const n = Math.max(0, Math.min(1000, parseInt($('#hbN').value) || 0));
    let d = d1, c = 0; const fest = [];
    while (c < n) { d = addD(d, 1); const f = festivoDe(d); if (finde(d)) continue; if (f) { fest.push({ d, n: f }); continue; } c++; }
    out.innerHTML = `<div class="big">${cap(fCortaA(d))}</div>
      <div class="det">${plural(n, 'día hábil', 'días hábiles')} después del ${fCortaA(d1)} (${plural(diaN(d) - diaN(d1), 'día')} calendario)${fest.length ? `. Se saltan ${plural(fest.length, 'festivo')}: ${fest.map(f => `${esc(f.n)} (${f.d.getDate()} ${MES_C[f.d.getMonth()]})`).join(', ')}` : ''}.</div>`;
  }
}

// --- IVA y porcentajes ---
let ivaModo = 'iva';
H.iva = () => {
  $('#herr').innerHTML = `
    <div class="seg" id="ivaSeg"><button data-m="iva" class="${ivaModo === 'iva' ? 'on' : ''}">IVA</button><button data-m="pct" class="${ivaModo === 'pct' ? 'on' : ''}">Porcentajes</button></div>
    ${ivaModo === 'iva' ? `
    <div class="fila"><label>Valor<input class="campo" id="ivV" inputmode="decimal" value="100000" style="width:160px;font-family:var(--mono)"></label>
      <label>Tarifa<select class="campo" id="ivT"><option value="19">19 %</option><option value="5">5 %</option><option value="0">0 %</option><option value="x">Otra…</option></select></label>
      <label id="ivXl" hidden>Tarifa %<input class="campo" id="ivX" inputmode="decimal" value="8" style="width:80px"></label>
      <label>El valor<select class="campo" id="ivM"><option value="sin">no incluye IVA</option><option value="con">ya incluye IVA</option></select></label></div>
    <div class="res" id="ivRes"></div>` : `
    <div class="res"><div class="fila" style="align-items:center;gap:8px;font-size:14px">¿Cuánto es <input class="campo" id="p1a" value="15" style="width:70px"> % de <input class="campo" id="p1b" value="250000" style="width:120px"> ? <b class="mono" id="p1r" style="font-size:17px"></b></div></div>
    <div class="res"><div class="fila" style="align-items:center;gap:8px;font-size:14px"><input class="campo" id="p2a" value="45000" style="width:110px"> ¿qué % es de <input class="campo" id="p2b" value="300000" style="width:120px"> ? <b class="mono" id="p2r" style="font-size:17px"></b></div></div>
    <div class="res"><div class="fila" style="align-items:center;gap:8px;font-size:14px">Variación de <input class="campo" id="p3a" value="3500" style="width:100px"> a <input class="campo" id="p3b" value="3618" style="width:100px"> <b class="mono" id="p3r" style="font-size:17px"></b></div></div>`}`;
  $('#ivaSeg').onclick = e => { const b = e.target.closest('button'); if (b) { ivaModo = b.dataset.m; H.iva(); } };
  $$('#herr input, #herr select').forEach(i => i.addEventListener('input', calcIva));
  calcIva();
};
function calcIva() {
  if (ivaModo === 'iva') {
    const v = parseMonto($('#ivV').value), sel = $('#ivT').value; $('#ivXl').hidden = sel !== 'x';
    const t = (sel === 'x' ? parseMonto($('#ivX').value) : +sel) / 100, con = $('#ivM').value === 'con';
    const base = con ? v / (1 + t) : v, iva = base * t, total = base + iva;
    $('#ivRes').innerHTML = `<div class="big">$${nf(total, 2)}<small>total con IVA</small></div>
      <div class="det">Base: <b>$${nf(base, 2)}</b> · IVA (${nf(t * 100, t * 100 % 1 ? 2 : 0)} %): <b>$${nf(iva, 2)}</b></div>`;
  } else {
    const g = id => parseMonto($(id).value);
    $('#p1r').textContent = '= ' + nfAuto(g('#p1a') / 100 * g('#p1b'));
    $('#p2r').textContent = g('#p2b') ? '= ' + nf(g('#p2a') / g('#p2b') * 100) + ' %' : '';
    const a = g('#p3a'), b = g('#p3b'); $('#p3r').textContent = a ? `= ${b >= a ? '+' : '−'}${nf(Math.abs((b / a - 1) * 100))} %` : '';
  }
}

// --- Contraseña ---
const clave = { len: 20, may: true, min: true, num: true, sim: true, amb: true };
H.clave = () => {
  $('#herr').innerHTML = `
    <div class="res"><div class="pw" id="pw"></div><div class="fuerza"><i id="pwF"></i></div><div class="det" id="pwD"></div></div>
    <div class="fila"><label style="flex:1;min-width:200px">Longitud: <b class="mono" id="pwLv" style="color:var(--text)">${clave.len}</b><input type="range" id="pwL" min="8" max="64" value="${clave.len}" style="accent-color:var(--accent)"></label></div>
    <div class="fila" style="gap:14px;font-size:13px">${[['may', 'Mayúsculas'], ['min', 'Minúsculas'], ['num', 'Números'], ['sim', 'Símbolos'], ['amb', 'Evitar ambiguos (O0l1)']].map(([k, n]) =>
      `<label style="flex-direction:row;align-items:center;gap:6px;color:var(--text);font-size:13px"><input type="checkbox" data-k="${k}" ${clave[k] ? 'checked' : ''} style="accent-color:var(--accent)">${n}</label>`).join('')}</div>
    <div class="pie" style="padding-top:0"><button class="btn pri" id="pwOtra">Generar otra</button><button class="btn" id="pwCopiar">Copiar</button></div>
    <div class="leyenda-c">Se genera en tu navegador con criptografía segura. No se envía ni se guarda.</div>`;
  $('#pwL').oninput = e => { clave.len = +e.target.value; $('#pwLv').textContent = clave.len; genClave(); };
  $$('#herr input[data-k]').forEach(i => i.onchange = () => { clave[i.dataset.k] = i.checked; genClave(); });
  $('#pwOtra').onclick = genClave; $('#pwCopiar').onclick = () => copiar($('#pw').textContent);
  genClave();
};
function genClave() {
  let set = '';
  if (clave.may) set += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; if (clave.min) set += 'abcdefghijklmnopqrstuvwxyz';
  if (clave.num) set += '0123456789'; if (clave.sim) set += '!@#$%&*?-_=+.:;';
  if (clave.amb) set = set.replace(/[O0Il1]/g, '');
  if (!set) { $('#pw').textContent = 'Elige al menos un tipo de carácter'; return; }
  const out = [], lim = 256 - (256 % set.length), buf = new Uint8Array(1);
  while (out.length < clave.len) { crypto.getRandomValues(buf); if (buf[0] < lim) out.push(set[buf[0] % set.length]); }
  $('#pw').textContent = out.join('');
  const bits = Math.round(clave.len * Math.log2(set.length));
  const [et, w, col] = bits < 50 ? ['Débil', 25, 'var(--bad)'] : bits < 75 ? ['Aceptable', 50, 'var(--accent)'] : bits < 100 ? ['Fuerte', 78, 'var(--ok)'] : ['Muy fuerte', 100, 'var(--ok)'];
  $('#pwF').style.width = w + '%'; $('#pwF').style.background = col;
  $('#pwD').innerHTML = `<b>${et}</b> · ${bits} bits de entropía`;
}

// --- QR ---
let qrLib = null;
function cargarQRLib() {
  if (qrLib) return qrLib;
  return (qrLib = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; s.onload = () => ok(window.qrcode); s.onerror = mal; document.head.appendChild(s); }));
}
H.qr = () => {
  $('#herr').innerHTML = `
    <div class="fila"><label style="flex:1;min-width:220px">Enlace o texto<input class="campo" id="qrT" value="${esc(store.get('qrT', 'https://'))}" style="font-size:14px"></label></div>
    <div class="qr-box"><canvas id="qrC" width="330" height="330"></canvas>
      <div style="display:flex;flex-direction:column;gap:8px"><span class="muted" style="font-size:13px;max-width:240px">El código se genera en tu navegador. Sirve para enlaces, WhatsApp (https://wa.me/57…), wifi o cualquier texto.</span>
      <div class="pie" style="padding-top:0"><button class="btn pri" id="qrDesc">Descargar PNG</button></div></div></div>`;
  let t; $('#qrT').oninput = () => { clearTimeout(t); t = setTimeout(dibujarQR, 200); };
  $('#qrDesc').onclick = () => { const a = document.createElement('a'); a.download = 'codigo-qr.png'; a.href = $('#qrC').toDataURL('image/png'); a.click(); };
  dibujarQR();
};
async function dibujarQR() {
  const txt = $('#qrT').value, cv = $('#qrC'); store.set('qrT', txt);
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (!txt.trim()) return;
  try {
    const qrcode = await cargarQRLib();
    if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs['UTF-8']) qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const q = qrcode(0, 'M'); q.addData(txt); q.make();
    const n = q.getModuleCount(), m = 2, sz = Math.floor(cv.width / (n + m * 2)), off = Math.floor((cv.width - sz * n) / 2);
    ctx.fillStyle = '#111';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(off + c * sz, off + r * sz, sz, sz);
  } catch { ctx.fillStyle = '#999'; ctx.font = '14px sans-serif'; ctx.fillText('Texto demasiado largo', 90, 165); }
}

// --- Hora mundial ---
let relojes = store.get('relojes', ['America/New_York', 'Europe/Madrid', 'America/Mexico_City', 'America/Argentina/Buenos_Aires', 'Europe/London', 'Asia/Tokyo']);
const tzLocal = Intl.DateTimeFormat().resolvedOptions().timeZone;
const nomCiudad = tz => (CIUDADES.find(c => c[1] === tz) || [tz.split('/').pop().replace(/_/g, ' ')])[0];
function offMin(tz, d = new Date()) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d);
  const g = t => +p.find(x => x.type === t).value;
  return Math.round((Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - Math.floor(d.getTime() / 60000) * 60000) / 60000);
}
H.mundo = () => {
  $('#herr').innerHTML = `<div class="relojes" id="rjs"></div>
    <div class="fila"><label>Añadir ciudad<select class="campo" id="rjAdd"><option value="">Elegir…</option>${CIUDADES.filter(c => !relojes.includes(c[1])).map(c => `<option value="${c[1]}">${esc(c[0])}</option>`).join('')}</select></label></div>`;
  $('#rjAdd').onchange = e => { if (e.target.value) { relojes.push(e.target.value); store.set('relojes', relojes); H.mundo(); } };
  $('#rjs').onclick = e => { const b = e.target.closest('button[data-tz]'); if (b) { relojes = relojes.filter(t => t !== b.dataset.tz); store.set('relojes', relojes); H.mundo(); } };
  relojesTick();
};
function relojesTick() {
  const cont = $('#rjs'); if (!cont) return;
  const now = new Date(), oL = offMin(tzLocal, now), hoyL = new Intl.DateTimeFormat('en-CA', { timeZone: tzLocal }).format(now);
  const card = (tz, local) => {
    const o = offMin(tz, now), dif = (o - oL) / 60, dia = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(now);
    const rel = dia > hoyL ? ' · mañana' : dia < hoyL ? ' · ayer' : '';
    const h = now.toLocaleTimeString('es-CO', { timeZone: tz, hour: 'numeric', minute: '2-digit' });
    return `<div class="rj${local ? ' local' : ''}">${local ? '' : `<button class="x" data-tz="${tz}" aria-label="Quitar">×</button>`}<div class="c">${local ? 'Tu hora · ' : ''}${esc(nomCiudad(tz))}</div><div class="h">${h}</div>
      <div class="o">${local ? 'local' : (dif === 0 ? 'misma hora' : (dif > 0 ? '+' : '−') + nf(Math.abs(dif), Math.abs(dif) % 1 ? 1 : 0) + ' h')}${rel}</div></div>`;
  };
  cont.innerHTML = card(tzLocal, true) + relojes.filter(t => t !== tzLocal).map(t => card(t, false)).join('');
}

/* =========================================================
   JUEGOS + RETO DEL DÍA
   ========================================================= */
const J = $('#juego');
let juegoActual = 'reto', limpiar = () => {};
const JUEGOS = {
  calculo: { t: 'Cálculo', d: 'Resuelve todas las operaciones que puedas en 60 segundos. Escribe la respuesta: si es correcta, pasa sola.', u: 'aciertos' },
  orden:   { t: 'Orden', d: 'Memoriza dónde están los números. Toca el 1 y los demás se ocultan: sigue en orden. Tres errores y se acaba.', u: 'números' },
  colores: { t: 'Colores', d: 'Elige el color de la tinta, no lo que dice la palabra. 30 segundos. Teclas 1 a 4.', u: 'puntos' },
};
const RETO_EPOCA = new Date(2026, 10, 25);
const retoInfo = () => {
  const h = hoy0(), n = diaN(h) - diaN(RETO_EPOCA) + 1, tipo = ['calculo', 'orden', 'colores'][((n % 3) + 3) % 3];
  return { n, tipo, fecha: ymd(h), seed: +ymd(h).replace(/-/g, '') };
};
function racha() {
  const jug = store.get('retoHist', {}); let d = hoy0(), c = 0;
  if (!jug[ymd(d)]) d = addD(d, -1);
  while (jug[ymd(d)] !== undefined) { c++; d = addD(d, -1); }
  return c;
}
function pintarChipReto() {
  const r = retoInfo(), s = store.get('retoHist', {})[r.fecha], chip = $('#chipReto');
  chip.querySelector('.v').textContent = `#${r.n} · ${JUEGOS[r.tipo].t}`;
  chip.querySelector('.s').textContent = s !== undefined ? `Hecho: ${s} ${JUEGOS[r.tipo].u}` : 'Pendiente · 1 intento';
}
const lanzar = (id, rng, reto) => ({ calculo: jCalculo, orden: jOrden, colores: jColores })[id](rng, reto);
function introJuego(id) {
  limpiar(); limpiar = () => {};
  if (id === 'reto') {
    const r = retoInfo(), g = JUEGOS[r.tipo], hist = store.get('retoHist', {});
    if (hist[r.fecha] !== undefined) return pantallaFin(r.tipo, hist[r.fecha], '', true);
    J.innerHTML = `<div class="j-intro"><div class="tag">Reto #${r.n} · ${g.t}</div><h3>El mismo reto para todos</h3><p>${g.d} Tienes un solo intento hoy.</p>
      <button class="btn pri" id="jIr">Empezar</button><div class="rec">${racha() ? `Racha: ${plural(racha(), 'día')}` : 'Juega cada día para sumar racha'}</div></div>`;
    $('#jIr').onclick = () => lanzar(r.tipo, mulberry32(r.seed), true);
    return;
  }
  const g = JUEGOS[id], rec = store.get('rec:' + id, 0);
  J.innerHTML = `<div class="j-intro"><div class="tag">Práctica libre</div><h3>${g.t}</h3><p>${g.d}</p><button class="btn pri" id="jIr">Empezar</button>
    <div class="rec">${rec ? `Récord: ${rec} ${g.u}` : 'Aún sin récord'}</div></div>`;
  $('#jIr').onclick = () => lanzar(id, Math.random, false);
}
function pantallaFin(id, score, extra, reto) {
  limpiar(); limpiar = () => {};
  const g = JUEGOS[id];
  if (reto) {
    const r = retoInfo(), hist = store.get('retoHist', {});
    if (hist[r.fecha] === undefined) { hist[r.fecha] = score; store.set('retoHist', hist); }
    const s = hist[r.fecha], txt = `Reto diario #${r.n} · ${g.t}: ${s} ${g.u}${racha() > 1 ? ` · racha de ${racha()} días` : ''}\n${location.origin}/`;
    const man = addD(hoy0(), 1);
    J.innerHTML = `<div class="fin"><div class="tag" style="font-family:var(--mono);font-size:11px;letter-spacing:.12em;color:var(--accent);margin-bottom:10px">RETO #${r.n} · ${g.t.toUpperCase()}</div>
      <div class="score">${s}</div><div class="k">${g.u}${extra} · racha: ${plural(racha(), 'día')}<br>Nuevo reto el ${fCorta(man)} a las 12:00 a. m.</div>
      <div class="acc"><button class="btn pri" id="jComp">Compartir resultado</button><button class="btn" id="jLibre">Práctica libre</button></div></div>`;
    $('#jComp').onclick = async () => { if (navigator.share) { try { await navigator.share({ text: txt }); return; } catch {} } copiar(txt); };
    $('#jLibre').onclick = () => $(`#juegoTabs [data-j="${id}"]`).click();
    pintarChipReto();
    return;
  }
  const rec = store.get('rec:' + id, 0), nuevo = score > rec; if (nuevo) store.set('rec:' + id, score);
  J.innerHTML = `<div class="fin"><div class="score">${score}</div><div class="k">${g.u}${extra} · ${nuevo ? '<span style="color:var(--accent)">¡nuevo récord!</span>' : 'récord: ' + rec}</div>
    <div class="acc"><button class="btn pri" id="jOtra">Otra vez</button></div></div>`;
  $('#jOtra').onclick = () => lanzar(id, Math.random, false); $('#jOtra').focus();
}
function temporizador(seg, onTick, onFin) {
  const fin = Date.now() + seg * 1000;
  const iv = setInterval(() => { const r = Math.max(0, fin - Date.now()); onTick(r / (seg * 1000), Math.ceil(r / 1000)); if (r <= 0) { clearInterval(iv); onFin(); } }, 100);
  return () => clearInterval(iv);
}
function jCalculo(rng, reto) {
  let score = 0, errores = 0, op;
  const gen = () => {
    const lv = score, ops = lv < 5 ? ['+', '-'] : lv < 12 ? ['+', '-', '×'] : ['+', '-', '×', '÷'], o = ops[rnd(0, ops.length - 1, rng)], mx = 9 + lv * 4;
    let a, b, r;
    if (o === '+') { a = rnd(2, mx, rng); b = rnd(2, mx, rng); r = a + b; }
    if (o === '-') { a = rnd(3, mx, rng); b = rnd(1, a - 1, rng); r = a - b; }
    if (o === '×') { a = rnd(2, Math.min(12, 4 + Math.floor(lv / 3)), rng); b = rnd(2, 12, rng); r = a * b; }
    if (o === '÷') { b = rnd(2, 12, rng); r = rnd(2, 12, rng); a = b * r; }
    return { q: `${a} ${o} ${b}`, r };
  };
  J.innerHTML = `<div class="j-barra"><i id="jB" style="width:100%"></i></div><div class="j-hud"><span id="jS">0 aciertos</span><span id="jT">60 s</span></div>
    <div class="j-op" id="jOp"></div><input class="j-in" id="jIn" inputmode="numeric" autocomplete="off" aria-label="Respuesta">`;
  const inp = $('#jIn'), q = $('#jOp');
  const nueva = () => { op = gen(); q.textContent = op.q; inp.value = ''; };
  nueva(); inp.focus();
  inp.addEventListener('input', () => {
    inp.value = inp.value.replace(/[^\d]/g, '');
    if (inp.value === String(op.r)) { score++; $('#jS').textContent = `${score} aciertos`; q.classList.remove('flash-ok'); void q.offsetWidth; q.classList.add('flash-ok'); nueva(); }
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value && inp.value !== String(op.r)) { errores++; inp.classList.remove('sacude'); void inp.offsetWidth; inp.classList.add('sacude'); inp.value = ''; } });
  limpiar = temporizador(60, (f, s) => { $('#jB').style.width = f * 100 + '%'; $('#jT').textContent = s + ' s'; },
    () => pantallaFin('calculo', score, errores ? ` · ${plural(errores, 'error', 'errores')}` : '', reto));
}
function jOrden(rng, reto) {
  let n = 4, vidas = 3, mejor = 0;
  const ronda = () => {
    J.innerHTML = `<div class="j-hud"><span>${n} números</span><span>${'●'.repeat(vidas)}${'○'.repeat(3 - vidas)}</span></div><div class="chimp" id="jG"></div>`;
    const g = $('#jG'), celdas = shuffle([...Array(40).keys()], rng).slice(0, n);
    let sig = 1, bloq = false;
    g.innerHTML = [...Array(40).keys()].map(i => { const k = celdas.indexOf(i); return k >= 0 ? `<button class="c" data-n="${k + 1}">${k + 1}</button>` : '<div class="c"></div>'; }).join('');
    g.onclick = e => {
      const b = e.target.closest('button.c'); if (!b || bloq || b.classList.contains('hecho')) return;
      if (+b.dataset.n === sig) {
        if (sig === 1) g.classList.add('oculto');
        b.classList.add('hecho'); sig++;
        if (sig > n) { mejor = n; n++; bloq = true; setTimeout(ronda, 350); }
      } else {
        bloq = true; vidas--; b.classList.add('mal'); g.querySelector(`[data-n="${sig}"]`)?.classList.add('era'); g.classList.remove('oculto');
        setTimeout(() => vidas > 0 ? ronda() : pantallaFin('orden', mejor, '', reto), 1100);
      }
    };
  };
  ronda();
}
function jColores(rng, reto) {
  const claro = document.documentElement.dataset.theme === 'light';
  const C = [{ n: 'ROJO', c: claro ? '#c8402f' : '#e8604e' }, { n: 'AZUL', c: claro ? '#2f62c8' : '#5b8def' }, { n: 'VERDE', c: claro ? '#2f8a45' : '#5bb974' }, { n: 'AMARILLO', c: claro ? '#b8860b' : '#e9c046' }];
  let score = 0, fallos = 0, actual;
  J.innerHTML = `<div class="j-barra"><i id="jB" style="width:100%"></i></div><div class="j-hud"><span id="jS">0 puntos</span><span id="jT">30 s</span></div>
    <div class="stroop-w" id="jW"></div><div class="stroop-b" id="jBt">${C.map((x, i) => `<button data-i="${i}"><kbd>${i + 1}</kbd>${x.n}</button>`).join('')}</div>`;
  const w = $('#jW');
  const nueva = () => { const p = rnd(0, 3, rng); let t = rnd(0, 3, rng); if (rng() < .75) while (t === p) t = rnd(0, 3, rng); actual = t; w.textContent = C[p].n; w.style.color = C[t].c; };
  const resp = i => { if (i === actual) score++; else { fallos++; score = Math.max(0, score - 1); w.classList.remove('sacude'); void w.offsetWidth; w.classList.add('sacude'); } $('#jS').textContent = `${score} puntos`; nueva(); };
  $('#jBt').onclick = e => { const b = e.target.closest('button'); if (b) resp(+b.dataset.i); };
  const tecla = e => { if (['1', '2', '3', '4'].includes(e.key) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); resp(+e.key - 1); } };
  document.addEventListener('keydown', tecla); nueva();
  const parar = temporizador(30, (f, s) => { $('#jB').style.width = f * 100 + '%'; $('#jT').textContent = s + ' s'; },
    () => pantallaFin('colores', score, fallos ? ` · ${plural(fallos, 'fallo')}` : '', reto));
  limpiar = () => { parar(); document.removeEventListener('keydown', tecla); };
}
$('#juegoTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; juegoActual = b.dataset.j; $$('#juegoTabs button').forEach(x => x.classList.toggle('on', x === b)); introJuego(juegoActual); };

/* =========================================================
   NOTICIAS
   ========================================================= */
const notiCache = {};
let notiSec = store.get('notiSec', 'Colombia'); if (!SECCIONES[notiSec]) notiSec = 'Colombia';
const primeraImg = html => { const m = /<img[^>]+src=["']([^"']+)["']/i.exec(html || ''); return m ? m[1] : ''; };
async function feed(clave) {
  if (location.protocol.startsWith('http')) {
    try { const j = await getJSON('noticias.php?f=' + encodeURIComponent(clave), 8000); if (j.items) return j.items.map(x => ({ ...x, date: x.date ? new Date(x.date) : null, src: FEEDS[clave].n })); } catch {}
  }
  const j = await getJSON('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(FEEDS[clave].u), 9000);
  if (j.status !== 'ok') throw new Error('feed');
  return j.items.map(x => ({ title: x.title, link: x.link, image: x.thumbnail || (x.enclosure && x.enclosure.link && !/audio|video/.test(x.enclosure.type || '') ? x.enclosure.link : '') || primeraImg(x.description) || primeraImg(x.content),
    date: x.pubDate ? new Date(x.pubDate.replace(' ', 'T') + 'Z') : null, src: FEEDS[clave].n }));
}
async function cargarNoticias(sec) {
  notiSec = sec; store.set('notiSec', sec);
  $$('#notiTabs button').forEach(b => b.classList.toggle('on', b.dataset.s === sec));
  const cont = $('#notis'), c = notiCache[sec];
  if (!c || Date.now() - c.t > 15 * 60e3) {
    cont.innerHTML = `<div class="n-dest"><div class="img skel" style="margin:0;height:auto"></div><div><span class="skel" style="height:20px"></span><span class="skel" style="height:20px;width:70%"></span></div></div>`;
    const res = await Promise.allSettled(SECCIONES[sec].map(feed));
    const v = new Set();
    const items = res.flatMap(r => r.status === 'fulfilled' ? r.value : []).filter(x => x.title && !v.has(x.title) && v.add(x.title)).sort((a, b) => (b.date || 0) - (a.date || 0));
    notiCache[sec] = { t: Date.now(), items };
  }
  if (notiSec !== sec) return;
  const items = notiCache[sec].items;
  if (!items.length) { cont.innerHTML = '<p class="err">No hay noticias disponibles en este momento.</p>'; return; }
  const di = items.findIndex(x => x.image && /^https?:/.test(x.image)), dest = di >= 0 && di < 4 ? items[di] : null;
  const resto = items.filter(x => x !== dest).slice(0, 8);
  const meta = x => `${esc(x.src)}${x.date && !isNaN(x.date) ? ' · ' + hace(x.date) : ''}`;
  cont.innerHTML = (dest ? `<a class="n-dest" href="${esc(dest.link)}" target="_blank" rel="noopener"><div class="img" style="background-image:url('${esc(dest.image).replace(/'/g, '%27')}')"></div>
      <div><h3>${esc(dest.title)}</h3><div class="mt">${meta(dest)}</div></div></a>` : '') +
    `<div class="notis">${resto.map(x => `<a class="noti" href="${esc(x.link)}" target="_blank" rel="noopener"><div class="tt">${esc(x.title)}</div><div class="mt">${meta(x)}</div></a>`).join('')}</div>`;
}
$('#notiTabs').innerHTML = Object.keys(SECCIONES).map(s => `<button data-s="${esc(s)}">${esc(s)}</button>`).join('');
$('#notiTabs').onclick = e => { const b = e.target.closest('button'); if (b) cargarNoticias(b.dataset.s); };

/* =========================================================
   DATO CURIOSO
   ========================================================= */
let datoTipo = 'dato', datoIdx = 0;
function pintarDato(reset) {
  if (reset || !datoIdx) datoIdx = (diaN(hoy0()) * 7) % DATOS.length;
  $('#datoCuerpo').innerHTML = `<p class="dato">${esc(DATOS[datoIdx])}</p><div class="dato-n">${pad(datoIdx + 1)} / ${DATOS.length}</div>`;
  $('#datoOtro').textContent = 'Otro dato';
}
async function pintarWiki() {
  $('#datoOtro').textContent = 'Otro artículo';
  $('#datoCuerpo').innerHTML = '<span class="skel" style="width:60%;height:20px"></span><span class="skel"></span><span class="skel" style="width:85%"></span>';
  for (let i = 0; i < 4; i++) {
    try {
      const j = await getJSON('https://es.wikipedia.org/api/rest_v1/page/random/summary');
      if (!j.extract || j.extract.length < 140 || j.type === 'disambiguation') continue;
      const txt = j.extract.length > 360 ? j.extract.slice(0, 360).replace(/\s+\S*$/, '') + '…' : j.extract;
      $('#datoCuerpo').innerHTML = `<a class="wiki" href="${esc(j.content_urls?.desktop?.page || '#')}" target="_blank" rel="noopener"><div><h3>${esc(j.title)}</h3><p>${esc(txt)}</p></div>${j.thumbnail ? `<img src="${esc(j.thumbnail.source)}" alt="" loading="lazy">` : ''}</a>`;
      return;
    } catch { break; }
  }
  $('#datoCuerpo').innerHTML = '<p class="err">Wikipedia no respondió. Intenta de nuevo.</p>';
}
$('#datoTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; datoTipo = b.dataset.t; $$('#datoTabs button').forEach(x => x.classList.toggle('on', x === b)); datoTipo === 'dato' ? pintarDato() : pintarWiki(); };
$('#datoOtro').onclick = () => { if (datoTipo === 'dato') { datoIdx = (datoIdx + 1) % DATOS.length; pintarDato(); } else pintarWiki(); };

/* =========================================================
   ARRANQUE
   ========================================================= */
tic(); setInterval(tic, 1000);
pintarDato(true); introJuego('reto'); pintarChipReto();
calcControles(); abrirHerr('habiles');
cargarClima(); cargarTRM(); cargarFX(); cargarDestacado(); cargarNoticias(notiSec);
setInterval(cargarTRM, 60 * 60e3);
setInterval(cargarClima, 30 * 60e3);
setInterval(cargarFX, 3 * 3600e3);
