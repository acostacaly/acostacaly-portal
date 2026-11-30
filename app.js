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
// [nombre, zona horaria, país]
const CIUDADES = [
  ['Bogotá','America/Bogota','Colombia'],['Medellín','America/Bogota','Colombia'],['Cali','America/Bogota','Colombia'],['Barranquilla','America/Bogota','Colombia'],['Cartagena','America/Bogota','Colombia'],
  ['Ciudad de México','America/Mexico_City','México'],['Guadalajara','America/Mexico_City','México'],['Monterrey','America/Monterrey','México'],['Cancún','America/Cancun','México'],['Tijuana','America/Tijuana','México'],
  ['Ciudad de Guatemala','America/Guatemala','Guatemala'],['San Salvador','America/El_Salvador','El Salvador'],['Tegucigalpa','America/Tegucigalpa','Honduras'],['Managua','America/Managua','Nicaragua'],['San José','America/Costa_Rica','Costa Rica'],['Panamá','America/Panama','Panamá'],
  ['La Habana','America/Havana','Cuba'],['Santo Domingo','America/Santo_Domingo','República Dominicana'],['San Juan','America/Puerto_Rico','Puerto Rico'],['Kingston','America/Jamaica','Jamaica'],
  ['Caracas','America/Caracas','Venezuela'],['Quito','America/Guayaquil','Ecuador'],['Guayaquil','America/Guayaquil','Ecuador'],['Galápagos','Pacific/Galapagos','Ecuador'],['Lima','America/Lima','Perú'],['La Paz','America/La_Paz','Bolivia'],
  ['Santiago','America/Santiago','Chile'],['Isla de Pascua','Pacific/Easter','Chile'],['Buenos Aires','America/Argentina/Buenos_Aires','Argentina'],['Córdoba','America/Argentina/Cordoba','Argentina'],['Montevideo','America/Montevideo','Uruguay'],['Asunción','America/Asuncion','Paraguay'],
  ['São Paulo','America/Sao_Paulo','Brasil'],['Río de Janeiro','America/Sao_Paulo','Brasil'],['Brasilia','America/Sao_Paulo','Brasil'],['Manaos','America/Manaus','Brasil'],
  ['Nueva York','America/New_York','Estados Unidos'],['Miami','America/New_York','Estados Unidos'],['Washington','America/New_York','Estados Unidos'],['Boston','America/New_York','Estados Unidos'],['Orlando','America/New_York','Estados Unidos'],['Atlanta','America/New_York','Estados Unidos'],
  ['Chicago','America/Chicago','Estados Unidos'],['Houston','America/Chicago','Estados Unidos'],['Dallas','America/Chicago','Estados Unidos'],['Denver','America/Denver','Estados Unidos'],['Phoenix','America/Phoenix','Estados Unidos'],
  ['Los Ángeles','America/Los_Angeles','Estados Unidos'],['San Francisco','America/Los_Angeles','Estados Unidos'],['Las Vegas','America/Los_Angeles','Estados Unidos'],['Seattle','America/Los_Angeles','Estados Unidos'],['Anchorage','America/Anchorage','Estados Unidos'],['Honolulu','Pacific/Honolulu','Estados Unidos'],
  ['Toronto','America/Toronto','Canadá'],['Montreal','America/Toronto','Canadá'],['Vancouver','America/Vancouver','Canadá'],['Calgary','America/Edmonton','Canadá'],
  ['Madrid','Europe/Madrid','España'],['Barcelona','Europe/Madrid','España'],['Canarias','Atlantic/Canary','España'],['Lisboa','Europe/Lisbon','Portugal'],['Londres','Europe/London','Reino Unido'],['Dublín','Europe/Dublin','Irlanda'],
  ['París','Europe/Paris','Francia'],['Bruselas','Europe/Brussels','Bélgica'],['Ámsterdam','Europe/Amsterdam','Países Bajos'],['Berlín','Europe/Berlin','Alemania'],['Múnich','Europe/Berlin','Alemania'],['Zúrich','Europe/Zurich','Suiza'],
  ['Roma','Europe/Rome','Italia'],['Milán','Europe/Rome','Italia'],['Viena','Europe/Vienna','Austria'],['Praga','Europe/Prague','Chequia'],['Varsovia','Europe/Warsaw','Polonia'],['Estocolmo','Europe/Stockholm','Suecia'],
  ['Oslo','Europe/Oslo','Noruega'],['Copenhague','Europe/Copenhagen','Dinamarca'],['Helsinki','Europe/Helsinki','Finlandia'],['Atenas','Europe/Athens','Grecia'],['Kiev','Europe/Kyiv','Ucrania'],['Moscú','Europe/Moscow','Rusia'],['Estambul','Europe/Istanbul','Turquía'],
  ['El Cairo','Africa/Cairo','Egipto'],['Casablanca','Africa/Casablanca','Marruecos'],['Lagos','Africa/Lagos','Nigeria'],['Nairobi','Africa/Nairobi','Kenia'],['Johannesburgo','Africa/Johannesburg','Sudáfrica'],['Ciudad del Cabo','Africa/Johannesburg','Sudáfrica'],
  ['Jerusalén','Asia/Jerusalem','Israel'],['Riad','Asia/Riyadh','Arabia Saudita'],['Dubái','Asia/Dubai','Emiratos Árabes'],['Doha','Asia/Qatar','Catar'],['Teherán','Asia/Tehran','Irán'],
  ['Nueva Delhi','Asia/Kolkata','India'],['Bombay','Asia/Kolkata','India'],['Katmandú','Asia/Kathmandu','Nepal'],['Daca','Asia/Dhaka','Bangladés'],['Bangkok','Asia/Bangkok','Tailandia'],['Hanói','Asia/Bangkok','Vietnam'],
  ['Yakarta','Asia/Jakarta','Indonesia'],['Bali','Asia/Makassar','Indonesia'],['Singapur','Asia/Singapore','Singapur'],['Kuala Lumpur','Asia/Kuala_Lumpur','Malasia'],['Manila','Asia/Manila','Filipinas'],
  ['Hong Kong','Asia/Hong_Kong','China'],['Shanghái','Asia/Shanghai','China'],['Pekín','Asia/Shanghai','China'],['Taipéi','Asia/Taipei','Taiwán'],['Seúl','Asia/Seoul','Corea del Sur'],['Tokio','Asia/Tokyo','Japón'],
  ['Sídney','Australia/Sydney','Australia'],['Melbourne','Australia/Melbourne','Australia'],['Brisbane','Australia/Brisbane','Australia'],['Perth','Australia/Perth','Australia'],['Auckland','Pacific/Auckland','Nueva Zelanda'],
  ['Hora universal (UTC)','UTC',''],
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
    [L(8, 15), 'Asunción de la Virgen'], [L(10, 12), 'Día de la Raza'], [L(11, 1), 'Todos los Santos'],
    [L(11, 11), 'Independencia de Cartagena'], [F(12, 8), 'Inmaculada Concepción'], [F(12, 25), 'Navidad'],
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

/* =========================================================
   MÁS: HERRAMIENTAS, MONEDAS, AJUSTES
   ========================================================= */
const H = {};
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

// --- Hora mundial (personalizable) ---
const tzLocal = Intl.DateTimeFormat().resolvedOptions().timeZone;
const sinTilde = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const nomCiudad = tz => { const c = CIUDADES.find(c => c[1] === tz); return c ? c[0] : tz.split('/').pop().replace(/_/g, ' '); };
let relojes = (() => {
  const r = store.get('relojes2', null); if (Array.isArray(r)) return r;
  const v = store.get('relojes', ['America/New_York', 'Europe/Madrid', 'America/Mexico_City', 'America/Argentina/Buenos_Aires', 'Europe/London', 'Asia/Tokyo']);
  return v.map(tz => ({ tz, n: nomCiudad(tz) }));
})();
const rjCfg = { h24: store.get('rj24', false), hoy: store.get('rjHoy', true) };
let rjDesp = 0, rjEdit = false;
const guardarRelojes = () => { store.set('relojes2', relojes); relojesTick(); };
function offMin(tz, d = new Date()) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d);
  const g = t => +p.find(x => x.type === t).value;
  return Math.round((Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - Math.floor(d.getTime() / 60000) * 60000) / 60000);
}
const horaEn = (tz, d) => d.toLocaleTimeString('es-CO', { timeZone: tz, hour: 'numeric', minute: '2-digit', hourCycle: rjCfg.h24 ? 'h23' : 'h12' });
const horaDec = (tz, d) => { const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', hour: 'numeric', minute: 'numeric' }).formatToParts(d); return +p.find(x => x.type === 'hour').value % 24 + +p.find(x => x.type === 'minute').value / 60; };
const estadoH = h => h >= 8 && h < 18 ? ['s-lab', 'horario laboral'] : h >= 6 && h < 22 ? ['s-dia', 'de día'] : ['s-noche', 'de noche'];
const difTxt = (tz, d) => { const m = offMin(tz, d) - offMin(tzLocal, d), a = Math.abs(m); return m === 0 ? 'misma hora' : (m > 0 ? '+' : '−') + Math.floor(a / 60) + ' h' + (a % 60 ? ' ' + (a % 60) + ' min' : ''); };
const diaRel = (tz, d) => {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(d), base = new Intl.DateTimeFormat('en-CA', { timeZone: tzLocal }).format(rjDesp ? d : new Date());
  const wd = d.toLocaleDateString('es-CO', { timeZone: tz, weekday: 'short' }).replace('.', '');
  return f > base ? `${wd} · mañana` : f < base ? `${wd} · ayer` : wd;
};
function momentoPlan() {
  const now = new Date(); if (!rjDesp) return now;
  const b = new Date(now); b.setSeconds(0, 0); b.setMinutes(b.getMinutes() < 30 ? 0 : 30);
  return new Date(b.getTime() + rjDesp * 60000);
}
H.mundo = () => {
  $('#herr').innerHTML = `
    <div class="rj-top"><div class="seg" id="rjFmt"><button data-f="12" class="${rjCfg.h24 ? '' : 'on'}">12 h</button><button data-f="24" class="${rjCfg.h24 ? 'on' : ''}">24 h</button></div>
      <button class="btn${rjEdit ? ' pri' : ''}" id="rjEd">${rjEdit ? 'Listo' : 'Editar'}</button></div>
    <div class="relojes${rjEdit ? ' editando' : ''}" id="rjs"></div>
    <div class="res rj-plan"><div class="rj-plan-t"><span>Planear una hora</span><b id="rjPlanT">Ahora</b></div>
      <input type="range" id="rjPlan" min="-720" max="720" step="30" value="${rjDesp}">
      <div class="leyenda-c">Mueve la barra para ver qué hora será en cada ciudad. <span class="rj-ley s-lab">horario laboral</span> <span class="rj-ley s-dia">de día</span> <span class="rj-ley s-noche">de noche</span></div>
      <button class="link-b" id="rjAhora"${rjDesp ? '' : ' hidden'}>Volver a la hora actual</button></div>
    <div class="sec-t">Añadir ciudad</div>
    <input class="campo" id="rjBus" placeholder="Busca una ciudad o un país" autocomplete="off" style="width:100%">
    <div class="rj-res" id="rjRes"></div>
    <label class="chk"><input type="checkbox" id="rjHoy" ${rjCfg.hoy ? 'checked' : ''}> Mostrar mis relojes en la sección Hoy</label>`;
  $('#rjFmt').onclick = e => { const b = e.target.closest('button'); if (!b) return; rjCfg.h24 = b.dataset.f === '24'; store.set('rj24', rjCfg.h24); $$('#rjFmt button').forEach(x => x.classList.toggle('on', x === b)); relojesTick(); };
  $('#rjEd').onclick = () => { rjEdit = !rjEdit; H.mundo(); };
  $('#rjPlan').oninput = e => { rjDesp = +e.target.value; $('#rjAhora').hidden = !rjDesp; relojesTick(); };
  $('#rjAhora').onclick = () => { rjDesp = 0; $('#rjPlan').value = 0; $('#rjAhora').hidden = true; relojesTick(); };
  $('#rjHoy').onchange = e => { rjCfg.hoy = e.target.checked; store.set('rjHoy', rjCfg.hoy); relojesTick(); };
  $('#rjBus').oninput = buscarRel;
  $('#rjRes').onclick = e => {
    const b = e.target.closest('button[data-tz]'); if (!b) return;
    if (relojes.some(r => r.tz === b.dataset.tz && r.n === b.dataset.n)) { toast('Ya está en tu lista'); return; }
    relojes.push({ tz: b.dataset.tz, n: b.dataset.n }); guardarRelojes(); toast(`${b.dataset.n} añadida`);
    $('#rjBus').value = ''; buscarRel();
  };
  $('#rjs').onclick = e => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const i = +b.dataset.i, a = b.dataset.a;
    if (a === 'x') relojes.splice(i, 1);
    else if (a === 'up' && i > 0) [relojes[i - 1], relojes[i]] = [relojes[i], relojes[i - 1]];
    else if (a === 'dn' && i < relojes.length - 1) [relojes[i + 1], relojes[i]] = [relojes[i], relojes[i + 1]];
    else if (a === 'ren') {
      const c = b.closest('.rj').querySelector('.c');
      c.innerHTML = `<input class="rj-ren" value="${esc(relojes[i].n)}" maxlength="28">`;
      const inp = c.querySelector('input'); inp.focus(); inp.select();
      const fin = () => { const v = inp.value.trim(); if (v) relojes[i].n = v; inp.remove(); guardarRelojes(); };
      inp.onkeydown = ev => { if (ev.key === 'Enter') inp.blur(); if (ev.key === 'Escape') { inp.value = relojes[i].n; inp.blur(); } };
      inp.onblur = fin; return;
    }
    guardarRelojes();
  };
  buscarRel(); relojesTick();
};
let zonasIANA = null;
function buscarRel() {
  const q = sinTilde($('#rjBus') ? $('#rjBus').value.trim() : ''), out = $('#rjRes'); if (!out) return;
  if (!q) { out.innerHTML = `<div class="leyenda-c">Sugeridas: ${CIUDADES.filter(c => !relojes.some(r => r.tz === c[1])).slice(0, 8).map(c => `<button class="rj-sug" data-tz="${c[1]}" data-n="${esc(c[0])}">${esc(c[0])}</button>`).join('')}</div>`; return; }
  const now = new Date();
  let res = CIUDADES.filter(c => sinTilde(c[0]).includes(q) || sinTilde(c[2]).includes(q) || sinTilde(c[1].replace(/_/g, ' ')).includes(q)).map(c => ({ n: c[0], tz: c[1], p: c[2] }));
  if (res.length < 12) {
    if (!zonasIANA) { try { zonasIANA = Intl.supportedValuesOf('timeZone'); } catch { zonasIANA = []; } }
    zonasIANA.filter(z => sinTilde(z.replace(/_/g, ' ')).includes(q) && !res.some(r => r.tz === z)).slice(0, 12 - res.length)
      .forEach(z => res.push({ n: z.split('/').pop().replace(/_/g, ' '), tz: z, p: z.split('/')[0] }));
  }
  out.innerHTML = res.length ? res.slice(0, 14).map(r => `<button class="rj-op" data-tz="${r.tz}" data-n="${esc(r.n)}"><span><b>${esc(r.n)}</b><small>${esc(r.p)}</small></span><span class="mono">${horaEn(r.tz, now)} <small>${difTxt(r.tz, now)}</small></span></button>`).join('')
    : '<div class="leyenda-c">No encontré esa ciudad. Prueba con la capital del país o en inglés.</div>';
}
function tarjetaRel(r, i, d, local) {
  const [st, stT] = estadoH(horaDec(r.tz, d));
  const ctl = !local && rjEdit ? `<div class="rj-ctl"><button data-a="up" data-i="${i}" aria-label="Subir">↑</button><button data-a="dn" data-i="${i}" aria-label="Bajar">↓</button><button data-a="ren" data-i="${i}" aria-label="Renombrar">✎</button><button data-a="x" data-i="${i}" aria-label="Quitar">×</button></div>` : '';
  return `<div class="rj ${st}${local ? ' local' : ''}" title="${stT}">${ctl}<div class="c">${local ? 'Tu hora · ' : ''}${esc(r.n)}</div><div class="h">${horaEn(r.tz, d)}</div>
    <div class="o"><span class="rpt"></span>${local ? diaRel(r.tz, d) : `${difTxt(r.tz, d)} · ${diaRel(r.tz, d)}`}</div></div>`;
}
function relojesTick() {
  const d = momentoPlan();
  const cont = $('#rjs');
  if (cont && !cont.querySelector('.rj-ren')) {
    cont.innerHTML = tarjetaRel({ tz: tzLocal, n: nomCiudad(tzLocal) }, -1, d, true) + relojes.map((r, i) => tarjetaRel(r, i, d, false)).join('');
    const t = $('#rjPlanT');
    if (t) t.textContent = rjDesp ? `${horaEn(tzLocal, d)} tu hora · ${rjDesp > 0 ? 'en' : 'hace'} ${nf(Math.abs(rjDesp) / 60, rjDesp % 60 ? 1 : 0)} h` : 'Ahora';
  }
  const hr = $('#hRel'); if (!hr) return;
  if (!rjCfg.hoy || !relojes.length) { hr.hidden = true; return; }
  hr.hidden = false;
  const now = new Date();
  hr.innerHTML = `<div class="lbl"><span>Hora en el mundo</span><span><button class="link-b" id="hRelEd" style="margin:0">Personalizar</button></span></div>
    <div class="hrel">${relojes.slice(0, 6).map(r => { const [st] = estadoH(horaDec(r.tz, now)); return `<div class="hr ${st}"><span class="n"><span class="rpt"></span>${esc(r.n)}</span><span class="t">${horaEn(r.tz, now)}</span><span class="o">${difTxt(r.tz, now)}</span></div>`; }).join('')}</div>`;
  $('#hRelEd').onclick = () => abrirHerr('mundo');
}

