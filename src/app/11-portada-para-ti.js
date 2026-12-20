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
  let hist, usados, cur, acc, unicos, terminado, ocio, baseT = 0, pend = false, animo = {}, contadoEn = 2;
  // Viernes, sábado, domingo y festivos (hora de Colombia): el scroll trae más series, música, podcasts y videos.
  function modoOcio() { const d = hoyCO(), w = d.getDay(); let f = ''; try { f = festivoDe(d) || ''; } catch (e) { fallo(e); } if (f) return { k: 'festivo', n: f }; if (w === 5 || w === 6 || w === 0) return { k: 'finde', n: ['domingo', '', '', '', '', 'viernes', 'sábado'][w] }; return null; }
  function empezar() { baseT = RED.notiT; pend = false; hist = []; usados = new Set(); cur = { nf: 0, pod: 0, podL: null, efe: 0, vir: 0, dato: rnd(0, DATOS.length - 1), jg: 0, mus: 0, yt: 0 }; acc = []; unicos = new Set(); terminado = false; ocio = modoOcio();
    // v137: cada visita tiene su propia mezcla (más de un tipo de bloque y menos de otro) y lo que antes salía en un
    // puesto fijo ahora cae en uno distinto, para que el orden del scroll no sea predecible.
    animo = {}; contadoEn = rnd(1, 4);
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
    return { html: `${cab('Para ver hoy', btnVer('Películas y series', () => { metrica('feed_ir:peliculas'); abrirTema('peliculas'); }), '#e50914')}
      <button class="fd-nf" data-fa="${a}" style="${fondo(n.bg, '#e50914')}"><span><em>Netflix · ${esc(n.tipo)}</em><b>${esc(n.t)}</b><small>${esc([nfMeta(n), nfNota(n)].filter(Boolean).join(' · '))}</small>${n.sin ? `<i>${esc(recorta(n.sin, 130))}</i>` : ''}</span></button>` };
  }
  function bGuardados() {   // v134: lo último que guardaste (noticias, películas y series, libros), con acceso a cada lista
    if (!totalGuardados()) return null;
    const L = [...guardadas.map(x => ({ k: 'n', t: x.g || 0, x })), ...misPelis.filter(p => !p.visto).map(x => ({ k: 'p', t: x.at || 0, x })), ...misLibros.filter(b => !b.le).map(x => ({ k: 'l', t: x.at || 0, x })), ...misRecetas.map(x => ({ k: 'r', t: x.at || 0, x }))]
      .sort((a, b) => b.t - a.t).slice(0, 3);
    const abrir = e => () => { metrica('feed_guardado:' + e.k);
      if (e.k === 'n') { const l = guardadas.map(g => ({ ...g, date: g.date ? new Date(g.date) : null })), i = Math.max(0, l.findIndex(g => g.link === e.x.link)); abrirLector(l[i], l, i); }
      else if (e.k === 'p') abrirHoja(e.x.t, (c, s) => nfFicha(c, s, e.x));
      else if (e.k === 'r') { const P = rcPool(), r = P && P.pool[e.x.id]; if (r) abrirReceta(r, null, 'feed_guardado_receta'); else abrirGuardadas('recetas'); }
      else { const P = lbPool(), f = P && P.pool[e.x.id]; abrirLibro(f ? { ...e.x, ...f } : e.x); } };
    const fila = e => { const x = e.x, a = act(abrir(e));
      const img = e.k === 'l' ? portadaLibro(x) : e.k === 'r' ? rcFoto(x, 'rc-mini') : `<i${(e.k === 'p' ? x.img : x.image) ? ` style="background-image:${cssUrl(e.k === 'p' ? x.img : x.image)}"` : ''}></i>`;
      const sub = e.k === 'n' ? 'Noticia · ' + (x.src || '') : e.k === 'p' ? (x.tipo || 'Película') + ' · por ver' : e.k === 'r' ? 'Receta guardada' : [x.l ? 'Para leer' : '', x.co ? 'Para comprar' : ''].filter(Boolean).join(' · ') || 'Libro';
      return `<button class="gf" data-fa="${a}">${img}<span><b>${esc(recorta(String(x.title || x.t || ''), 100))}</b><small>${esc(sub)}</small></span></button>`; };
    const tab = (k, t, n) => `<button data-fa="${act(() => { metrica('feed_guar_tab:' + k); abrirGuardadas(k); })}">${t} <b>${n || ''}</b></button>`;
    return { html: `${cab('Tus guardados', btnVer('Ver todo', () => { metrica('feed_guar_todo'); abrirGuardadas(); }), '#ffd166')}
      <div class="fd-gu">${L.map(fila).join('')}<div class="cats">${tab('noticias', 'Noticias', guardadas.length)}${tab('pelis', 'Películas y series', misPelis.length)}${tab('libros', 'Libros', misLibros.length)}${misRecetas.length ? tab('recetas', 'Recetas', misRecetas.length) : ''}</div></div>` };
  }
  function bLibro() {   // v133: un libro sugerido (primero los de la selección del día que aún no salieron)
    const P = lbPool(); if (!P) return null;
    const hoy = lbParaHoy(P), ks = hoy.concat(shuffle(Object.keys(P.pool).filter(k => !hoy.includes(k)))).filter(k => !usados.has('lb:' + k) && !libroGuardado(k));
    const k = ks[0]; if (!k) return null; usados.add('lb:' + k);
    const b = P.pool[k], a = act(() => { metrica('feed_libro'); abrirLibro(b, () => lbAlAzar(P)); });
    return { html: `${cab('Un libro para ti', btnVer('Todos los libros', () => { metrica('feed_ir:libros'); abrirTema('libros'); }), LB_C)}
      <button class="fd-lb" data-fa="${a}">${portadaLibro(b, 'lb-fd')}<span><em>${esc(lbCat(P, b))}</em><b>${esc(b.t)}</b><small>${esc(lbMeta(b))}</small>${b.s ? `<i>${esc(recorta(b.s, 150))}</i>` : ''}</span></button>` };
  }
  function bLibTend() {   // v153: libros en tendencia (Open Library, se renuevan solos)
    const P = lbPool(), l = P && P.listas.find(x => x.id === 'tend'); if (!l) return null;
    const ks = shuffle(l.k.filter(k => !usados.has('lb:' + k) && !libroGuardado(k))).slice(0, 8); if (ks.length < 4) return null;
    ks.forEach(k => usados.add('lb:' + k));
    const a = act((b, i) => { metrica('feed_lbtend'); abrirLibro(P.pool[ks[i]], () => lbAlAzar(P)); });
    return { html: `${cab('Libros en tendencia', btnVer('Ver todos', () => { metrica('feed_ir:libros'); tmLib = 'tend'; abrirTema('libros'); }), LB_C)}<div class="so-car so-lb">${ks.map((k, i) => { const b = P.pool[k]; return `<button class="slb" data-fa="${a}" data-i="${i}" style="--i:${i}">${portadaLibro(b)}<b>${esc(b.t)}</b><small>${esc(b.a || '')}</small></button>`; }).join('')}</div>` };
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
      const ver = btnVer('Todos los podcasts', () => { metrica('feed_ir:podcasts'); tmPod = id; abrirTema('podcasts'); });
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
    try { const f = proximosFestivos(hoy0(), 1)[0], d = diaN(f.d) - diaN(hoy0()); filas.push(`<span class="fd-td-ic">◆</span><span>${d === 0 ? 'Hoy es festivo' : `Festivo ${d === 1 ? 'mañana' : `en ${d} días`}`}: <b>${esc(f.n)}</b> <small>${esc(fCorta(f.d))}</small></span>`); } catch (e) { fallo(e); }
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
  function bReceta() {   // v137: una receta del portal (primero la selección del día)
    const x = rcSiguiente(usados); if (!x) return null;
    const a = act(() => abrirReceta(x.r, () => rcAlAzar(x.P), 'feed_receta'));
    return { html: `${cab('Para cocinar hoy', btnVer('Todas las recetas', () => { metrica('feed_ir:recetas'); abrirTema('recetas'); }), RC_C)}<button class="fd-rcb" data-fa="${a}">${rcTarjeta(x.r, x.P)}</button>` };
  }
  function bCines() {   // v146: la cartelera de cines en Colombia
    const a = act(b => { const n = pelis && pelis.pool[b.dataset.k]; if (n) abrirPeli(n, 'inicio'); });
    const h = htmlCines('data-fa', k => `${a}" data-k="${esc(k)}`); if (!h) return null;
    return { html: `${cab('En cines esta semana', btnVer('Cartelera', () => { metrica('feed_ir:cines'); abrirTema('peliculas'); }), '#e50914')}${h}` };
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
    tema: [6, 1, bTema], contado: [3, 99, bContado, 1], dolar: [2, 99, bDolar, 1], oro: [1.5, 99, bOro, 1], calc: [1, 99, bCalc, 1], dinero: [1, 99, bDinero, 1], futbol: [2, 99, bFutbol, 1], tenis: [2, 99, bTenis, 1], masdep: [2, 99, bMasDep, 1], ciclismo: [1, 99, bCiclismo, 1], netflix: [2, 7, bNetflix], cines: [1.8, 99, bCines, 1], podcast: [1.5, 6, bPodcast], libro: [1.5, 7, bLibro], libtend: [1.2, 99, bLibTend, 1], guardados: [1.5, 99, bGuardados, 1],
    juego: [2, 6, bJuego], efe: [2, 6, bEfe], virales: [2, 6, bVirales], musica: [1, 99, bMusica, 1], youtube: [1, 99, bYoutube, 1],
    x: [1, 99, bX, 1], playlist: [0, 5, bPlaylist], tudia: [2, 99, bTuDia, 1], dato: [1, 6, bDato], foto: [1, 99, bFoto, 1], versiculo: [1, 99, bVersiculo, 1], receta: [1.5, 6, bReceta],
  };
  // modo ocio: [multiplicador o peso nuevo, separación mínima, ¿puede repetirse?]
  const OCIO = { libro: [2, 4, 1], netflix: [3, 3, 1], podcast: [2.5, 4, 1], musica: [4, 4, 1], youtube: [4, 4, 1], playlist: [0, 5, 1], virales: [1.5, 5, 1] };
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
        if (animo[t] == null) animo[t] = 0.55 + Math.random() * 1.1;
        let w = peso * animo[t];
        if (t === 'tema') w = (ocio ? (prev2 === 'tema' ? peso : peso * 2.5) : prev2 === 'tema' ? peso * 2 : peso * 4) * (0.6 + Math.random() * 0.8);   // entre semana, cerca de un bloque de noticias de cada dos, sin un patrón fijo
        if (ocio && t === 'netflix' && n >= 1 && n <= 4 && !hist.some(h => h.t === 'netflix')) w = 60;   // el fin de semana, una serie o película sale entre los primeros
        if (t === 'contado' && n < contadoEn + 1) w = n === contadoEn ? 999 : 4;   // "lo que todos están contando" sale entre los primeros, en un puesto distinto cada visita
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
  const verEntrar = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('fd-in'); verEntrar.unobserve(x.target); } }), { root: scroller, rootMargin: '0px 0px 12% 0px' });   // v147: aparece un poco antes de entrar, así al bajar rápido no se ve vacío
  function cargarMas(k) {
    if (terminado || !noti) return;
    for (let i = 0; i < k; i++) {
      if (hist.length >= MAX) { terminar(); return; }
      const b = siguiente(); if (!b) { terminar(); return; }
      hist.push({ t: b.t, c: b.c });
      const sec = document.createElement('section'); sec.className = 'fd-b' + (quieto ? ' fd-in' : ''); sec.dataset.t = b.t; sec.innerHTML = b.html;
      lista.appendChild(sec);
      if (b.luego) try { b.luego(); } catch (e) { fallo(e); }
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
        sec.hidden = false; sec.innerHTML = b.html; if (b.luego) try { b.luego(); } catch (e) { fallo(e); }
      }
    },
  };
})();

