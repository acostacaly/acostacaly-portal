// v146 · Prueba de las secciones por tema de Social en un navegador simulado (jsdom), con datos armados a mano.
// Revisa: /social/peliculas/ abre la sección; cada pestaña de Películas pinta; la ficha completa (reparto, tráiler,
// dónde verla, horarios); guardar en Mi lista; recetas: buscador, marcador y pestaña Recetas en Guardados;
// los demás temas abren sin errores; atrás cierra la sección y deja la dirección en /social/.
//   node src/pruebas/temas_prueba.js
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), S = path.join(R, 'src');
const req = m => { try { return require(m); } catch { return require(path.join(S, 'node_modules', m)); } };
const { JSDOM, VirtualConsole } = req('jsdom');
const leer = f => fs.readFileSync(path.join(R, f), 'utf8');
const hoy = new Date(), dia = n => new Date(hoy.getTime() + n * 864e5).toISOString().slice(0, 10);
const peli = (k, id, t, extra = {}) => ({ k, id, t, tipo: k === 'tv' ? 'Serie' : 'Película', img: 'https://image.tmdb.org/t/p/w342/p.jpg', bg: 'https://image.tmdb.org/t/p/w780/b.jpg', y: '2026', f: dia(-10), n: 7.4, v: 900, g: ['Acción', 'Comedia'], sin: 'Sinopsis ' + id, p: 50, ...extra });
const pool = {}, mete = (x) => { pool[x.k + ':' + x.id] = x; return x.k + ':' + x.id; };
const cines = Array.from({ length: 8 }, (_, i) => mete(peli('movie', 100 + i, 'Cine ' + i, { dur: 95 + i, cl: ['T', '7', '12', '15', '18', 'EE. UU. PG-13', '', '12'][i], tr: 'abcdefghijk' })));
const prox = Array.from({ length: 5 }, (_, i) => mete(peli('movie', 200 + i, 'Pronto ' + i, { f: dia(3 + i * 5), fco: dia(3 + i * 5) })));
const tend = [mete(peli('tv', 300, 'Serie tendencia')), mete(peli('movie', 301, 'Peli tendencia'))];
const top = [mete(peli('movie', 400, 'Clásica', { v: 20000 }))];
const plat = [{ id: 8, n: 'Netflix', logo: '', pel: [mete(peli('movie', 500, 'En Netflix'))], ser: [mete(peli('tv', 501, 'Serie Netflix'))] },
  { id: 119, n: 'Prime Video', logo: '', pel: [mete(peli('movie', 600, 'En Prime'))], ser: [] }];
const PELIS = { pool, cines, prox, tend, top, plat, act: hoy.toISOString() };
const FICHA = { ...pool['movie:100'], ot: 'Cinema 0', dur: 95, cl: '12', tag: 'Un lema', dir: ['Directora Uno'], rep: [{ n: 'Actriz Uno', p: 'Heroína', img: '' }, { n: 'Actor Dos', p: 'Villano', img: '' }],
  donde: { sus: [{ n: 'Netflix', logo: '' }], alq: [{ n: 'Apple TV', logo: '' }] } };
const SOCIAL = { google: [{ q: 'eclipse', tr: '50000+', img: '', n: [{ t: 'Por qué hay eclipse hoy', u: 'https://ej.com/1', src: 'Medio', img: 'https://ej.com/i.jpg' }] }],
  x: [{ t: '#Tema', n: 12000 }], musica: [{ p: 1, id: '4uLU6hMCjMI75M1A2tKUQC', t: 'Canción', a: 'Artista', img: '' }], playlists: [{ id: '37i9dQZF1DX10zKzsJ2jva', t: 'Latino', g: 'Latino', img: '' }],
  yt: [{ id: 'dQw4w9WgXcQ', t: 'Video' }], nf: null, pod: null, act: hoy.toISOString() };
const LIB = JSON.parse(leer('lib/libros.json')), REC = JSON.parse(leer('lib/recetas.json'));
const respuesta = u => {
  if (/peliculas\.php\?f=/.test(u)) return FICHA;
  if (/peliculas\.php/.test(u)) return PELIS;
  if (/social\.php/.test(u)) return SOCIAL;
  if (/libros\.php/.test(u)) return { v: 1, pend: 0, listas: LIB.listas, libros: LIB.libros };
  if (/recetas\.php/.test(u)) return { v: 1, listas: REC.listas, recetas: REC.recetas };
  return null;   // lo demás, como sin señal
};
const app = leer('app.js');
const html = leer('index.html').replace(/<link[^>]+fonts\.googleapis[^>]+>/g, '')
  .replace(/<script src="app\.js[^"]*"[^>]*><\/script>/, () => '<script>' + app.split('</script').join('<\\/script') + '</script>');