// --- Crédito (cuota fija) ---
const cre = store.get('cre', { m: '20000000', t: '24', tipo: 'ea', n: '36' });
H.prestamo = () => {
  $('#herr').innerHTML = `
    <div class="fila"><label>Monto<input class="campo mono" id="crM" inputmode="decimal" value="${esc(cre.m)}" style="width:170px"></label>
      <label>Tasa %<input class="campo mono" id="crT" inputmode="decimal" value="${esc(cre.t)}" style="width:90px"></label>
      <label>Tipo de tasa<select class="campo" id="crTipo"><option value="ea"${cre.tipo === 'ea' ? ' selected' : ''}>efectiva anual (E.A.)</option><option value="mv"${cre.tipo === 'mv' ? ' selected' : ''}>mensual vencida (M.V.)</option></select></label>
      <label>Plazo (meses)<input class="campo mono" id="crN" inputmode="numeric" value="${esc(cre.n)}" style="width:90px"></label></div>
    <div class="res" id="crRes"></div><div id="crTab"></div>
    <div class="leyenda-c">Cuota fija (sistema francés). No incluye seguros, cuota de manejo ni otros cargos que cobre la entidad.</div>`;
  $$('#herr input, #herr select').forEach(i => i.addEventListener('input', calcPrestamo));
  calcPrestamo();
};
function calcPrestamo() {
  cre.m = $('#crM').value; cre.t = $('#crT').value; cre.tipo = $('#crTipo').value; cre.n = $('#crN').value; store.set('cre', cre);
  const P = parseMonto(cre.m), t = parseMonto(cre.t) / 100, n = Math.min(600, Math.max(1, parseInt(cre.n) || 0));
  const i = cre.tipo === 'ea' ? Math.pow(1 + t, 1 / 12) - 1 : t, ea = cre.tipo === 'ea' ? t : Math.pow(1 + t, 12) - 1;
  if (!P) { $('#crRes').innerHTML = '<div class="det" style="margin:0">Escribe el monto del crédito.</div>'; $('#crTab').innerHTML = ''; return; }
  const cuota = i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n, total = cuota * n;
  $('#crRes').innerHTML = `<div class="big">$${nf(cuota, 0)}<small>cuota mensual</small></div>
    <div class="det">Pagas en total <b>$${nf(total, 0)}</b>, de los cuales <b>$${nf(total - P, 0)}</b> son intereses (${nf((total / P - 1) * 100, 1)} % sobre el monto).<br>Tasa equivalente: <b>${nf(i * 100, 3)} % M.V.</b> · <b>${nf(ea * 100, 2)} % E.A.</b></div>`;
  let s = P; const anos = [];
  for (let k = 1; k <= n; k++) { const int = s * i, ab = cuota - int; s -= ab; const a = Math.ceil(k / 12); if (!anos[a]) anos[a] = { int: 0, ab: 0 }; anos[a].int += int; anos[a].ab += ab; anos[a].s = Math.max(0, s); }
  $('#crTab').innerHTML = `<table class="tabla"><thead><tr><th>Año</th><th>Intereses</th><th>Abono a capital</th><th>Saldo</th></tr></thead><tbody>${anos.map((a, k) => a ? `<tr><td><b>${k}</b></td><td>$${nf(a.int, 0)}</td><td>$${nf(a.ab, 0)}</td><td>$${nf(a.s, 0)}</td></tr>` : '').join('')}</tbody></table>`;
}

