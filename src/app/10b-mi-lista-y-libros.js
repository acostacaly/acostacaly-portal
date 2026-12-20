
/* =========================================================
   v133 · MI LISTA (películas y series para ver después) y LIBROS SUGERIDOS
   - Netflix: cada sugerencia tiene un marcador; lo guardado queda en "Mi lista" (por ver / vistas), dentro de Guardados.
   - Libros: libros.php manda una lista curada (reseñas propias y cortas) con portadas de Open Library. Funciona como
     Netflix: "Para hoy" cambia cada día, filtros por tema, "Sorpréndeme" y "Ver otros". Cada libro se puede guardar
     para leer después o para comprar después, y marcar como leído.
   Todo lo guardado vive solo en este navegador (localStorage), igual que las noticias guardadas.
   ========================================================= */
const PELI_MAX = 200, LIBRO_MAX = 200, LB_MOS = 12, LB_C = '#f59e0b';
const resumenGuardados = () => { const p = [guardadas.length ? guardadas.length + (guardadas.length === 1 ? ' noticia' : ' noticias') : '', misPelis.length ? misPelis.length + (misPelis.length === 1 ? ' película o serie' : ' películas y series') : '', misLibros.length ? misLibros.length + (misLibros.length === 1 ? ' libro' : ' libros') : '', misRecetas.length ? misRecetas.length + (misRecetas.length === 1 ? ' receta' : ' recetas') : ''].filter(Boolean);
  return p.length ? p.join(' · ') : 'Noticias, películas y series, libros y recetas para después'; };
// v134: fila de accesos arriba de Social, una pestaña por lista con su número.
const filaGuardados = () => `<div class="gu-acc" id="sGuar"><span>${IC.guardado}Guardados</span><div class="cats">${[['noticias', 'Noticias', guardadas.length], ['pelis', 'Películas y series', misPelis.length], ['libros', 'Libros', misLibros.length], ['recetas', 'Recetas', misRecetas.length]].map(([k, t, n]) => `<button data-gua="${k}">${t} <b>${n || ''}</b></button>`).join('')}</div></div>`;
const btnMiLista = (attr, txt, n) => `<button class="mi-l" ${attr}>${IC.guardado}${txt}${n ? ` <b>${n}</b>` : ''}</button>`;

