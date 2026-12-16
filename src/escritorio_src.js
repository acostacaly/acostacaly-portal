
/* =========================================================
   v111 · ESCRITORIO: ratón y teclado en el computador
   - Filas y carruseles que se deslizan de lado: flechas al pasar el ratón,
     arrastre con el ratón y rueda del ratón en las filas de botones.
   - Teclado: Re Pág, Av Pág, espacio, flechas, Inicio y Fin bajan y suben la página
     aunque no se haya hecho clic; ← y → pasan las noticias de la tarjeta.
   Solo se activa con ratón o trackpad (hover + puntero fino); en el celular no hace nada.
   Va dentro de esta función para no chocar con nombres de juegos.js.
   ========================================================= */
(() => {
  const fino = matchMedia('(hover:hover) and (pointer:fine)');
  const esLado = el => {
    if (!(el instanceof Element) || el.classList.contains('cinta-in')) return false;
    const s = getComputedStyle(el);
    return (s.overflowX === 'auto' || s.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 4;
  };
  const deLado = t => { for (let el = t instanceof Element ? t : null; el && el !== document.body; el = el.parentElement) if (esLado(el)) return el; return null; };
  const esVert = el => { const s = getComputedStyle(el); return (s.overflowY === 'auto' || s.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2; };
  const deVert = t => { for (let el = t instanceof Element ? t : null; el && el !== document.body; el = el.parentElement) if (esVert(el)) return el; return null; };
  const escribe = el => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  const fila = el => el.clientHeight < 90;   // filas de botones (categorías, ligas, filtros): la rueda las mueve de lado

  /* ---------- flechas sobre el carrusel que tiene el ratón ---------- */
  const flecha = d => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hx-fl'; b.tabIndex = -1;
    b.setAttribute('aria-label', d < 0 ? 'Ver anteriores' : 'Ver más');
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
    b.onclick = e => { e.preventDefault(); e.stopPropagation(); if (!act) return;
      act.scrollBy({ left: d * Math.max(140, act.clientWidth * .8), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
    b.addEventListener('mousedown', e => e.preventDefault());   // no se queda con el foco: así las teclas siguen moviendo la página
    document.body.appendChild(b); return b; };
  let fi, fd, act = null, rq = 0;
  const ocultar = () => { act = null; if (fi) { fi.classList.remove('on'); fd.classList.remove('on'); } };
  const ubicar = () => {
    rq = 0; if (!act || !act.isConnected) return ocultar();
    const r = act.getBoundingClientRect(), p = deVert(act.parentElement), pr = p ? p.getBoundingClientRect() : { top: 0, bottom: innerHeight, left: 0, right: innerWidth };
    const top = Math.max(r.top, pr.top), bot = Math.min(r.bottom, pr.bottom);
    if (bot - top < 26) { fi.classList.remove('on'); fd.classList.remove('on'); return; }
    const peq = fila(act), t = peq ? 30 : 38, y = Math.round((top + bot) / 2 - t / 2);
    const izq = Math.max(r.left, pr.left), der = Math.min(r.right, pr.right), max = act.scrollWidth - act.clientWidth;
    for (const [b, x, ver] of [[fi, izq + 6, act.scrollLeft > 2], [fd, der - 6 - t, act.scrollLeft < max - 2]]) {
      b.classList.toggle('peq', peq); b.style.top = y + 'px'; b.style.left = Math.round(x) + 'px'; b.classList.toggle('on', ver);
    }
  };
  const pedir = () => { if (!rq) rq = requestAnimationFrame(ubicar); };
  document.addEventListener('pointermove', e => {
    if (!fino.matches || e.pointerType !== 'mouse' || arr) return;
    if (e.target.closest && e.target.closest('.hx-fl')) return;
    const el = deLado(e.target);
    if (el !== act) { if (!el) return ocultar(); if (!fi) { fi = flecha(-1); fd = flecha(1); } act = el; }
    pedir();
  }, { passive: true });
  document.addEventListener('scroll', () => { if (act) pedir(); }, { passive: true, capture: true });
  document.addEventListener('pointerleave', ocultar);
  addEventListener('blur', ocultar);
  addEventListener('resize', () => { if (act) pedir(); });

  /* ---------- rueda del ratón: en filas de botones mueve de lado ---------- */
  document.addEventListener('wheel', e => {
    if (!fino.matches || e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const el = deLado(e.target); if (!el || !fila(el)) return;
    const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientWidth : 1), max = el.scrollWidth - el.clientWidth;
    if ((d > 0 && el.scrollLeft >= max - 1) || (d < 0 && el.scrollLeft <= 0)) return;   // en el borde, la página sigue bajando
    e.preventDefault(); el.scrollLeft += d;
  }, { passive: false });

  /* ---------- arrastrar con el ratón ---------- */
  let arr = null;
  document.addEventListener('pointerdown', e => {
    if (!fino.matches || e.pointerType !== 'mouse' || e.button !== 0 || escribe(e.target) || (e.target.closest && e.target.closest('.hx-fl'))) return;
    const el = deLado(e.target); if (!el) return;
    arr = { el, x: e.clientX, l: el.scrollLeft, mov: false };
  });
  addEventListener('pointermove', e => {
    if (!arr) return;
    const dx = e.clientX - arr.x;
    if (!arr.mov) { if (Math.abs(dx) < 6) return; arr.mov = true; arr.el.style.scrollSnapType = 'none'; arr.el.style.scrollBehavior = 'auto'; document.documentElement.classList.add('hx-arr'); ocultar(); }
    arr.el.scrollLeft = arr.l - dx;
  }, { passive: true });
  const soltar = () => {
    if (!arr) return; const a = arr; arr = null;
    if (!a.mov) return;
    document.documentElement.classList.remove('hx-arr');
    // el clic que viene al soltar no abre nada: fue un arrastre
    const tapar = ev => { ev.preventDefault(); ev.stopPropagation(); };
    addEventListener('click', tapar, { capture: true, once: true }); setTimeout(() => removeEventListener('click', tapar, { capture: true }), 60);
    const x = a.el.scrollLeft; a.el.style.scrollSnapType = ''; a.el.style.scrollBehavior = '';
    a.el.scrollLeft = x;   // vuelve el ajuste a cada tarjeta desde donde quedó
  };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  document.addEventListener('dragstart', e => { if (fino.matches && deLado(e.target)) e.preventDefault(); });

  /* ---------- teclado ---------- */
  const enVista = el => { if (!el || !el.offsetParent) return false; const r = el.getBoundingClientRect(), s = scroller.getBoundingClientRect(); return r.bottom > s.top + 60 && r.top < s.bottom - 60; };
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const a = document.activeElement, libre = !a || a === document.body || a === document.documentElement;
    if (escribe(a)) return;
    // ← y →: pasar noticias en la tarjeta de Noticias o de Deportes
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !hojas.length && !e.shiftKey) {
      const [m, pre] = tabActual === 'p-noticias' ? ['#mazo', 'n'] : tabActual === 'p-deportes' ? ['#dMazo', 'd'] : [];
      const mazo = m && document.querySelector(m);
      if (mazo && enVista(mazo) && (libre || mazo.parentElement.contains(a) && !deLado(a))) {
        const b = document.getElementById(pre + (e.key === 'ArrowLeft' ? 'Prev' : 'Next'));
        if (b && !b.disabled) { e.preventDefault(); b.click(); }
      }
      return;
    }
    // bajar y subir la página sin haber hecho clic en ella
    const paso = { PageDown: .85, PageUp: -.85, ' ': e.shiftKey ? -.85 : .85, ArrowDown: 'l', ArrowUp: '-l', Home: 'ini', End: 'fin' }[e.key];
    if (paso === undefined) return;
    if (!libre && (e.key === ' ' || deVert(a))) return;   // con el foco en un botón, el espacio lo activa; dentro de una lista, el navegador ya baja
    const app = document.getElementById('app').getBoundingClientRect();
    const v = deVert(document.elementFromPoint(app.left + app.width / 2, app.top + app.height / 2)) || scroller;
    const top = paso === 'ini' ? 0 : paso === 'fin' ? v.scrollHeight : v.scrollTop + (paso === 'l' ? 70 : paso === '-l' ? -70 : paso * v.clientHeight);
    e.preventDefault();
    v.scrollTo({ top, behavior: typeof paso === 'number' && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'auto' });
  });
})();