// --- 4 por mil (GMF) ---
const UVT = { 2025: 49799, 2026: 52374 };
const gmf = store.get('gmf', { m: 'cobro', v: '1000000', ex: false, ya: '0' });
H.gmf = () => {
  const y = new Date().getFullYear(), yU = UVT[y] ? y : Math.max(...Object.keys(UVT).map(Number)), tope = 350 * UVT[yU];
  $('#herr').innerHTML = `
    <div class="seg" id="gmSeg"><button data-m="cobro" class="${gmf.m === 'cobro' ? 'on' : ''}">¿Cuánto me cobran?</button><button data-m="max" class="${gmf.m === 'max' ? 'on' : ''}">¿Cuánto puedo sacar?</button></div>
    <div class="fila"><label>${gmf.m === 'cobro' ? 'Valor del retiro o transferencia' : 'Saldo disponible'}<input class="campo mono" id="gmV" inputmode="decimal" value="${esc(gmf.v)}" style="width:180px"></label></div>
    <label class="chk"><input type="checkbox" id="gmEx" ${gmf.ex ? 'checked' : ''}> Sale de mi cuenta marcada como exenta</label>
    <div class="fila" id="gmYaF"${gmf.ex ? '' : ' hidden'}><label>Lo que ya moviste este mes desde esa cuenta<input class="campo mono" id="gmYa" inputmode="decimal" value="${esc(gmf.ya)}" style="width:180px"></label></div>
    <div class="res" id="gmRes"></div>
    <div class="leyenda-c">El GMF es de $4 por cada $1.000 que salen de tu cuenta (0,4 %). Una cuenta marcada como exenta no paga hasta 350 UVT al mes: <b>$${nf(tope, 0)}</b> en ${yU}${yU !== y ? ' (cuando la DIAN fije la UVT de ' + y + ' se actualiza)' : ''}. Entre cuentas del mismo titular en el mismo banco no se cobra.</div>`;
  $('#gmSeg').onclick = e => { const b = e.target.closest('button'); if (b) { gmf.m = b.dataset.m; store.set('gmf', gmf); H.gmf(); } };
  $('#gmEx').onchange = e => { gmf.ex = e.target.checked; $('#gmYaF').hidden = !gmf.ex; calcGmf(tope); };
  $$('#gmV, #gmYa').forEach(i => i.addEventListener('input', () => calcGmf(tope)));
  calcGmf(tope);
};
function calcGmf(tope) {
  gmf.v = $('#gmV').value; gmf.ya = $('#gmYa').value; store.set('gmf', gmf);
  const v = parseMonto(gmf.v), libre = gmf.ex ? Math.max(0, tope - parseMonto(gmf.ya)) : 0, o = $('#gmRes');
  if (!v) { o.innerHTML = '<div class="det" style="margin:0">Escribe un valor.</div>'; return; }
  if (gmf.m === 'cobro') {
    const grav = Math.max(0, v - libre), imp = grav * 0.004;
    o.innerHTML = `<div class="big">$${nf(imp, 0)}<small>de 4 por mil</small></div>
      <div class="det">Salen de tu cuenta <b>$${nf(v + imp, 0)}</b> en total.${gmf.ex ? (grav ? ` De ese movimiento, <b>$${nf(Math.min(v, libre), 0)}</b> quedan exentos y <b>$${nf(grav, 0)}</b> pagan el impuesto.` : ' Todo el movimiento queda dentro de tu exención del mes.') : ''}</div>`;
  } else {
    // saldo = x + 0,004·(x − libre) cuando x supera lo exento
    const x = v <= libre ? v : (v + 0.004 * libre) / 1.004;
    o.innerHTML = `<div class="big">$${nf(Math.floor(x), 0)}<small>puedes sacar</small></div>
      <div class="det">Con un saldo de $${nf(v, 0)}, el 4 por mil sería de <b>$${nf(v - Math.floor(x), 0)}</b>.</div>`;
  }
}