/* ---------- películas y series ---------- */
const clavePeli = n => n.k + ':' + n.id;
const pelGuardada = k => misPelis.find(p => p.key === k) || null;
const marcaPeli = k => { const g = pelGuardada(k); return `<span class="mk-g${g ? ' on' : ''}" data-nfg="${esc(k)}" role="button" aria-label="${g ? 'Quitar de Mi lista' : 'Ver más tarde'}">${g ? IC.guardado : IC.guardar}</span>`; };
function guardarPelis() { store.set('misPelis', misPelis); try { pintarBtnGuardadas(); marcasPelis(); } catch (e) { fallo(e); } }
function alternarPeli(n) {
  const k = clavePeli(n), ya = pelGuardada(k);
  if (ya) misPelis = misPelis.filter(p => p.key !== k);
  else misPelis = [{ key: k, k: n.k, id: n.id, t: n.t, tipo: n.tipo, img: n.img || '', bg: n.bg || '', y: n.y || '', g: (n.g || []).slice(0, 3), n: n.n || 0, sin: recorta(String(n.sin || ''), 600), at: Date.now(), visto: 0 }, ...misPelis].slice(0, PELI_MAX);
  guardarPelis();
  toast(ya ? 'Quitada de Mi lista' : 'En Mi lista · la encuentras en Guardados');
  return !ya;
}
function vistaPeli(k) { const p = pelGuardada(k); if (!p) return; p.visto = p.visto ? 0 : Date.now(); guardarPelis(); toast(p.visto ? 'Marcada como vista' : 'De vuelta a por ver'); }
// Repinta los marcadores que estén a la vista (Social y el scroll del inicio) y el botón "Mi lista".
function marcasPelis() {
  $$('[data-nfg]').forEach(m => { const g = pelGuardada(m.dataset.nfg); m.classList.toggle('on', !!g); m.innerHTML = g ? IC.guardado : IC.guardar; m.setAttribute('aria-label', g ? 'Quitar de Mi lista' : 'Ver más tarde'); });
  const b = $('#sNf [data-nfmia]'); if (b) b.outerHTML = btnMiLista('data-nfmia', 'Mi lista', misPelis.filter(p => !p.visto).length);
}
// Botones de la ficha: guardar / quitar y, si ya está guardada, marcar como vista.
function fichaPeliGuardar(el, n) {
  if (!el) return;
  const k = clavePeli(n), pinta = () => { const g = pelGuardada(k);
    el.innerHTML = `<button class="btn mi-b${g ? ' on' : ''}" data-a="g">${g ? IC.guardado + 'En Mi lista' : IC.guardar + 'Ver más tarde'}</button>${g ? `<button class="btn mi-b${g.visto ? ' on' : ''}" data-a="v">${g.visto ? '✓ Ya la viste' : 'Marcar como vista'}</button>` : ''}`; };
  el.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'g') { alternarPeli(n); metrica('nf_guardar_ficha'); } else vistaPeli(k); pinta(); };
  pinta();
}
let pelSel = 'ver';
function guPelis(c, repinta) {
  const porVer = misPelis.filter(p => !p.visto), vistas = misPelis.filter(p => p.visto);
  if (pelSel === 'vistas' && !vistas.length) pelSel = 'ver';
  if (pelSel === 'ver' && !porVer.length && vistas.length) pelSel = 'vistas';
  const L = (pelSel === 'vistas' ? vistas.slice().sort((a, b) => b.visto - a.visto) : porVer);
  if (!misPelis.length) { c.innerHTML = `<div class="tl-vacio">${IC.guardar}<b>Tu lista está vacía</b><span>En Social › Películas y series, toca el marcador de cualquier película o serie (en cines, en Netflix o en otra plataforma) o "Ver más tarde" en su ficha, y aparecerá aquí.</span></div>`; return; }
  const fila = p => `<article class="gu mp" data-k="${esc(p.key)}"><span class="gu-i mp-i"${p.img ? ` style="background-image:${cssUrl(p.img)}"` : ''}></span><div class="gu-t"><span class="cat" style="--c:#e50914">${esc(p.tipo || '')}</span><b>${esc(p.t)}</b><small>${esc([p.y, (p.g || [])[0], p.n ? '★ ' + String(p.n).replace('.', ',') : ''].filter(Boolean).join(' · '))}</small><small>${p.visto ? 'Vista ' + esc(hace(p.visto)) : 'Guardada ' + esc(hace(p.at))}</small></div>
    <div class="mp-acc"><button class="mp-v${p.visto ? ' on' : ''}" aria-label="${p.visto ? 'Volver a por ver' : 'Marcar como vista'}">✓</button><button class="gu-x" aria-label="Quitar de Mi lista">×</button></div></article>`;
  const grupo = (tit, l) => l.length ? `<div class="tl-sec"><h4>${tit} · ${l.length}</h4></div>${l.map(fila).join('')}` : '';
  c.innerHTML = `<div class="cats gu-cats"><button data-c="ver" class="${pelSel === 'ver' ? 'on' : ''}">Por ver <b>${porVer.length}</b></button>${vistas.length ? `<button data-c="vistas" class="${pelSel === 'vistas' ? 'on' : ''}">Ya las vi <b>${vistas.length}</b></button>` : ''}</div>
    <div class="gu-l">${!L.length ? '<p class="faint" style="padding:18px 0">Ya viste todo lo de tu lista. Busca más en Social › Películas y series.</p>' : grupo('Películas', L.filter(p => p.k !== 'tv')) + grupo('Series', L.filter(p => p.k === 'tv'))}</div>
    <p class="leyenda-c">Se guardan en este navegador (hasta ${PELI_MAX}). Toca ✓ cuando la veas, para que pase a "Ya las vi".</p>`;
  c.querySelectorAll('.gu-cats [data-c]').forEach(b => b.onclick = () => { pelSel = b.dataset.c; guPelis(c, repinta); });
  c.querySelectorAll('.mp').forEach(a => a.onclick = e => {
    const p = pelGuardada(a.dataset.k); if (!p) return;
    if (e.target.closest('.gu-x')) { alternarPeli(p); repinta(); return; }
    if (e.target.closest('.mp-v')) { vistaPeli(p.key); repinta(); return; }
    metrica('mi_lista_abrir'); abrirHoja(p.t, (cc, s) => nfFicha(cc, s, p), repinta);
  });
}