{ const cn = store.get('cacheNoti', null); if (cn && Date.now() - cn.t < 7 * 864e5) { RED.notiT = cn.t; try { aplicarNoti(deFeeds(cn.f)); } catch (e) { fallo(e); } } }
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
  try { cargarNoticias(); cargarFinanzas(); cargarSocial(); cargarDeportes(true); cargarClima(); cargarIndicadores(); cargarVersiculo(); if (!destacado) cargarDestacado(); } catch (e) { fallo(e); }
});
pintarSinRed();
try { saneaOtros(); } catch (e) { fallo(e); }   // v126: lo guardado en el teléfono pasa por la regla del "en vivo" antes de pintarse
try { armaDep(); if (Object.keys(depDatos.ligas).length) pintarDeportes(); else depDatos = null; } catch { depDatos = null; }
setInterval(() => { if (!document.hidden) revisarVivos(); }, 60e3);
document.addEventListener('tab', e => { if (e.detail === 'p-finanzas' && typeof pintarGrafico === 'function') try { pintarGrafico(); } catch (e) { fallo(e); } });
cargarClima(); cargarFinanzas(); cargarNoticias(); cargarDestacado(); cargarDeportes(); cargarIndicadores(); pintarMiEq(); pintarResumen(); cargarSocial(); cargarVersiculo();
if (tabActual === 'p-juegos') abrirJuegosTab();
setInterval(cargarFinanzas, 60 * 60e3);
setInterval(cargarClima, 30 * 60e3);
setInterval(cargarNoticias, 15 * 60e3);
(function refrescoDep() {
  const t = Date.now(), ps = depDatos ? Object.values(depDatos.ligas).flat() : [];
  let vivo = ps.some(p => p.st === 'in'); try { vivo = vivo || vivosOtros() > 0; } catch (e) { fallo(e); }
  const pronto = ps.some(p => p.st === 'pre' && Math.abs(new Date(p.f) - t) < 20 * 60e3);
  setTimeout(() => { (document.hidden ? Promise.resolve() : cargarDeportes(true)).finally(refrescoDep); }, vivo || pronto ? 60e3 : 5 * 60e3);
})();
window.__appOk = true; try { sessionStorage.removeItem('portal:reparado'); $('#falla').hidden = true; } catch (e) { fallo(e); }

/* ---------- v63 · cada sección abre en su categoría principal ----------
   Al entrar a una sección (o volver a la app) se ve su pestaña principal, no la última que se usó:
   Noticias en Destacadas, Deportes en Fútbol, Finanzas en Dólar 1M, Social en "Para hoy" y podcasts más escuchados. */
document.addEventListener('tab', e => {
  const id = e.detail;
  try { labModo = 'neto'; } catch (e) { fallo(e); }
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
  } catch (e) { fallo(e); }
});
