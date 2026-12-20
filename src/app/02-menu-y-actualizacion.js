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
      if (location.pathname !== ruta) try { history.replaceState(history.state, '', ruta + location.search); } catch (e) { fallo(e); }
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
/* La barra de abajo siempre a la vista: la app ocupa la pantalla fija (position:fixed) y nada
   debe correr la página ni el contenedor. Si algo los corre (el teclado, un scrollIntoView,
   volver de segundo plano o la barra del navegador que aparece), se devuelven a cero. */
{ const app = $('#app');
  const escribiendo = () => { const a = document.activeElement; return !!a && (a.matches('input,textarea,select') || a.isContentEditable); };
  const fijarVista = () => {
    const se = document.scrollingElement || document.documentElement;
    if ((se.scrollTop || se.scrollLeft) && !escribiendo()) se.scrollTo(0, 0);
    if (document.body.scrollTop && !escribiendo()) document.body.scrollTop = 0;
    if (app.scrollTop || app.scrollLeft) { app.scrollTop = 0; app.scrollLeft = 0; }
  };
  const luego = () => requestAnimationFrame(fijarVista);
  addEventListener('scroll', e => { const t = e.target; if (t === document || t === document.body || t === app) fijarVista(); }, { capture: true, passive: true });
  ['resize', 'pageshow', 'focusout', 'orientationchange'].forEach(ev => addEventListener(ev, luego));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) luego(); });
  if (window.visualViewport) visualViewport.addEventListener('resize', luego);
  }
{ const h = location.hash.slice(1), r = location.pathname.split('/')[1] || '';   // /finanzas/ o un enlace viejo (#juegos) abren su sección
  if (!window.HOY_TEMA) { const t = location.pathname.match(/^\/social\/([a-z]+)\/?$/); if (t) window.HOY_TEMA = t[1]; }   // v146: /social/peliculas/ (también sin señal)
  const id = Object.keys(TAB_HASH).find(k => TAB_HASH[k] === h) || (TAB_HASH[window.HOY_TAB] && window.HOY_TAB) || Object.keys(TAB_HASH).find(k => TAB_HASH[k] === r);
  if (h) try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { fallo(e); }
  irTab(id || 'p-noticias'); }
function reiniciarSeccion(id) {
  scroller.scrollTo({ top: 0, behavior: 'smooth' });
  const pag = $(`.pag[data-menu="${id}"]`); if (pag) $$('.cats,.so-car,.tz-c', pag).forEach(c => c.scrollTo({ left: 0, behavior: 'smooth' }));
  if (id === 'p-noticias' && typeof elegirCat === 'function') elegirCat('destacadas');
  if (id === 'p-noticias') setTimeout(() => { try { feedPortada.reiniciar(); } catch (e) { fallo(e); } }, 700);
  if (id === 'p-deportes' && typeof pintarDeportes === 'function') { depLiga = 'hoy'; depVista = 'prox'; pintarDeportes(); }
  metrica('reinicio:' + (TAB_HASH[id] || id));
}
// Si la app estuvo en segundo plano más de 20 minutos, al volver arranca de cero en el inicio y con datos frescos.
let _oculta = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { _oculta = Date.now(); return; }
  try { if (versiculo && versiculo.fecha !== hoyVers()) cargarVersiculo(); } catch (e) { fallo(e); }   // v104: cambió el día con la app abierta
  // v127: aunque haya estado fuera poco rato, si las noticias tienen más de 10 minutos se piden de nuevo
  // (en Android los relojes de la app se congelan en segundo plano y el refresco de cada 15 min no corre).
  if (!_oculta || Date.now() - _oculta < 20 * 60e3) { if (Date.now() - RED.notiT > 10 * 60e3) try { cargarNoticias(); } catch (e) { fallo(e); } return; }
  _oculta = 0;
  if (hojas.length) { const n = hojas.length; while (hojas.length) quitarHoja(); try { history.go(-n); } catch (e) { fallo(e); } }
  irTab('p-noticias'); reiniciarSeccion('p-noticias');
  try { cargarNoticias(); cargarFinanzas(); cargarSocial(); cargarDeportes(); cargarClima(); cargarIndicadores(); cargarVersiculo(); } catch (e) { fallo(e); }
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
  const recargar = () => { if (recargando) return; recargando = true; try { metrica('actualizada'); enviarMet(); } catch (e) { fallo(e); } location.reload(); };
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
  try { navigator.getInstalledRelatedApps && navigator.getInstalledRelatedApps().then(l => { if (l && l.length) { yaInstalada = true; quitar(); } }).catch(() => {}); } catch (e) { fallo(e); }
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
    } catch (e) { fallo(e); }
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
      try { p.prompt(); const r = await p.userChoice; promptInstalar = null; if (r && r.outcome === 'accepted') yaInstalada = true; } catch (e) { fallo(e); }
    };
    el.querySelector('.gi-x').onclick = () => { metrica('globo_inst:cerrar'); quitar(true); };
    let y0 = null;   // deslizar hacia arriba también lo cierra
    el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; clearTimeout(tHide); }, { passive: true });
    el.addEventListener('touchmove', e => { if (y0 !== null && y0 - e.touches[0].clientY > 25) { y0 = null; quitar(true); } }, { passive: true });
    el.addEventListener('touchend', () => { y0 = null; if (el) tHide = setTimeout(() => quitar(), 4000); }, { passive: true });
  }
})();