/* ---------- libros ---------- */
let libros = null, lbLista = 'hoy';
const lbOrden = {}, lbVistos = new Set();
// v134: copia nueva (c:libros2) para que nadie se quede con la de v133, que tenía pocas portadas. Mientras el servidor
// avise que faltan portadas (pend), la app vuelve a pedir a los 2 minutos.
async function cargarLibros() {
  // v154: los libros se renuevan cada día; la copia guardada sirve solo el mismo día (y la dirección cambia con el día
  // para que la CDN no entregue la de ayer).
  const c = store.get('c:libros3', null), min = c && c.d && c.d.pend ? 2 : 360, hoy = ymd(new Date());
  if (c && c.d && Date.now() - c.t < min * 60e3 && (!c.d.dia || c.d.dia === hoy)) libros = c.d;
  else {
    try { const d = await getJSON('libros.php?d=' + hoy, 30000); if (d && Array.isArray(d.libros) && d.libros.length) { libros = d; store.set('c:libros3', { t: Date.now(), d }); } else if (c) libros = c.d; }
    catch { if (c && c.d) libros = c.d; }
    store.del('c:libros'); store.del('c:libros2');
  }
  if (libros && libros.pend && !cargarLibros.otra) cargarLibros.otra = setTimeout(() => { cargarLibros.otra = 0; cargarLibros(); }, 125e3);
  lbPool.d = null;
  try { pintarLibros(); temaRefresca('libros'); } catch (e) { fallo(e); }
}
function lbPool() {   // { pool: {id: libro}, listas }
  if (!libros || !Array.isArray(libros.libros) || !Array.isArray(libros.listas)) return null;
  if (lbPool.d && lbPool.src === libros) return lbPool.d;
  const pool = {}; libros.libros.forEach(b => { if (b && b.id && b.t) pool[b.id] = b; });
  const listas = libros.listas.map(l => ({ id: l.id, n: l.n, k: (l.k || []).filter(k => pool[k]) })).filter(l => l.k.length);
  lbPool.src = libros;
  return (lbPool.d = Object.keys(pool).length ? { pool, listas } : null);
}
const lbCat = (P, b) => { const l = P.listas.find(x => (b.c || []).includes(x.id)); return l ? l.n : 'Libro'; };
const lbMeta = b => [b.a, b.y > 0 ? (b.y < 1000 ? 'año ' + b.y : b.y) : ''].filter(Boolean).join(' · ');
// Selección del día: la misma durante el día, distinta cada día, sin repetir lo de los 4 días anteriores y variando temas.
function lbParaHoy(P) {
  const hoy = ymd(new Date()), reg = store.get('lbDias', {});
  const ya = (reg[hoy] || []).filter(k => P.pool[k]);
  if (ya.length >= 8) return ya;
  const antes = new Set(Object.keys(reg).filter(d => d !== hoy).flatMap(d => reg[d] || []));
  const todos = shuffle(Object.keys(P.pool), mulberry32(semilla('lb' + hoy)));
  let el = todos.filter(k => !antes.has(k)); if (el.length < LB_MOS) el = el.concat(todos.filter(k => antes.has(k)));
  const out = [], temas = {};
  for (const k of el) { const t = (P.pool[k].c || [])[0]; if ((temas[t] || 0) >= 2) continue; temas[t] = (temas[t] || 0) + 1; out.push(k); if (out.length >= LB_MOS) break; }
  for (const k of el) { if (out.length >= LB_MOS) break; if (!out.includes(k)) out.push(k); }
  const nuevo = {}; Object.keys(reg).filter(d => d < hoy).sort().slice(-4).forEach(d => { nuevo[d] = reg[d]; }); nuevo[hoy] = out; store.set('lbDias', nuevo);
  return out;
}
function lbClaves(P, id) {
  if (lbOrden[id] && lbOrden[id].every(k => P.pool[k])) return lbOrden[id];
  const l = P.listas.find(x => x.id === id);
  return (lbOrden[id] = id === 'hoy' ? lbParaHoy(P) : l ? shuffle(l.k).slice(0, 20) : []);
}
function lbOtros(P) {   // otra tanda: lo que no se acaba de mostrar va primero
  const ahora = new Set(lbClaves(P, lbLista).slice(0, LB_MOS));
  const l = P.listas.find(x => x.id === lbLista), base = lbLista === 'hoy' || !l ? Object.keys(P.pool) : l.k;
  const mez = shuffle(base), nuevos = mez.filter(k => !ahora.has(k));
  lbOrden[lbLista] = (nuevos.length >= 6 ? nuevos : mez).slice(0, 20);
}
function lbAlAzar(P) {   // de la lista elegida (o de todo en "Para hoy"): primero lo no visto ni guardado
  const l = P.listas.find(x => x.id === lbLista), base = lbLista !== 'hoy' && l ? l.k : Object.keys(P.pool);
  const nuevos = base.filter(k => !lbVistos.has(k) && !libroGuardado(k)), de = nuevos.length ? nuevos : base;
  return de.length ? P.pool[de[Math.floor(Math.random() * de.length)]] : null;
}
// Portada con respaldo: si no hay foto o no carga, queda una tapa de color con el título y el autor.
const portadaLibro = (b, cls) => `<span class="lb-img${cls ? ' ' + cls : ''}" style="--h:${semilla(b.id || b.t) % 360}"><em>${esc(recorta(b.t, 60))}</em><small>${esc(b.a || '')}</small>${b.img ? `<img src="${esc(b.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="if(this.naturalWidth<20)this.remove()" onerror="this.remove()">` : ''}</span>`;
const libroGuardado = id => misLibros.find(b => b.id === id) || null;
const marcaLibro = id => { const g = libroGuardado(id); return `<span class="mk-g${g ? ' on' : ''}" data-lbg="${esc(id)}" role="button" aria-label="${g ? 'Quitar de Mis libros' : 'Leer después'}">${g ? IC.guardado : IC.guardar}</span>`; };
function guardarLibros() { store.set('misLibros', misLibros); try { pintarBtnGuardadas(); marcasLibros(); } catch (e) { fallo(e); } }
// campo: 'l' (leer después), 'co' (comprar después) o 'le' (ya leído). Si no queda ninguno marcado, sale de la lista.
function alternarLibro(b, campo) {
  let g = libroGuardado(b.id), msg;
  if (!g) { g = { id: b.id, t: b.t, a: b.a || '', y: b.y || 0, img: b.img || '', s: b.s || '', c: (b.c || []).slice(0, 3), p: b.p || 0, ol: b.ol || '', l: false, co: false, le: 0, at: Date.now() }; misLibros = [g, ...misLibros].slice(0, LIBRO_MAX); }
  if (campo === 'le') { g.le = g.le ? 0 : Date.now(); if (g.le) g.l = false; else if (!g.co) g.l = true; msg = g.le ? 'Marcado como leído' : 'De vuelta a para leer'; }
  else { g[campo] = !g[campo]; msg = campo === 'l' ? (g.l ? 'Para leer después · está en Guardados' : 'Quitado de para leer') : (g.co ? 'Para comprar después · está en Guardados' : 'Quitado de para comprar'); }
  if (!g.l && !g.co && !g.le) { misLibros = misLibros.filter(x => x.id !== b.id); if (campo !== 'le') msg = 'Quitado de Mis libros'; }
  guardarLibros(); toast(msg);
  return libroGuardado(b.id);
}
function marcasLibros() {
  $$('[data-lbg]').forEach(m => { const g = libroGuardado(m.dataset.lbg); m.classList.toggle('on', !!g); m.innerHTML = g ? IC.guardado : IC.guardar; m.setAttribute('aria-label', g ? 'Quitar de Mis libros' : 'Leer después'); });
  const b = $('#sLib [data-lbmia]'); if (b) b.outerHTML = btnMiLista('data-lbmia', 'Mis libros', misLibros.length);
}
function pintarLibros() {
  const el = $('#sLib'); if (!el) return;
  const P = lbPool(); if (!P) { el.innerHTML = ''; return; }
  if (lbLista !== 'hoy' && !P.listas.some(l => l.id === lbLista)) lbLista = 'hoy';
  const chips = [{ id: 'hoy', n: 'Para hoy' }].concat(P.listas), ks = lbClaves(P, lbLista);
  const x0 = (el.querySelector('.nf-chips') || {}).scrollLeft || 0;
  el.innerHTML = `<div class="so-h"><h3>Libros</h3>${btnMiLista('data-lbmia', 'Mis libros', misLibros.length)}</div><p class="so-sub">${lbLista === 'hoy' ? 'una selección distinta cada día' : lbLista === 'tend' ? 'lo que más se está leyendo estos días, se renueva solo' : esc((P.listas.find(l => l.id === lbLista) || {}).n || '')}</p>
    <div class="cats nf-chips lb-chips">${chips.map(c => `<button data-lbl="${esc(c.id)}"${c.id === lbLista ? ' class="on"' : ''}>${esc(c.n)}</button>`).join('')}</div>
    <div class="so-car so-lb">${ks.slice(0, LB_MOS).map((k, i) => { const b = P.pool[k]; return `<button class="slb" data-lbk="${esc(k)}" style="--i:${i}">${portadaLibro(b)}${marcaLibro(k)}<b>${esc(b.t)}</b><small>${esc(b.a || '')}</small></button>`; }).join('')}</div>
    <div class="nf-acc"><button class="btn pri" data-lbsor>Sorpréndeme</button><button class="btn" data-lbotros>Ver otros ↻</button></div>
    ${temaIr('libros', 'Todos los libros, por tema y con buscador')}
    <p class="so-atr">Se renuevan cada día con <a href="https://books.google.com" target="_blank" rel="noopener">Google Books</a> y <a href="https://openlibrary.org" target="_blank" rel="noopener">Open Library</a>.</p>`;
  const ch = el.querySelector('.nf-chips'); if (ch && x0) ch.scrollLeft = x0;
  const car = el.querySelector('.so-car'); if (car) { car._desl = 0; marcarDesliza(car); }
}
function lbFicha(c, s, b, otra) {
  lbVistos.add(b.id);
  const P = lbPool(), h2 = s && s.querySelector('.hoja-top h2'); if (h2) h2.textContent = b.t;
  const q = encodeURIComponent(b.t + ' ' + (b.a || ''));
  c.innerHTML = `<div class="lb-f">${portadaLibro(b, 'lb-big')}<div><span class="cat" style="--c:${LB_C}">${esc(P ? lbCat(P, b) : 'Libro')}</span><h3>${esc(b.t)}</h3><small>${esc([b.a, b.y > 0 ? (b.y < 1000 ? 'año ' + b.y : b.y) : '', b.p ? b.p + ' páginas' : ''].filter(Boolean).join(' · '))}</small></div></div>
    ${b.s ? `<p class="lb-s">${esc(b.s)}</p>` : ''}
    <div class="mi-g" data-lbgf></div>
    <div class="pie"><a class="btn pri" href="https://www.buscalibre.com.co/libros/search?q=${q}" target="_blank" rel="noopener">Buscar en Buscalibre ↗</a><a class="btn" href="https://www.google.com/search?tbm=bks&q=${q}" target="_blank" rel="noopener">Google Libros ↗</a>${otra ? '<button class="btn" data-lbotra>Otro libro ↻</button>' : ''}${b.ol && /^\/works\/OL\w+$/.test(b.ol) ? `<a class="btn" href="https://openlibrary.org${esc(b.ol)}" target="_blank" rel="noopener">Open Library</a>` : ''}</div>`;
  const g = c.querySelector('[data-lbgf]'), pinta = () => { const x = libroGuardado(b.id) || {};
    g.innerHTML = `<button class="btn mi-b${x.l ? ' on' : ''}" data-a="l">${x.l ? IC.guardado : IC.guardar}Leer después</button><button class="btn mi-b${x.co ? ' on' : ''}" data-a="co">${x.co ? IC.guardado : IC.guardar}Comprar después</button><button class="btn mi-b${x.le ? ' on' : ''}" data-a="le">${x.le ? '✓ Ya lo leí' : 'Ya lo leí'}</button>`; };
  g.onclick = e => { const x = e.target.closest('[data-a]'); if (!x) return; alternarLibro(b, x.dataset.a); metrica('lb_guardar:' + x.dataset.a); pinta(); };
  pinta();
  const o = c.querySelector('[data-lbotra]'); if (o) o.onclick = () => { metrica('lb_otro'); const m = otra(); if (m) { lbFicha(c, s, m, otra); c.scrollTop = 0; } };
}
function abrirLibro(b, otra, alCerrar) { metrica('lb_ficha'); abrirHoja(b.t, (c, s) => lbFicha(c, s, b, otra), alCerrar); }
function clicLibros(e) {
  if (!e.target.closest('#sLib')) return false;
  const P = lbPool(); if (!P) return true;
  if (e.target.closest('[data-lbmia]')) { abrirGuardadas('libros'); return true; }
  const g = e.target.closest('[data-lbg]');
  if (g) { e.preventDefault(); const b = P.pool[g.dataset.lbg]; if (b) { const x = libroGuardado(b.id); if (x) { misLibros = misLibros.filter(y => y.id !== b.id); guardarLibros(); toast('Quitado de Mis libros'); } else alternarLibro(b, 'l'); metrica('lb_marcador'); } return true; }
  const ch = e.target.closest('[data-lbl]');
  if (ch) { if (ch.dataset.lbl !== lbLista) { lbLista = ch.dataset.lbl; metrica('lb_lista:' + lbLista); pintarLibros(); const car = $('#sLib .so-car'); if (car) car.scrollLeft = 0; } return true; }
  if (e.target.closest('[data-lbotros]')) { metrica('lb_otros'); lbOtros(P); pintarLibros(); const car = $('#sLib .so-car'); if (car && car.scrollTo) car.scrollTo({ left: 0, behavior: 'smooth' }); return true; }
  if (e.target.closest('[data-lbsor]')) { metrica('lb_sorprende'); const b = lbAlAzar(P); if (b) abrirLibro(b, () => lbAlAzar(P)); return true; }
  const k = e.target.closest('[data-lbk]');
  if (k) { const b = P.pool[k.dataset.lbk]; if (b) abrirLibro(b); return true; }
  return true;
}
let libSel = 'todos';
function guLibros(c, repinta) {
  if (!misLibros.length) { c.innerHTML = `<div class="tl-vacio">${IC.guardar}<b>Aún no guardas libros</b><span>En Social › Libros, toca el marcador de un libro, o en su ficha elige "Leer después" o "Comprar después".</span></div>`; return; }
  const F = { todos: () => true, leer: b => b.l, comprar: b => b.co, leidos: b => b.le };
  const n = k => misLibros.filter(F[k]).length;
  if (libSel !== 'todos' && !n(libSel)) libSel = 'todos';
  const L = misLibros.filter(F[libSel]);
  const tags = b => [b.l ? 'Para leer' : '', b.co ? 'Para comprar' : '', b.le ? 'Leído' : ''].filter(Boolean).join(' · ');
  c.innerHTML = `<div class="cats gu-cats">${[['todos', 'Todos'], ['leer', 'Para leer'], ['comprar', 'Para comprar'], ['leidos', 'Leídos']].filter(([k]) => k === 'todos' || n(k)).map(([k, t]) => `<button data-c="${k}" class="${libSel === k ? 'on' : ''}">${t} <b>${n(k)}</b></button>`).join('')}</div>
    <div class="gu-l">${L.map(b => `<article class="gu ml" data-id="${esc(b.id)}">${portadaLibro(b, 'lb-mini')}<div class="gu-t"><span class="cat" style="--c:${LB_C}">${esc(tags(b))}</span><b>${esc(b.t)}</b><small>${esc(lbMeta(b))}</small><small>Guardado ${esc(hace(b.at))}</small></div><button class="gu-x" aria-label="Quitar de Mis libros">×</button></article>`).join('')}</div>
    <p class="leyenda-c">Se guardan en este navegador (hasta ${LIBRO_MAX}). En la ficha de cada libro eliges leer después, comprar después o marcarlo como leído.</p>`;
  c.querySelectorAll('.gu-cats [data-c]').forEach(x => x.onclick = () => { libSel = x.dataset.c; guLibros(c, repinta); });
  c.querySelectorAll('.ml').forEach(a => a.onclick = e => {
    const b = libroGuardado(a.dataset.id); if (!b) return;
    if (e.target.closest('.gu-x')) { misLibros = misLibros.filter(y => y.id !== b.id); guardarLibros(); toast('Quitado de Mis libros'); repinta(); return; }
    const P = lbPool(), fresco = P && P.pool[b.id];
    abrirLibro(fresco ? { ...b, ...fresco } : b, null, repinta);
  });
}
