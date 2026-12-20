// Hoy. · service worker: la app abre y se puede usar sin señal.
// Cambia V, la versión de app.js y juegos.js (aquí, en index.html y VER en src/app/07-juegos-mas-arranque.js) en cada publicación.
const V = 'hoy-v159';
const FUENTES = 'hoy-fuentes';   // letras de Google Fonts: se guardan una vez y no se borran al cambiar de versión
const SHELL = ['/', '/app.js?v=159', '/juegos.js?v=159', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png'];
// Páginas propias que conviene tener guardadas para leer sin señal (si alguna falla, las demás se guardan igual).
// Archivos del ajedrez y su motor (Stockfish): se guardan de una vez para poder jugar contra la máquina sin señal.
const JUEGOS = ['/ajedrez/ajedrez.js', '/ajedrez/stockfish.js', '/ajedrez/stockfish.wasm'].map(u => u + '?v=' + V.slice(5));
const PAGINAS = ['/festivos/2027/', '/dolar-hoy/', '/un-dia-como-hoy/'];
const ESPERA_RED = 3500;   // con señal débil, a los 3,5 s se muestra la copia guardada y la red sigue actualizándola por detrás

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.concat(JUEGOS, PAGINAS).map(u =>
    fetch(new Request(u, { cache: 'reload' })).then(r => r.ok ? c.put(u, r) : null).catch(() => null))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== FUENTES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const guardar = (req, r) => { if (r && r.ok && r.type !== 'opaque') { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)).catch(() => {}); } return r; };
// Red primero, pero sin quedarse esperando: si la red no responde en ESPERA_RED o falla, va la copia guardada.
function redOCopia(req, alterna) {
  const red = fetch(req, { cache: 'no-cache' }).then(r => guardar(req, r));
  const copia = () => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(r => r || (alterna ? caches.match(alterna) : undefined));
  return new Promise(ok => {
    let listo = false;
    const dar = r => { if (!listo && r) { listo = true; ok(r); } };
    const t = setTimeout(() => copia().then(dar), ESPERA_RED);
    red.then(r => { clearTimeout(t); dar(r); }, () => { clearTimeout(t); copia().then(r => { if (r) dar(r); else if (!listo) { listo = true; ok(Response.error()); } }); });
  });
}
// Copia primero: para archivos con versión (app.js?v=114) y para las letras, que no cambian.
function copiaORed(req, cache) {
  return caches.match(req).then(r => r || fetch(req).then(r2 => { if (r2.ok) { const cp = r2.clone(); caches.open(cache).then(c => c.put(req, cp)).catch(() => {}); } return r2; }));
}

self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') { e.respondWith(copiaORed(req, FUENTES)); return; }
  // Datos (noticias.php, social.php…): los maneja la app con su propia copia en el teléfono.
  if (u.origin !== location.origin || u.pathname.endsWith('.php') || u.pathname.startsWith('/datos/')) return;   // v129: datos/noticias.json tampoco
  if (u.search.includes('v=') && /\.js$/.test(u.pathname)) { e.respondWith(copiaORed(req, V)); return; }
  // Una sección (/finanzas/…) que nunca se abrió con señal: sirve la portada, la app abre la sección por la URL.
  e.respondWith(redOCopia(req, req.mode === 'navigate' ? '/' : null));
});