const errores = [], vc = new VirtualConsole(), fallas = [];
vc.on('jsdomError', e => errores.push(String(e.message).slice(0, 200) + (e.detail ? ' · ' + String(e.detail.message || e.detail).slice(0, 200) : '')));
const dom = new JSDOM(html, { url: 'https://acostacaly.com/social/peliculas/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
  w.fetch = async u => { const d = respuesta(String(u)); if (d === null) throw new TypeError('Failed to fetch'); return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(d)), text: async () => JSON.stringify(d) }; };
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.scrollTo = () => {}; w.HTMLElement.prototype.scrollTo = function () {}; w.HTMLElement.prototype.scrollIntoView = function () {};
  w.navigator.sendBeacon = () => true;
  w.addEventListener('unhandledrejection', e => errores.push('promesa sin atrapar: ' + String(e.reason && (e.reason.message || e.reason)).slice(0, 200)));
} });
const w = dom.window, d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
const espera = ms => new Promise(r => setTimeout(r, ms));
const revisa = (cond, msg) => { if (!cond) fallas.push(msg); };
const hojaArriba = () => { const h = $$('.hoja'); return h[h.length - 1]; };
(async () => {
  await espera(2500);
  // 1. La dirección del tema abre su sección
  let h = hojaArriba();
  revisa(h && h.classList.contains('hoja-tema') && /Películas/.test(h.querySelector('h2').textContent), 'no abrió la sección de Películas desde /social/peliculas/');
  revisa(w.location.pathname === '/social/peliculas/', 'la dirección no quedó en /social/peliculas/ (' + w.location.pathname + ')');
  revisa(h && h.querySelectorAll('.tm-grid .pc').length >= 6, 'En cines no pintó la cartelera');
  revisa(h && h.querySelector('.pc-cl.cl-12') && h.querySelector('.pc-cl.cl-us'), 'falta la clasificación por edad en las tarjetas (de Colombia o de EE. UU.)');
  // 2. Cada pestaña de Películas
  for (const v of ['prox', 'plat', 'tend', 'top', 'mia', 'cines']) {
    const b = h.querySelector(`[data-pv="${v}"]`); if (!b) { fallas.push('falta la pestaña ' + v); continue; }
    b.click(); await espera(50);
    const n = h.querySelectorAll('.tm-v .pc, .tm-v .gu, .tm-v .tl-vacio').length;
    revisa(n > 0, 'la pestaña ' + v + ' quedó vacía');
  }
  h.querySelector('[data-pv="prox"]').click(); await espera(30);
  revisa(/Estreno/.test(h.querySelector('.tm-v .pc small').textContent), 'Próximamente no dice la fecha de estreno');
  h.querySelector('[data-pv="plat"]').click(); await espera(30); h.querySelector('[data-pp="1"]').click(); await espera(30);
  revisa(/Prime/.test(h.querySelector('.tm-v .tm-sub').textContent), 'no cambió de plataforma');
  h.querySelector('[data-pv="cines"]').click(); await espera(30);
  // 3. Ficha completa
  h.querySelector('.pc-hero, .tm-grid .pc').click(); await espera(300);
  const f = hojaArriba();
  revisa(f !== h, 'no abrió la ficha');
  revisa(f && /Actriz Uno/.test(f.textContent) && /Directora Uno/.test(f.textContent), 'la ficha no trajo reparto y dirección');
  revisa(f && /Dónde verla/.test(f.textContent) && /Apple TV/.test(f.textContent), 'la ficha no dice dónde verla');
  const hor = f && [...f.querySelectorAll('a')].find(a => /horarios/i.test(a.textContent));
  revisa(hor && /google\.com\/search/.test(hor.href), 'falta el botón de horarios');
  const tr = f && f.querySelector('[data-tr]'); if (tr) { tr.click(); await espera(20); }
  revisa(f && f.querySelector('.pf-yt iframe[src*="youtube-nocookie.com/embed/abcdefghijk"]'), 'el tráiler no se abrió');
  const g = f && f.querySelector('[data-pgf] [data-a="g"]'); if (g) g.click();
  revisa(w.eval('misPelis.length') === 1, 'no guardó la película en Mi lista');
  w.history.back(); await espera(400);
  // 4. Atrás cierra la sección y vuelve a /social/
  w.history.back(); await espera(400);
  revisa(!$$('.hoja').length, 'atrás no cerró la sección');
  revisa(w.location.pathname === '/social/', 'al cerrar, la dirección no volvió a /social/ (' + w.location.pathname + ')');
  // 5. Recetas: buscador, marcador y pestaña en Guardados
  w.eval("abrirTema('recetas')"); await espera(300);
  h = hojaArriba();
  const tot = h.querySelectorAll('.tm-grc .src').length;
  revisa(tot >= 20, 'la sección de recetas no muestra todas (' + tot + ')');
  const inp = h.querySelector('.tm-bus input'); inp.value = 'arroz'; inp.dispatchEvent(new w.Event('input'));
  const vis = h.querySelectorAll('.tm-grc .src:not([hidden])').length;
  revisa(vis > 0 && vis < tot, 'el buscador de recetas no filtra (' + vis + ' de ' + tot + ')');
  h.querySelector('.tm-grc .src:not([hidden]) [data-rcg]').click(); await espera(20);
  revisa(w.eval('misRecetas.length') === 1 && JSON.parse(w.localStorage.getItem('portal:misRecetas')).length === 1, 'no guardó la receta');
  w.history.back(); await espera(400);
  w.eval("abrirGuardadas('recetas')"); await espera(100);
  h = hojaArriba();
  revisa(h && h.querySelector('[data-gt="recetas"].on') && h.querySelectorAll('.gu.mr').length === 1, 'Guardados no muestra la pestaña Recetas con la receta');
  w.history.back(); await espera(400);
  // 6. Los demás temas abren sin errores
  for (const t of ['musica', 'libros', 'podcasts', 'tendencias', 'virales']) {
    w.eval(`abrirTema('${t}')`); await espera(200);
    h = hojaArriba(); revisa(h && h.classList.contains('hoja-tema') && h.querySelector('.hoja-c').children.length, 'no abrió el tema ' + t);
    w.history.back(); await espera(400);
  }
  revisa(!$$('.hoja').length, 'quedaron hojas abiertas');
  // 7. La fila de temas está en Social
  revisa($$('#sTemas [data-tema]').length === 7, 'falta la fila de temas en Social');
  try { for (const x of w.eval('[...MET.erVistos]')) errores.push('error atrapado: ' + String(x).split('|')[0]); } catch (e) { errores.push(e.message); }
  const todo = fallas.concat([...new Set(errores)]);
  w.close();
  if (todo.length) { console.error(todo.join('\n')); process.exit(1); }
  console.log('ok: secciones por tema');
})();