// --- Unidades ---
const UNI = {
  longitud: { n: 'Longitud', u: { mm: ['milímetros', 0.001], cm: ['centímetros', 0.01], m: ['metros', 1], km: ['kilómetros', 1000], in: ['pulgadas', 0.0254], ft: ['pies', 0.3048], yd: ['yardas', 0.9144], mi: ['millas', 1609.344] } },
  peso: { n: 'Peso', u: { g: ['gramos', 0.001], kg: ['kilogramos', 1], t: ['toneladas', 1000], lb: ['libras', 0.45359237], oz: ['onzas', 0.028349523], arr: ['arrobas (12,5 kg)', 12.5] } },
  temp: { n: 'Temperatura', u: { c: ['grados Celsius'], f: ['grados Fahrenheit'], k: ['kelvin'] } },
  volumen: { n: 'Volumen', u: { ml: ['mililitros', 0.001], l: ['litros', 1], m3: ['metros cúbicos', 1000], gal: ['galones (EE. UU.)', 3.785411784], floz: ['onzas líquidas', 0.0295735296], taza: ['tazas (240 ml)', 0.24] } },
  area: { n: 'Área', u: { m2: ['metros cuadrados', 1], km2: ['kilómetros cuadrados', 1e6], ha: ['hectáreas', 1e4], fan: ['fanegadas (6.400 m²)', 6400], ft2: ['pies cuadrados', 0.09290304], acre: ['acres', 4046.8564224] } },
  velocidad: { n: 'Velocidad', u: { kmh: ['km/h', 1 / 3.6], ms: ['m/s', 1], mph: ['millas/h', 0.44704], kn: ['nudos', 0.514444] } },
  datos: { n: 'Datos', u: { kb: ['kilobytes', 1e3], mb: ['megabytes', 1e6], gb: ['gigabytes', 1e9], tb: ['terabytes', 1e12] } },
};
const uni = store.get('uni', { cat: 'longitud', v: '1', de: 'km', a: 'mi' });
const aBase = (cat, k, v) => cat === 'temp' ? (k === 'c' ? v : k === 'f' ? (v - 32) * 5 / 9 : v - 273.15) : v * UNI[cat].u[k][1];
const deBase = (cat, k, v) => cat === 'temp' ? (k === 'c' ? v : k === 'f' ? v * 9 / 5 + 32 : v + 273.15) : v / UNI[cat].u[k][1];
H.unidades = () => {
  const U = UNI[uni.cat].u; if (!U[uni.de]) uni.de = Object.keys(U)[0]; if (!U[uni.a]) uni.a = Object.keys(U)[1];
  const ops = sel => Object.entries(U).map(([k, [n]]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${n}</option>`).join('');
  $('#herr').innerHTML = `<div class="tit-cats" id="unCat" style="margin-top:0">${Object.entries(UNI).map(([k, c]) => `<button data-c="${k}" class="${k === uni.cat ? 'on' : ''}">${c.n}</button>`).join('')}</div>
    <div class="fila"><label>Valor<input class="campo mono" id="unV" inputmode="decimal" value="${esc(uni.v)}" style="width:140px"></label><label style="flex:1;min-width:150px">De<select class="campo" id="unDe">${ops(uni.de)}</select></label>
      <button class="btn" id="unSw" aria-label="Intercambiar" style="height:42px">⇄</button><label style="flex:1;min-width:150px">A<select class="campo" id="unA">${ops(uni.a)}</select></label></div>
    <div class="res" id="unRes"></div><div id="unTab"></div>`;
  $('#unCat').onclick = e => { const b = e.target.closest('button'); if (b) { uni.cat = b.dataset.c; uni.de = ''; uni.a = ''; store.set('uni', uni); H.unidades(); } };
  $('#unSw').onclick = () => { [uni.de, uni.a] = [uni.a, uni.de]; store.set('uni', uni); H.unidades(); };
  $$('#herr input, #herr select').forEach(i => i.addEventListener('input', calcUnidades));
  calcUnidades();
};
function calcUnidades() {
  uni.v = $('#unV').value; uni.de = $('#unDe').value; uni.a = $('#unA').value; store.set('uni', uni);
  const v = parseMonto(uni.v), b = aBase(uni.cat, uni.de, v), U = UNI[uni.cat].u, fmt = x => Math.abs(x) >= 1e9 || (Math.abs(x) < 1e-4 && x) ? x.toExponential(4).replace('.', ',') : nf(x, Math.abs(x) >= 100 ? 2 : Math.abs(x) >= 1 ? 4 : 6).replace(/,?0+$/, '');
  $('#unRes').innerHTML = `<div class="big">${fmt(deBase(uni.cat, uni.a, b))}<small>${U[uni.a][0]}</small></div><div class="det">${fmt(v)} ${U[uni.de][0]}</div>`;
  $('#unTab').innerHTML = `<table class="tabla"><tbody>${Object.entries(U).filter(([k]) => k !== uni.de).map(([k, [n]]) => `<tr><td>${n}</td><td>${fmt(deBase(uni.cat, k, b))}</td></tr>`).join('')}</tbody></table>`;
}

/* =========================================================
   SALUD: CALCULADORAS
   ========================================================= */
const SC = { bajo: '#4cc3ff', ok: '#34e0b4', med: '#ffc857', alto: '#ff8a3d', mal: '#ff4757' };
const perfil = Object.assign({ edad: '', sexo: '', peso: '', talla: '' }, store.get('salud:perfil', {}));
const guardarPerfil = () => store.set('salud:perfil', perfil);
const num = s => { const n = parseMonto(s); return n > 0 ? n : NaN; };
const nota = '<div class="leyenda-c">Orientativo, con rangos de referencia de la OMS, ADA, AHA y KDIGO. Quien interpreta tus resultados es tu médico, con tu historia clínica.</div>';
// barra de colores con marcador: segs = [[límite superior, etiqueta, color], …]
function escala(v, segs, lo, hi, dec = 0) {
  const cl = x => Math.min(hi, Math.max(lo, x)), pc = x => (cl(x) - lo) / (hi - lo) * 100;
  let prev = lo, seg = segs[segs.length - 1];
  for (const s of segs) if (v < s[0]) { seg = s; break; }
  const barras = segs.map(s => { const w = pc(Math.min(s[0], hi)) - pc(prev); prev = Math.min(s[0], hi); return w > 0 ? `<i style="width:${w}%;background:${s[2]}"></i>` : ''; }).join('');
  const marcas = segs.slice(0, -1).filter(s => s[0] > lo && s[0] < hi).map(s => `<span style="left:${pc(s[0])}%">${nf(s[0], dec)}</span>`).join('');
  return { seg, html: `<div class="esc"><div class="esc-b">${barras}</div>${isFinite(v) ? `<b class="esc-m" style="left:${pc(v)}%"></b>` : ''}<div class="esc-l">${marcas}</div></div>` };
}
const pill = (t, c) => `<span class="cat-p" style="--c:${c}">${t}</span>`;
const resBloque = (val, uni, e, det) => `<div class="res"><div class="big" style="color:${e.seg[2]}">${val}<small>${uni}</small></div>${pill(e.seg[1], e.seg[2])}${e.html}${det ? `<div class="det">${det}</div>` : ''}</div>`;
const campoP = (k, et, w = 90, extra = '') => `<label>${et}<input class="campo mono" data-p="${k}" inputmode="decimal" value="${esc(perfil[k])}" style="width:${w}px" ${extra}></label>`;
const campoSexo = () => `<label>Sexo<select class="campo" data-p="sexo"><option value="">Elegir</option><option value="f"${perfil.sexo === 'f' ? ' selected' : ''}>Mujer</option><option value="m"${perfil.sexo === 'm' ? ' selected' : ''}>Hombre</option></select></label>`;
function enlazar(cont, calc) {
  cont.querySelectorAll('input, select').forEach(i => i.addEventListener('input', () => { if (i.dataset.p) { perfil[i.dataset.p] = i.value; guardarPerfil(); } calc(); }));
  calc();
}
// registro de lecturas (presión y glucosa)
function registro(clave, fila, vacio) {
  const r = store.get('salud:reg:' + clave, []);
  return `<div class="sec-t">Mis lecturas</div>${r.length ? `<div class="reg">${r.slice().reverse().map((x, i) => `<div class="rg"><span class="f">${new Date(x.t).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>${fila(x)}<button data-del="${r.length - 1 - i}" aria-label="Borrar">×</button></div>`).join('')}</div>` : `<div class="leyenda-c">${vacio}</div>`}`;
}
function regGuardar(clave, x) { const r = store.get('salud:reg:' + clave, []); r.push(Object.assign({ t: Date.now() }, x)); store.set('salud:reg:' + clave, r.slice(-60)); }
function regBorrar(clave, i) { const r = store.get('salud:reg:' + clave, []); r.splice(i, 1); store.set('salud:reg:' + clave, r); }

const SALUD = {
  imc: { t: 'Índice de masa corporal', d: 'Peso y estatura', ic: '<path d="M12 4a2 2 0 1 0 0 .01M7 9h10l-1.5 5.5H13L14 21h-4l1-6.5H8.5z"/>' },
  presion: { t: 'Presión arterial', d: 'Clasifica y guarda tus lecturas', ic: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M6.5 12h3l1.5-2.5 2 5 1.5-2.5h3"/>' },
  glucosa: { t: 'Glucosa y HbA1c', d: 'Ayunas, posprandial y A1c', ic: '<path d="M12 3.5s-5.5 6.2-5.5 10.2a5.5 5.5 0 0 0 11 0C17.5 9.7 12 3.5 12 3.5z"/>' },
  lipidos: { t: 'Colesterol y triglicéridos', d: 'Perfil lipídico completo', ic: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="2"/><circle cx="12" cy="16" r="3.5"/>' },
  renal: { t: 'Función renal', d: 'Filtración glomerular (TFG)', ic: '<path d="M9 4c-3 0-5 3-5 7s2 9 5 9c2 0 2.5-2 2.5-4V8C11.5 6 11 4 9 4zM15 4c3 0 5 3 5 7s-2 9-5 9c-2 0-2.5-2-2.5-4V8c0-2 .5-4 2.5-4z"/>' },
  corazon: { t: 'Frecuencia cardíaca', d: 'FC máxima y zonas de entreno', ic: '<path d="M3.5 12h4l2-5 3 10 2.5-6 1.5 1h4"/>' },
  energia: { t: 'Gasto de energía', d: 'Metabolismo basal y diario', ic: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>' },
  agua: { t: 'Hidratación', d: 'Agua diaria sugerida', ic: '<path d="M6 4h12l-1.5 15.5a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M6.6 10h10.8"/>' },
  embarazo: { t: 'Embarazo', d: 'Fecha probable de parto', ic: '<circle cx="12" cy="5.5" r="2"/><path d="M10 9h3.5a4 4 0 0 1 1.5 7.7V21h-5v-5l-1-1.5z"/>' },
};
function abrirSalud() {
  abrirHoja('Salud', c => {
    c.innerHTML = `<div class="res perfil-s"><div class="lbl" style="margin-bottom:10px"><span>Tus datos</span><span class="faint" style="font-size:11px">quedan solo en este dispositivo</span></div>
      <div class="fila">${campoP('edad', 'Edad', 70)}${campoSexo()}${campoP('peso', 'Peso (kg)', 90)}${campoP('talla', 'Estatura (cm)', 100)}</div></div>
      <div class="lanz">${Object.entries(SALUD).map(([k, s]) => `<button class="lt" data-s="${k}" style="--c:${SC.ok}"><span class="lt-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${s.ic}</svg></span><b>${s.t}</b><small>${s.d}</small></button>`).join('')}</div>${nota}`;
    c.querySelectorAll('[data-p]').forEach(i => i.addEventListener('input', () => { perfil[i.dataset.p] = i.value; guardarPerfil(); }));
    c.querySelector('.lanz').onclick = e => { const b = e.target.closest('[data-s]'); if (b) abrirCalcSalud(b.dataset.s); };
  });
}
function abrirCalcSalud(id) {
  metrica('salud:' + id);
  abrirHoja(SALUD[id].t, c => { c.innerHTML = '<div class="herr" id="sx"></div>'; CS[id](c.querySelector('#sx')); });
}
const CS = {};
CS.imc = el => {
  el.innerHTML = `<div class="fila">${campoP('peso', 'Peso (kg)')}${campoP('talla', 'Estatura (cm)', 100)}${campoP('edad', 'Edad', 70)}</div><div id="sxR"></div>${nota}`;
  enlazar(el, () => {
    const p = num(perfil.peso), t = num(perfil.talla) / 100, e = num(perfil.edad), o = $('#sxR');
    if (!p || !t) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Escribe tu peso y tu estatura.</div></div>'; return; }
    const imc = p / (t * t);
    if (e < 18) { o.innerHTML = `<div class="res"><div class="big">${nf(imc, 1)}<small>kg/m²</small></div><div class="det">En menores de 18 años el IMC se interpreta con las tablas de percentiles de la OMS según edad y sexo; los rangos de adultos no aplican.</div></div>`; return; }
    const es = escala(imc, [[18.5, 'Bajo peso', SC.bajo], [25, 'Normal', SC.ok], [30, 'Sobrepeso', SC.med], [35, 'Obesidad grado I', SC.alto], [40, 'Obesidad grado II', SC.mal], [Infinity, 'Obesidad grado III', SC.mal]], 15, 42, 1);
    o.innerHTML = resBloque(nf(imc, 1), 'kg/m²', es, `Para ${nf(t * 100, 0)} cm, el rango normal (IMC 18,5 a 24,9) va de <b>${nf(18.5 * t * t, 1)}</b> a <b>${nf(24.9 * t * t, 1)} kg</b>.<br>El IMC no distingue músculo de grasa: en deportistas y en mayores de 65 años puede dar una lectura engañosa.`);
  });
};
CS.presion = el => {
  const pinta = () => {
    el.innerHTML = `<div class="fila"><label>Sistólica (alta)<input class="campo mono" id="psS" inputmode="numeric" placeholder="120" style="width:110px"></label><label>Diastólica (baja)<input class="campo mono" id="psD" inputmode="numeric" placeholder="80" style="width:110px"></label><label>Pulso (opcional)<input class="campo mono" id="psP" inputmode="numeric" placeholder="70" style="width:100px"></label></div>
      <div id="sxR"></div><div class="pie"><button class="btn pri" id="psG" disabled>Guardar lectura</button></div>
      ${registro('presion', x => `<span class="v mono">${x.s}/${x.d}${x.p ? ` <small>${x.p} ppm</small>` : ''}</span>${pill(catPresion(x.s, x.d)[0], catPresion(x.s, x.d)[1])}`, 'Guarda tus lecturas para ver el promedio y cómo evolucionan.')}
      <div id="psProm"></div>
      <div class="leyenda-c">Mide en reposo, sentado y con la espalda apoyada. Toma dos lecturas con un minuto de diferencia.</div>${nota}`;
    const calc = () => {
      const s = num($('#psS').value), d = num($('#psD').value), o = $('#sxR'); $('#psG').disabled = !(s && d);
      if (!s || !d) { o.innerHTML = ''; return; }
      const [cat, col, det] = catPresion(s, d);
      const eS = escala(s, [[90, '', SC.bajo], [120, '', SC.ok], [130, '', SC.med], [140, '', SC.alto], [180, '', SC.mal], [Infinity, '', SC.mal]], 70, 200);
      const eD = escala(d, [[60, '', SC.bajo], [80, '', SC.ok], [90, '', SC.alto], [120, '', SC.mal], [Infinity, '', SC.mal]], 40, 130);
      o.innerHTML = `<div class="res"><div class="big" style="color:${col}">${s}/${d}<small>mmHg</small></div>${pill(cat, col)}
        <div class="esc-t">Sistólica</div>${eS.html}<div class="esc-t">Diastólica</div>${eD.html}
        <div class="det">${det}<br>Presión de pulso: <b>${s - d} mmHg</b> · presión arterial media: <b>${nf((s + 2 * d) / 3, 0)} mmHg</b>.</div></div>`;
    };
    el.querySelectorAll('input').forEach(i => i.addEventListener('input', calc));
    $('#psG').onclick = () => { regGuardar('presion', { s: +num($('#psS').value), d: +num($('#psD').value), p: num($('#psP').value) || 0 }); toast('Lectura guardada'); pinta(); };
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { regBorrar('presion', +b.dataset.del); pinta(); });
    const r = store.get('salud:reg:presion', []);
    if (r.length > 1) { const u = r.slice(-7), mS = u.reduce((a, x) => a + x.s, 0) / u.length, mD = u.reduce((a, x) => a + x.d, 0) / u.length, [c, col] = catPresion(mS, mD);
      $('#psProm').innerHTML = `<div class="res"><div class="det" style="margin:0">Promedio de tus últimas ${u.length} lecturas: <b class="mono">${nf(mS, 0)}/${nf(mD, 0)} mmHg</b> ${pill(c, col)}</div></div>`; }
    calc();
  };
  pinta();
};
function catPresion(s, d) {
  if (s > 180 || d > 120) return ['Crisis hipertensiva', SC.mal, '<b>Repite la medición en 5 minutos.</b> Si sigue igual o tienes dolor de pecho, falta de aire, visión borrosa, debilidad o dificultad para hablar, ve a urgencias de inmediato.'];
  if (s >= 140 || d >= 90) return ['Hipertensión estadio 2', SC.alto, 'Valor alto. Si se repite en varias mediciones, consulta a tu médico pronto.'];
  if (s >= 130 || d >= 80) return ['Hipertensión estadio 1', SC.med, 'Por encima de lo recomendado. Vale la pena controlarla y comentarla en tu próxima consulta.'];
  if (s >= 120) return ['Elevada', SC.med, 'La sistólica está un poco alta; la diastólica está bien.'];
  if (s < 90 || d < 60) return ['Baja', SC.bajo, 'Presión baja. Si te mareas, te desmayas o te sientes débil, coméntalo con tu médico.'];
  return ['Normal', SC.ok, 'Tu presión está en el rango normal.'];
}
let gluModo = 'ayunas', gluUni = store.get('gluUni', 'mg');
const GLU = {
  ayunas: { n: 'En ayunas', segs: [[70, 'Baja (hipoglucemia)', SC.bajo], [100, 'Normal', SC.ok], [126, 'Prediabetes', SC.med], [Infinity, 'Rango de diabetes', SC.mal]], lo: 40, hi: 200 },
  post: { n: '2 h después de comer', segs: [[70, 'Baja (hipoglucemia)', SC.bajo], [140, 'Normal', SC.ok], [200, 'Prediabetes', SC.med], [Infinity, 'Rango de diabetes', SC.mal]], lo: 40, hi: 300 },
  a1c: { n: 'HbA1c', segs: [[5.7, 'Normal', SC.ok], [6.5, 'Prediabetes', SC.med], [Infinity, 'Rango de diabetes', SC.mal]], lo: 4, hi: 10 },
};
CS.glucosa = el => {
  const pinta = () => {
    const a1c = gluModo === 'a1c';
    el.innerHTML = `<div class="seg" id="gluM">${Object.entries(GLU).map(([k, g]) => `<button data-m="${k}" class="${k === gluModo ? 'on' : ''}">${g.n}</button>`).join('')}</div>
      <div class="fila"><label>${a1c ? 'Hemoglobina glicosilada (%)' : 'Glucosa'}<input class="campo mono" id="glV" inputmode="decimal" placeholder="${a1c ? '5,4' : gluUni === 'mg' ? '92' : '5,1'}" style="width:130px"></label>
        ${a1c ? '' : `<div class="seg" id="gluU"><button data-u="mg" class="${gluUni === 'mg' ? 'on' : ''}">mg/dL</button><button data-u="mmol" class="${gluUni === 'mmol' ? 'on' : ''}">mmol/L</button></div>`}</div>
      <div id="sxR"></div><div class="pie"><button class="btn pri" id="glG" disabled>Guardar lectura</button></div>
      ${registro('glucosa', x => `<span class="v mono">${x.m === 'a1c' ? nf(x.v, 1) + ' %' : nf(x.v, 0) + ' mg/dL'} <small>${GLU[x.m].n.toLowerCase()}</small></span>${pill(escala(x.v, GLU[x.m].segs, GLU[x.m].lo, GLU[x.m].hi).seg[1], escala(x.v, GLU[x.m].segs, GLU[x.m].lo, GLU[x.m].hi).seg[2])}`, 'Guarda tus mediciones para ver cómo evolucionan.')}${nota}`;
    let mg = NaN;
    const calc = () => {
      const v = num($('#glV').value), o = $('#sxR'), g = GLU[gluModo]; $('#glG').disabled = !v;
      if (!v) { o.innerHTML = ''; return; }
      mg = a1c ? v : gluUni === 'mmol' ? v * 18.016 : v;
      const e = escala(mg, g.segs, g.lo, g.hi, a1c ? 1 : 0);
      let det = '';
      if (a1c) det = `Equivale a una glucosa promedio de <b>${nf(28.7 * v - 46.7, 0)} mg/dL</b> (${nf((28.7 * v - 46.7) / 18.016, 1)} mmol/L) en los últimos 2 a 3 meses.`;
      else det = gluUni === 'mmol' ? `${nf(v, 1)} mmol/L = <b>${nf(mg, 0)} mg/dL</b>.` : `${nf(v, 0)} mg/dL = <b>${nf(v / 18.016, 1)} mmol/L</b>.`;
      if (e.seg[1].startsWith('Baja')) det += '<br><b>Si tienes síntomas</b> (temblor, sudor, confusión), come o bebe 15 g de azúcar de acción rápida y vuelve a medir en 15 minutos. Si no mejora, busca atención.';
      if (e.seg[1].startsWith('Rango de diabetes')) det += '<br>Un solo resultado no confirma diabetes: el diagnóstico requiere repetir la prueba otro día. Consulta a tu médico.';
      if (e.seg[1] === 'Prediabetes') det += '<br>La prediabetes suele revertirse con cambios de hábitos. Coméntalo en tu próxima consulta.';
      o.innerHTML = resBloque(a1c ? nf(v, 1) : nf(gluUni === 'mmol' ? v : mg, gluUni === 'mmol' ? 1 : 0), a1c ? '%' : gluUni === 'mmol' ? 'mmol/L' : 'mg/dL', e, det);
    };
    $('#gluM').onclick = e => { const b = e.target.closest('button'); if (b) { gluModo = b.dataset.m; pinta(); } };
    if ($('#gluU')) $('#gluU').onclick = e => { const b = e.target.closest('button'); if (b) { gluUni = b.dataset.u; store.set('gluUni', gluUni); pinta(); } };
    $('#glV').oninput = calc;
    $('#glG').onclick = () => { regGuardar('glucosa', { m: gluModo, v: mg }); toast('Lectura guardada'); pinta(); };
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { regBorrar('glucosa', +b.dataset.del); pinta(); });
    calc();
  };
  pinta();
};
let lipUni = store.get('lipUni', 'mg');
CS.lipidos = el => {
  const pinta = () => {
    el.innerHTML = `<div class="seg" id="lpU"><button data-u="mg" class="${lipUni === 'mg' ? 'on' : ''}">mg/dL</button><button data-u="mmol" class="${lipUni === 'mmol' ? 'on' : ''}">mmol/L</button></div>
      <div class="fila"><label>Colesterol total<input class="campo mono" id="lpCT" inputmode="decimal" style="width:110px"></label><label>HDL (bueno)<input class="campo mono" id="lpHDL" inputmode="decimal" style="width:100px"></label>
        <label>LDL (malo)<input class="campo mono" id="lpLDL" inputmode="decimal" placeholder="opcional" style="width:100px"></label><label>Triglicéridos<input class="campo mono" id="lpTG" inputmode="decimal" style="width:100px"></label>${campoSexo()}</div>
      <div id="sxR"></div>${nota}`;
    const calc = () => {
      const k = lipUni === 'mmol' ? 38.67 : 1, kt = lipUni === 'mmol' ? 88.57 : 1;
      const ct = num($('#lpCT').value) * k, hdl = num($('#lpHDL').value) * k, tg = num($('#lpTG').value) * kt; let ldl = num($('#lpLDL').value) * k, calcL = false;
      if (!ldl && ct && hdl && tg && tg < 400) { ldl = ct - hdl - tg / 5; calcL = true; }
      const fm = (v, t) => lipUni === 'mmol' ? nf(v / (t ? 88.57 : 38.67), 2) : nf(v, 0), u = lipUni === 'mmol' ? 'mmol/L' : 'mg/dL';
      const bloques = [];
      if (ct) bloques.push(['Colesterol total', fm(ct), escala(ct, [[200, 'Deseable', SC.ok], [240, 'Límite alto', SC.med], [Infinity, 'Alto', SC.mal]], 120, 320)]);
      if (ldl) bloques.push([`LDL${calcL ? ' (calculado)' : ''}`, fm(ldl), escala(ldl, [[100, 'Óptimo', SC.ok], [130, 'Casi óptimo', SC.ok], [160, 'Límite alto', SC.med], [190, 'Alto', SC.alto], [Infinity, 'Muy alto', SC.mal]], 50, 230)]);
      if (hdl) { const lim = perfil.sexo === 'f' ? 50 : 40; bloques.push(['HDL', fm(hdl), escala(hdl, [[lim, 'Bajo', SC.mal], [60, 'Normal', SC.ok], [Infinity, 'Protector', SC.ok]], 20, 100)]); }
      if (tg) bloques.push(['Triglicéridos', fm(tg, 1), escala(tg, [[150, 'Normal', SC.ok], [200, 'Límite alto', SC.med], [500, 'Alto', SC.alto], [Infinity, 'Muy alto', SC.mal]], 50, 600)]);
      if (ct && hdl) { bloques.push(['No-HDL', fm(ct - hdl), escala(ct - hdl, [[130, 'Óptimo', SC.ok], [160, 'Casi óptimo', SC.ok], [190, 'Límite alto', SC.med], [220, 'Alto', SC.alto], [Infinity, 'Muy alto', SC.mal]], 70, 260)]);
        bloques.push(['Índice CT/HDL', nf(ct / hdl, 1), escala(ct / hdl, [[3.5, 'Ideal', SC.ok], [5, 'Aceptable', SC.med], [Infinity, 'Riesgo alto', SC.mal]], 2, 8, 1)]); }
      $('#sxR').innerHTML = bloques.length ? `<div class="lip">${bloques.map(([n, v, e]) => `<div class="res"><div class="lbl"><span>${n}</span>${pill(e.seg[1], e.seg[2])}</div><div class="big" style="color:${e.seg[2]}">${v}<small>${n.startsWith('Índice') ? '' : u}</small></div>${e.html}</div>`).join('')}</div>
        ${calcL ? '<div class="leyenda-c">LDL estimado con la fórmula de Friedewald (válida si los triglicéridos están por debajo de 400 mg/dL).</div>' : ''}${tg >= 500 ? '<div class="nota-p">Triglicéridos de 500 mg/dL o más aumentan el riesgo de pancreatitis: consulta a tu médico pronto.</div>' : ''}`
        : '<div class="res"><div class="det" style="margin:0">Escribe los valores de tu examen.</div></div>';
    };
    $('#lpU').onclick = e => { const b = e.target.closest('button'); if (b) { lipUni = b.dataset.u; store.set('lipUni', lipUni); pinta(); } };
    enlazar(el, calc);
  };
  pinta();
};
CS.renal = el => {
  el.innerHTML = `<div class="fila"><label>Creatinina en sangre<input class="campo mono" id="rnC" inputmode="decimal" placeholder="0,9" style="width:110px"></label>
    <label>Unidad<select class="campo" id="rnU"><option value="mg">mg/dL</option><option value="umol">µmol/L</option></select></label>${campoP('edad', 'Edad', 70)}${campoSexo()}</div><div id="sxR"></div>
    <div class="leyenda-c">Fórmula CKD-EPI 2021, sin ajuste por raza. No aplica en menores de 18 años, embarazo ni cambios bruscos de la función renal.</div>${nota}`;
  enlazar(el, () => {
    let cr = num($('#rnC').value); const e = num(perfil.edad), f = perfil.sexo === 'f', o = $('#sxR');
    if ($('#rnU').value === 'umol') cr = cr / 88.4;
    if (!cr || !e || !perfil.sexo) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Escribe tu creatinina, tu edad y tu sexo.</div></div>'; return; }
    const k = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302;
    const tfg = 142 * Math.pow(Math.min(cr / k, 1), a) * Math.pow(Math.max(cr / k, 1), -1.2) * Math.pow(0.9938, e) * (f ? 1.012 : 1);
    const es = escala(tfg, [[15, 'G5 · falla renal', SC.mal], [30, 'G4 · disminución severa', SC.mal], [45, 'G3b · disminución moderada a severa', SC.alto], [60, 'G3a · disminución leve a moderada', SC.med], [90, 'G2 · levemente disminuida', SC.ok], [Infinity, 'G1 · normal o alta', SC.ok]], 0, 130);
    const det = tfg >= 60 ? 'Por sí sola, una TFG por encima de 60 no indica enfermedad renal si no hay otros marcadores, como proteína en la orina.' : 'Una TFG por debajo de 60 durante más de 3 meses define enfermedad renal crónica. Coméntalo con tu médico.';
    o.innerHTML = resBloque(nf(tfg, 0), 'mL/min/1,73 m²', es, det);
  });
};
CS.corazon = el => {
  el.innerHTML = `<div class="fila">${campoP('edad', 'Edad', 70)}<label>FC en reposo (opcional)<input class="campo mono" id="hcR" inputmode="numeric" placeholder="65" style="width:110px"></label></div><div id="sxR"></div>
    <div class="leyenda-c">FC máxima estimada con la fórmula de Tanaka (208 − 0,7 × edad); si das tu FC en reposo, las zonas se calculan con el método de Karvonen. Mide el reposo al despertar, antes de levantarte.</div>${nota}`;
  enlazar(el, () => {
    const e = num(perfil.edad), r = num($('#hcR').value), o = $('#sxR');
    if (!e) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Escribe tu edad.</div></div>'; return; }
    const mx = 208 - 0.7 * e, Z = [[50, 60, 'Zona 1 · recuperación', SC.bajo], [60, 70, 'Zona 2 · base aeróbica', SC.ok], [70, 80, 'Zona 3 · aeróbica', SC.med], [80, 90, 'Zona 4 · umbral', SC.alto], [90, 100, 'Zona 5 · máximo esfuerzo', SC.mal]];
    const fc = p => r ? r + (mx - r) * p / 100 : mx * p / 100;
    let rep = '';
    if (r) { const es = escala(r, [[60, 'Baja (normal en deportistas)', SC.bajo], [101, 'Normal', SC.ok], [Infinity, 'Alta', SC.alto]], 35, 130); rep = `<div class="res"><div class="lbl"><span>FC en reposo</span>${pill(es.seg[1], es.seg[2])}</div><div class="big">${nf(r, 0)}<small>ppm</small></div>${es.html}${r > 100 ? '<div class="det">Una FC en reposo por encima de 100 ppm de forma repetida merece consulta.</div>' : ''}</div>`; }
    o.innerHTML = `<div class="res"><div class="big">${nf(mx, 0)}<small>ppm · FC máxima estimada</small></div>
      <div class="zonas">${Z.map(([a, b, n, c]) => `<div class="zn" style="--c:${c}"><span>${n}</span><b class="mono">${nf(fc(a), 0)}–${nf(fc(b), 0)}</b><i style="width:${b}%"></i></div>`).join('')}</div></div>${rep}`;
  });
};
CS.energia = el => {
  const act = store.get('salud:act', '1.375');
  el.innerHTML = `<div class="fila">${campoP('edad', 'Edad', 70)}${campoSexo()}${campoP('peso', 'Peso (kg)')}${campoP('talla', 'Estatura (cm)', 100)}</div>
    <div class="fila"><label style="flex:1">Actividad física<select class="campo" id="enA">${[['1.2', 'Sedentaria (poco o nada de ejercicio)'], ['1.375', 'Ligera (1 a 3 días por semana)'], ['1.55', 'Moderada (3 a 5 días por semana)'], ['1.725', 'Alta (6 a 7 días por semana)'], ['1.9', 'Muy alta (trabajo físico o doble entreno)']].map(([v, n]) => `<option value="${v}"${v === act ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <div id="sxR"></div><div class="leyenda-c">Fórmula de Mifflin-St Jeor. Es una estimación; el gasto real varía según la composición corporal.</div>${nota}`;
  enlazar(el, () => {
    const e = num(perfil.edad), p = num(perfil.peso), t = num(perfil.talla), a = +$('#enA').value, o = $('#sxR'); store.set('salud:act', $('#enA').value);
    if (!e || !p || !t || !perfil.sexo) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Completa edad, sexo, peso y estatura.</div></div>'; return; }
    const tmb = 10 * p + 6.25 * t - 5 * e + (perfil.sexo === 'm' ? 5 : -161);
    o.innerHTML = `<div class="res"><div class="big">${nf(tmb * a, 0)}<small>kcal al día</small></div><div class="det">Es lo que gastas en un día con tu nivel de actividad. Tu metabolismo basal, lo que gasta tu cuerpo en reposo total, es de <b>${nf(tmb, 0)} kcal</b>.</div></div>`;
  });
};
CS.agua = el => {
  const ag = store.get('salud:agua', { ej: '30', cal: false });
  el.innerHTML = `<div class="fila">${campoP('peso', 'Peso (kg)')}<label>Ejercicio al día (min)<input class="campo mono" id="agE" inputmode="numeric" value="${esc(ag.ej)}" style="width:100px"></label>
    <label class="chk" style="padding-bottom:10px"><input type="checkbox" id="agC" ${ag.cal ? 'checked' : ''}> Clima cálido</label></div><div id="sxR"></div>
    <div class="leyenda-c">Referencia general de 35 mL por kilo, más lo que pierdes con el ejercicio y el calor. Si tienes enfermedad renal o cardíaca, sigue la indicación de tu médico.</div>${nota}`;
  enlazar(el, () => {
    const p = num(perfil.peso), ej = Math.max(0, parseMonto($('#agE').value)), cal = $('#agC').checked, o = $('#sxR'); store.set('salud:agua', { ej: $('#agE').value, cal });
    if (!p) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Escribe tu peso.</div></div>'; return; }
    const ml = p * 35 + ej / 60 * 500 + (cal ? 500 : 0);
    o.innerHTML = `<div class="res"><div class="big">${nf(ml / 1000, 1)}<small>litros al día</small></div><div class="vasos">${'<i></i>'.repeat(Math.min(16, Math.round(ml / 250)))}</div>
      <div class="det">Unos <b>${Math.round(ml / 250)} vasos</b> de 250 mL. Cerca del 20 % suele venir de la comida (frutas, sopas, verduras). La sed y una orina de color claro son buenas guías.</div></div>`;
  });
};
CS.embarazo = el => {
  const fum = store.get('salud:fum', '');
  el.innerHTML = `<div class="fila"><label>Primer día de la última menstruación<input type="date" class="campo" id="emF" value="${esc(fum)}"></label></div><div id="sxR"></div>
    <div class="leyenda-c">Regla de Naegele (280 días desde la última menstruación) para ciclos de unos 28 días. La ecografía del primer trimestre da la fecha más precisa.</div>${nota}`;
  enlazar(el, () => {
    const v = $('#emF').value, o = $('#sxR'); store.set('salud:fum', v);
    if (!v) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Elige la fecha.</div></div>'; return; }
    const f = deYmd(v), fpp = addD(f, 280), d = diaN(hoy0()) - diaN(f);
    if (d < 0 || d > 300) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Revisa la fecha: debe estar dentro de los últimos 10 meses.</div></div>'; return; }
    const sem = Math.floor(d / 7), dd = d % 7, tri = sem < 14 ? 'primer' : sem < 28 ? 'segundo' : 'tercer', falta = 280 - d;
    const hitos = [[13 * 7 + 6, 'Termina el primer trimestre'], [18 * 7, 'Ecografía de detalle anatómico (semanas 18 a 22)'], [24 * 7, 'Prueba de glucosa (semanas 24 a 28)'], [37 * 7, 'Embarazo a término (semana 37)'], [280, 'Fecha probable de parto']];
    o.innerHTML = `<div class="res"><div class="big">${cap(fCortaA(fpp))}<small>fecha probable de parto</small></div>
      <div class="det">Vas en la <b>semana ${sem}${dd ? ` y ${plural(dd, 'día')}` : ''}</b>, ${tri} trimestre. ${falta > 0 ? `Faltan <b>${plural(falta, 'día')}</b> (unas ${Math.round(falta / 7)} semanas).` : 'Ya pasó la fecha probable.'}</div>
      <div class="prog" style="margin-top:12px"><i style="width:${Math.min(100, d / 280 * 100)}%"></i></div></div>
      <div class="res">${hitos.map(([k, n]) => `<div class="lf${k < d ? ' pas' : ''}"><span>${n}</span><span class="d">${fCortaA(addD(f, k))}</span></div>`).join('')}</div>`;
  });
};

/* =========================================================
   MÁS: LANZADOR DE HERRAMIENTAS
   ========================================================= */
const HERR_INFO = {
  salud: { t: 'Salud', d: 'IMC, presión, glucosa, colesterol y más', c: '#34e0b4', ic: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9.5v5M9.5 12h5"/>' },
  mundo: { t: 'Hora mundial', d: 'Tus ciudades y un planeador de horarios', c: '#4cc3ff', ic: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5s1.1-5.9 3.6-8.5z"/>' },
  habiles: { t: 'Días hábiles', d: 'Plazos con los festivos de Colombia', c: '#4cc3ff', ic: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5l2 2 4-4"/>' },
  monedas: { t: 'Monedas', d: 'Convierte y compara 38 monedas', c: '#ffc857', ic: '<circle cx="9" cy="9" r="5.5"/><path d="M14.5 9.6a5.5 5.5 0 1 1-5 5"/>' },
  iva: { t: 'IVA y porcentajes', d: 'Base, impuesto y variaciones', c: '#ffc857', ic: '<path d="M6 18L18 6"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>' },
  gmf: { t: '4 por mil', d: 'GMF de retiros y transferencias', c: '#ffc857', ic: '<path d="M4 7h16v10H4z"/><path d="M8 12h.01M16 12h.01"/><circle cx="12" cy="12" r="2.2"/><path d="M14.5 4.5l-5 15"/>' },
  prestamo: { t: 'Crédito', d: 'Cuota mensual e intereses', c: '#ffc857', ic: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10h17M7 14.5h4"/>' },
  unidades: { t: 'Unidades', d: 'Longitud, peso, temperatura y más', c: '#b89cff', ic: '<path d="M4 16l12-12 4 4-12 12z"/><path d="M8 12l1.5 1.5M10.5 9.5L12 11M13 7l1.5 1.5"/>' },
  clave: { t: 'Generador de contraseñas', d: 'Seguras y creadas en tu navegador', c: '#b89cff', ic: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>' },
  qr: { t: 'Código QR', d: 'Para enlaces, WhatsApp o wifi', c: '#b89cff', ic: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>' },
  ajustes: { t: 'Ajustes', d: 'Tema, ciudad del clima e instalar', c: '#a3aec2', ic: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>' },
};
const GRUPOS_MAS = [['Bienestar', ['salud']], ['Tiempo', ['mundo', 'habiles']], ['Dinero', ['monedas', 'iva', 'gmf', 'prestamo']], ['Utilidades', ['unidades', 'clave', 'qr']], ['App', ['ajustes']]];
function abrirMas() {
  abrirHoja('Más', c => {
    c.innerHTML = GRUPOS_MAS.map(([g, ids]) => `<div class="sec-t"${g === 'Bienestar' ? ' style="margin-top:2px"' : ''}>${g}</div><div class="lanz${ids.length === 1 ? ' uno' : ''}">${ids.map(id => { const h = HERR_INFO[id];
      return `<button class="lt" data-h="${id}" style="--c:${h.c}"><span class="lt-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${h.ic}</svg></span><b>${h.t}</b><small>${h.d}</small></button>`; }).join('')}</div>`).join('');
    c.onclick = e => { const b = e.target.closest('[data-h]'); if (b) abrirHerr(b.dataset.h); };
  });
}
function abrirHerr(id) {
  metrica('herr:' + id);
  if (id === 'salud') return abrirSalud();
  abrirHoja(HERR_INFO[id].t, c => {
    c.innerHTML = '<div id="masC"><div class="herr" id="herr"></div></div>';
    if (id === 'monedas') pintarMonedas(); else if (id === 'ajustes') pintarAjustes(); else H[id]();
  }, id === 'mundo' ? () => { rjDesp = 0; rjEdit = false; } : null);
}
setTimeout(() => { try { relojesTick(); } catch {} }, 0);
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
