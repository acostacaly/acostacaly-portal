/* =========================================================
   v146 · TEMAS_SO DE SOCIAL: cada tema tiene su propia sección, con su dirección (/social/peliculas/, /social/libros/…).
   El scroll de Social sigue siendo la entrada; desde la fila «Explora por tema» y desde el «Ver todo» de cada bloque
   se abre la sección completa del tema, a pantalla completa y con el botón atrás.
   - Películas y series (peliculas.php, datos de TMDB): cartelera de cines en Colombia con clasificación por edad,
     duración y tráiler; próximos estrenos por fecha; lo más popular en cada plataforma; tendencia; mejor calificadas;
     Mi lista. La ficha trae reparto, dirección, tráiler y dónde verla en Colombia.
   - Música, Libros, Recetas, Podcasts, Tendencias y Virales: todo lo de cada tema, con filtros y buscador.
   ========================================================= */
const TEMAS_SO = [
  { id: 'peliculas', n: 'Películas y series', c: '#e50914', e: '🎬', tit: 'Cartelera de cine en Colombia, estrenos y qué ver en plataformas · Hoy' },
  { id: 'musica', n: 'Música', c: '#1db954', e: '🎧', tit: 'Lo que suena hoy en Colombia: top de Spotify y playlists · Hoy' },
  { id: 'libros', n: 'Libros', c: '#f59e0b', e: '📚', tit: 'Libros recomendados con reseñas cortas · Hoy' },
  { id: 'recetas', n: 'Recetas', c: '#ff8a3d', e: '🍲', tit: 'Recetas fáciles paso a paso · Hoy' },
  { id: 'podcasts', n: 'Podcasts', c: '#a855f7', e: '🎙️', tit: 'Podcasts más escuchados en Colombia · Hoy' },
  { id: 'tendencias', n: 'Tendencias', c: '#4cc3ff', e: '🔥', tit: 'Lo más buscado hoy en Colombia y de qué se habla en X · Hoy' },
  { id: 'virales', n: 'Virales', c: '#ff7eb6', e: '✨', tit: 'Virales y redes de hoy en Colombia · Hoy' },
];
const temaDe = id => TEMAS_SO.find(t => t.id === id) || null;
let temaAbierto = null;   // { id, c, s, pinta } mientras la sección está abierta
// Abre la sección del tema. "sub" elige una pestaña de entrada (p. ej. 'prox' en Películas).
function abrirTema(id, sub) {
  const T = temaDe(id); if (!T) return;
  metrica('tema:' + id);
  if (tabActual !== 'p-social') irTab('p-social');
  const titAntes = document.title;
  abrirHoja(T.n, (c, s) => {
    s.classList.add('hoja-tema'); s.style.setProperty('--c', T.c);
    temaAbierto = { id, c, s, sub };
    try { TEMA_PINTA[id](c, s, sub); } catch (e) { fallo(e); c.innerHTML = '<p class="err">No se pudo abrir esta sección. Intenta de nuevo en un momento.</p>'; }
  }, () => { temaAbierto = null; document.title = titAntes; });
  try { history.replaceState(history.state, '', '/social/' + id + '/' + location.search); } catch (e) { fallo(e); }
  document.title = T.tit;
}
// Cuando llegan datos nuevos (redes, libros, recetas, películas), la sección abierta se repinta si los esperaba.
function temaRefresca(id) {
  const t = temaAbierto; if (!t || (id && t.id !== id) || !t.c.isConnected || !t.esperando) return;
  t.esperando = false;
  try { TEMA_PINTA[t.id](t.c, t.s, t.sub); } catch (e) { fallo(e); }
}
const temaEspera = (c, txt) => { if (temaAbierto && temaAbierto.c === c) temaAbierto.esperando = true;
  c.innerHTML = `<div class="tm-esp"><span class="skel"></span><span class="skel"></span><span class="skel"></span><p>${esc(txt || 'Cargando…')}</p></div>`; };
// Fila de temas arriba de Social (y en Más): un botón por sección.
const filaTemas = () => `<div class="tm-fila" id="sTemas"><span>Explora por tema</span><div class="cats">${TEMAS_SO.map(t => `<button data-tema="${t.id}" style="--c:${t.c}"><i aria-hidden="true">${t.e}</i>${esc(t.n)}</button>`).join('')}</div></div>`;
// Enlace grande al final de cada bloque de Social, para entrar a su sección.
const temaIr = (id, txt) => `<button class="tm-ir" data-tema="${id}" style="--c:${(temaDe(id) || {}).c || 'var(--accent)'}"><span>${esc(txt)}</span><i aria-hidden="true">›</i></button>`;
function clicTema(e) { const b = e.target.closest('[data-tema]'); if (!b) return false; metrica('tema_desde:' + (b.closest('.tm-fila') ? 'fila' : 'bloque')); abrirTema(b.dataset.tema, b.dataset.temaSub); return true; }
// Pestañas de una sección (mismo estilo que los filtros de Netflix) y un buscador que filtra mientras escribes.
const tmChips = (lista, act, attr = 'data-tc') => `<div class="cats tm-chips">${lista.map(x => `<button ${attr}="${esc(x.id)}"${x.id === act ? ' class="on"' : ''}>${x.ic ? `<img src="${esc(x.ic)}" alt="" loading="lazy" onerror="this.remove()">` : ''}${esc(x.n)}${x.b ? ` <b>${x.b}</b>` : ''}</button>`).join('')}</div>`;
const tmBuscar = ph => `<label class="tm-bus">${IC.buscar}<input type="search" placeholder="${esc(ph)}" autocomplete="off" enterkeyhint="search"></label>`;
const normal = t => sinTilde(String(t || '').toLowerCase());
function tmFiltra(c, sel) {   // oculta las tarjetas que no tienen lo escrito (en su texto o en data-q)
  const inp = c.querySelector('.tm-bus input'); if (!inp) return;
  inp.oninput = () => { const q = normal(inp.value.trim()); let n = 0;
    c.querySelectorAll(sel).forEach(x => { const ok = !q || normal(x.dataset.q || x.textContent).includes(q); x.hidden = !ok; if (ok) n++; });
    const v = c.querySelector('.tm-nada'); if (v) v.hidden = n > 0; };
}

/* ---------- PELÍCULAS Y SERIES ---------- */
let pelis = null, pelVista = 'cines', pelPlat = 0, pelPlatT = 'pel', pelGen = '';
const pelFichas = new Map();
async function cargarPelis() {
  if (cargarPelis.p) return cargarPelis.p;
  return (cargarPelis.p = (async () => {
    try { const d = await datos('pelis3', 'peliculas.php?v=3', 360); if (d && d.pool) pelis = d; } catch { /* sin señal: queda lo guardado */ }
    cargarPelis.p = null;
    try { temaRefresca('peliculas'); } catch (e) { fallo(e); }
    return pelis;
  })());
}
// Clasificación por edad: Colombia usa T (todos), 7, 12, 15 y 18. Si TMDB no la tiene, viene la de EE. UU. marcada.
function clTxt(cl) { cl = String(cl || '').trim(); if (!cl || /(^|\s)(NR|UR)$/.test(cl)) return ''; if (/^EE\. UU\./.test(cl)) return cl; if (/^(T|TP|ATP|0|G|TV-G|TV-Y)$/i.test(cl)) return 'Todos'; const m = cl.match(/\d+/); return m ? '+' + m[0] : cl; }
function clCls(cl) { const t = clTxt(cl), m = t.match(/\d+/), n = m ? +m[0] : t === 'Todos' ? 0 : -1; return n < 0 ? 'cl-x' : n === 0 ? 'cl-0' : n <= 7 ? 'cl-7' : n <= 13 ? 'cl-12' : n <= 16 ? 'cl-15' : 'cl-18'; }
// Si Colombia no la ha publicado, va la de EE. UU. tal cual (G, PG, PG-13, R), con el color de la edad más parecida.
const clUS = { G: 'cl-0', PG: 'cl-7', 'PG-13': 'cl-12', R: 'cl-18', 'NC-17': 'cl-18', 'TV-Y': 'cl-0', 'TV-Y7': 'cl-7', 'TV-G': 'cl-0', 'TV-PG': 'cl-7', 'TV-14': 'cl-15', 'TV-MA': 'cl-18' };
const clBadge = (cl, cls) => { const t = clTxt(cl); if (!t) return '';
  if (/^EE/.test(t)) { const u = t.replace(/^EE\. UU\.\s*/, ''); return `<span class="pc-cl ${clUS[u] || 'cl-x'} cl-us${cls ? ' ' + cls : ''}" title="Clasificación de EE. UU.">${esc(u)}</span>`; }
  return `<span class="pc-cl ${clCls(cl)}${cls ? ' ' + cls : ''}" title="Clasificación por edad en Colombia">${esc(t)}</span>`; };
const durTxt = m => !m ? '' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
const pelNota = n => n.n ? `★ ${String(n.n).replace('.', ',')}` : '';
const pelFecha = s => { if (!s || !/^\d{4}-\d\d-\d\d/.test(s)) return ''; const d = deYmd(s.slice(0, 10)); return fCorta(d) + (d.getFullYear() !== hoyCO().getFullYear() ? ' ' + d.getFullYear() : ''); };
// Tarjeta de cartel: clasificación arriba a la izquierda, marcador para Mi lista y la calificación abajo.
function pelCard(key, n, o = {}) {
  const meta = o.meta != null ? o.meta : [n.dur ? durTxt(n.dur) : n.y, (n.g || [])[0]].filter(Boolean).join(' · ');
  return `<button class="snf pc" data-pk="${esc(key)}" data-q="${esc(n.t + ' ' + (n.g || []).join(' '))}">
    <span class="snf-img"${n.img ? ` style="background-image:${cssUrl(n.img)}"` : ''}>${marcaPeli(key)}${o.rank ? `<span class="nf-r">${o.rank}</span>` : ''}${clBadge(n.cl)}${o.tipo ? `<em>${esc(n.tipo)}</em>` : ''}${n.n && !o.sinNota ? `<i>${esc(pelNota(n))}</i>` : ''}</span>
    <b>${esc(n.t)}</b><small>${esc(meta)}</small></button>`;
}
const pelGrid = (ks, o = {}) => `<div class="tm-grid">${ks.map((k, i) => pelis.pool[k] ? pelCard(k, pelis.pool[k], { ...o, rank: o.rank ? i + 1 : 0 }) : '').join('')}</div>`;
const pelCiudad = () => (ciudad && ciudad.nombre) || '';
function pelHorarios(n) { return 'https://www.google.com/search?q=' + encodeURIComponent(`horarios ${n.t} cine ${pelCiudad() || 'Colombia'}`); }
function pintaPelis(c, s, sub) {
  if (sub) { pelVista = sub; if (temaAbierto) temaAbierto.sub = ''; }
  if (!pelis) { temaEspera(c, 'Trayendo la cartelera…'); cargarPelis(); return; }
  if (Date.now() - ((store.get('c:pelis3', {}) || {}).t || 0) > 6 * 3600e3) cargarPelis();
  const P = pelis, vistas = [
    { id: 'cines', n: 'En cines', b: P.cines.length || '' }, { id: 'prox', n: 'Próximamente' }, { id: 'plat', n: 'Plataformas' },
    { id: 'tend', n: 'Tendencia' }, { id: 'top', n: 'Mejor calificadas' }, { id: 'mia', n: 'Mi lista', b: misPelis.filter(p => !p.visto).length || '' }];
  if (!vistas.some(v => v.id === pelVista)) pelVista = 'cines';
  const x0 = (c.querySelector('.tm-chips') || {}).scrollLeft || 0;
  c.innerHTML = `${tmChips(vistas, pelVista, 'data-pv')}<div class="tm-v"></div>
    <p class="so-atr">Datos de <a href="https://www.themoviedb.org" target="_blank" rel="noopener">TMDB</a> · disponibilidad en Colombia de JustWatch. Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB.</p>`;
  const ch = c.querySelector('.tm-chips'); if (x0) ch.scrollLeft = x0;
  const v = c.querySelector('.tm-v');
  const pinta = () => {
    if (pelVista === 'cines') {
      const gens = [...P.cines.reduce((m, k) => { (P.pool[k].g || []).forEach(g => m.set(g, (m.get(g) || 0) + 1)); return m; }, new Map())].filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 8);
      if (pelGen && !gens.some(g => g[0] === pelGen)) pelGen = '';
      const ks = P.cines.filter(k => !pelGen || (P.pool[k].g || []).includes(pelGen)), h = P.pool[ks[0]];
      v.innerHTML = `<p class="tm-sub">${plural(P.cines.length, 'película')} en cartelera en Colombia${pelCiudad() ? ` · toca una para ver horarios en ${esc(pelCiudad())}` : ''}</p>
        ${h && h.bg && !pelGen ? `<button class="nf-hero pc-hero" data-pk="${esc(ks[0])}" style="background-image:${cssUrl(h.bg)}">${marcaPeli(ks[0])}<span class="nf-ht"><em>La más popular en cines</em><b>${esc(h.t)}</b><small>${esc([durTxt(h.dur), (h.g || []).join(', '), pelNota(h)].filter(Boolean).join(' · '))}</small>${clBadge(h.cl, 'pc-cl-h')}</span></button>` : ''}
        ${gens.length > 2 ? `<div class="cats tm-gen"><button data-pg=""${!pelGen ? ' class="on"' : ''}>Todas</button>${gens.map(([g]) => `<button data-pg="${esc(g)}"${g === pelGen ? ' class="on"' : ''}>${esc(g)}</button>`).join('')}</div>` : ''}
        ${pelGrid(h && h.bg && !pelGen ? ks.slice(1) : ks)}
        <div class="tm-nota"><b>Clasificación por edad</b><span>${['T', '7', '12', '15', '18'].map(x => clBadge(x)).join('')} Todos, mayores de 7, 12, 15 y 18 años, según la clasificación en Colombia. Si aún no está publicada, sale la de EE. UU. (G, PG, PG-13, R) con un borde punteado.</span></div>`;
    } else if (pelVista === 'prox') {
      const grupos = []; let ult = '';
      P.prox.forEach(k => { const n = P.pool[k], f = (n.fco || n.f || '').slice(0, 10), d = f ? deYmd(f) : null;
        const lunes = d ? ymd(addD(d, -((d.getDay() + 6) % 7))) : 'x';
        if (lunes !== ult) { ult = lunes; grupos.push({ d, ks: [] }); } grupos[grupos.length - 1].ks.push(k); });
      const semTxt = d => { if (!d) return 'Sin fecha'; const l = addD(d, -((d.getDay() + 6) % 7)), hoy = hoyCO(), dif = Math.round((l - addD(hoy, -((hoy.getDay() + 6) % 7))) / 864e5);
        return dif <= 0 ? 'Esta semana' : dif === 7 ? 'La próxima semana' : 'Semana del ' + l.getDate() + ' de ' + l.toLocaleDateString('es-CO', { month: 'long' }); };
      v.innerHTML = !P.prox.length ? '<p class="tm-sub">Aún no hay estrenos anunciados para las próximas semanas.</p>'
        : `<p class="tm-sub">Estrenos anunciados en cines de Colombia</p>${grupos.map(g => `<div class="tl-sec"><h4>${esc(semTxt(g.d))}</h4></div>${pelGrid(g.ks, { meta: null })}`).join('')}`;
      v.querySelectorAll('.pc').forEach(b => { const n = P.pool[b.dataset.pk]; const sm = b.querySelector('small'); if (n && sm) sm.textContent = ['Estreno ' + pelFecha(n.fco || n.f), (n.g || [])[0]].filter(Boolean).join(' · '); });
    } else if (pelVista === 'plat') {
      const L = P.plat || []; if (!L.length) { v.innerHTML = '<p class="tm-sub">No se pudo traer lo de las plataformas. Intenta más tarde.</p>'; return; }
      if (pelPlat >= L.length) pelPlat = 0;
      const p = L[pelPlat], ks = pelPlatT === 'ser' ? p.ser : p.pel;
      v.innerHTML = `${tmChips(L.map((x, i) => ({ id: String(i), n: x.n, ic: x.logo })), String(pelPlat), 'data-pp')}
        <div class="tm-fila2"><p class="tm-sub">Lo más popular en ${esc(p.n)} Colombia</p><div class="seg"><button data-pt="pel"${pelPlatT === 'pel' ? ' class="on"' : ''}>Películas</button><button data-pt="ser"${pelPlatT === 'ser' ? ' class="on"' : ''}>Series</button></div></div>
        ${ks.length ? pelGrid(ks, { meta: null, rank: 1 }) : '<p class="tm-sub">Sin datos en este momento.</p>'}`;
      v.querySelectorAll('.pc').forEach(b => { const n = P.pool[b.dataset.pk], sm = b.querySelector('small'); if (n && sm) sm.textContent = [n.y, (n.g || [])[0]].filter(Boolean).join(' · '); });
    } else if (pelVista === 'tend') {
      v.innerHTML = `<p class="tm-sub">Lo que más se está viendo esta semana en el mundo</p>${pelGrid(P.tend || [], { tipo: 1, rank: 1, meta: null })}`;
      v.querySelectorAll('.pc').forEach(b => { const n = P.pool[b.dataset.pk], sm = b.querySelector('small'); if (n && sm) sm.textContent = [n.y, (n.g || [])[0]].filter(Boolean).join(' · '); });
    } else if (pelVista === 'top') {
      v.innerHTML = `<p class="tm-sub">Las mejor calificadas por el público de TMDB, con muchos votos</p>${pelGrid(P.top || [], { tipo: 1, rank: 1, meta: null })}`;
      v.querySelectorAll('.pc').forEach(b => { const n = P.pool[b.dataset.pk], sm = b.querySelector('small'); if (n && sm) sm.textContent = [n.y, n.v ? nf(n.v, 0) + ' votos' : ''].filter(Boolean).join(' · '); });
    } else {
      const repinta = () => { guPelis(v, repinta); };
      repinta();
    }
  };
  pinta();
  c.onclick = e => {
    const pv = e.target.closest('[data-pv]'); if (pv) { if (pv.dataset.pv !== pelVista) { pelVista = pv.dataset.pv; metrica('pel_vista:' + pelVista); c.querySelectorAll('[data-pv]').forEach(b => b.classList.toggle('on', b === pv)); pinta(); } return; }
    const pg = e.target.closest('[data-pg]'); if (pg) { pelGen = pg.dataset.pg; metrica('pel_genero'); pinta(); return; }
    const pp = e.target.closest('[data-pp]'); if (pp) { const x = (v.querySelector('.tm-chips') || {}).scrollLeft || 0; pelPlat = +pp.dataset.pp; metrica('pel_plat:' + ((P.plat[pelPlat] || {}).n || '')); pinta(); const nc = v.querySelector('.tm-chips'); if (nc) nc.scrollLeft = x; return; }
    const pt = e.target.closest('[data-pt]'); if (pt) { pelPlatT = pt.dataset.pt; pinta(); return; }
    const g = e.target.closest('[data-nfg]'); if (g) { e.preventDefault(); const n = P.pool[g.dataset.nfg]; if (n) { alternarPeli(n); metrica('pel_guardar'); } return; }
    const b = e.target.closest('[data-pk]'); if (b) { const n = P.pool[b.dataset.pk]; if (n) abrirPeli(n, pelVista); }
  };
}
function abrirPeli(n, desde) { metrica('pel_ficha:' + (desde || '')); abrirHoja(n.t, (c, s) => pelFicha(c, s, n, null, desde)); }
async function fichaTMDB(n) {
  const k = clavePeli(n); if (pelFichas.has(k)) return pelFichas.get(k);
  try { const d = await getJSON('peliculas.php?f=' + encodeURIComponent(k), 15000); if (d && d.id) { pelFichas.set(k, d); return d; } } catch { /* sin señal o sin clave: queda la ficha básica */ }
  return null;
}
// Ficha completa: arranca con lo que ya se sabe y se completa con la de TMDB (reparto, tráiler, dónde verla).
function pelFicha(c, s, n, otra, desde) {
  try { nfVistos.add(clavePeli(n)); } catch (e) { fallo(e); }
  const h2 = s && s.querySelector('.hoja-top h2'); if (h2) h2.textContent = n.t;
  const pinta = (d, cargando) => {
    const x = { ...n, ...(d || {}) }, enCines = pelis && pelis.cines.includes(clavePeli(n)), prox = pelis && pelis.prox.includes(clavePeli(n));
    const meta = [x.y, x.k === 'tv' ? (x.temp ? plural(x.temp, 'temporada') : '') : durTxt(x.dur), (x.g || []).join(', ')].filter(Boolean).join(' · ');
    const D = x.donde || {}, prov = (t, l) => l && l.length ? `<div class="pf-dv"><small>${t}</small><div>${l.map(p => `<span class="pf-pr">${p.logo ? `<img src="${esc(p.logo)}" alt="" loading="lazy" onerror="this.remove()">` : ''}${esc(p.n)}</span>`).join('')}</div></div>` : '';
    const cl = clTxt(x.cl);
    c.innerHTML = `${x.bg || x.tr ? `<div class="pf-bg${x.tr ? ' tr' : ''}" ${x.tr ? `data-tr="${esc(x.tr)}" role="button" aria-label="Ver tráiler"` : ''} style="background-image:${x.bg ? cssUrl(x.bg) : 'none'}">${x.tr ? '<span class="pf-play"><i>▶</i>Ver tráiler</span>' : ''}</div>` : ''}
      <div class="nf-f pf-f">${x.img ? `<img src="${esc(x.img)}" alt="">` : ''}<div><span class="cat" style="--c:#e50914">${esc(enCines ? 'En cines' : prox ? 'Próximo estreno' : x.tipo || '')}</span><h3>${esc(x.t)}</h3>${x.ot && x.ot !== x.t ? `<small class="pf-ot">${esc(x.ot)}</small>` : ''}<small>${esc(meta)}</small>
        <div class="pf-ch">${cl ? clBadge(x.cl) + (/^EE/.test(cl) ? '<small class="pf-us">clasificación de EE. UU.</small>' : '') : ''}${x.n ? `<span class="pf-n">${esc(pelNota(x))}${x.v ? `<small>${nf(x.v, 0)} votos</small>` : ''}</span>` : ''}</div></div></div>
      ${x.tag ? `<p class="pf-tag">${esc(x.tag)}</p>` : ''}
      ${x.sin ? `<p>${esc(x.sin)}</p>` : cargando ? '<span class="skel" style="height:60px;margin:8px 0"></span>' : ''}
      <div class="mi-g" data-pgf></div>
      ${enCines ? `<div class="pf-cine"><b>En cartelera en Colombia</b><span>Mira funciones y salas cerca de ti${pelCiudad() ? ' en ' + esc(pelCiudad()) : ''}.</span><a class="btn pri" href="${esc(pelHorarios(x))}" target="_blank" rel="noopener">Ver horarios ↗</a></div>` : ''}
      ${prox ? `<div class="pf-cine"><b>Estreno en Colombia: ${esc(pelFecha(x.fco || x.f))}</b><span>Guárdala en Mi lista para no olvidarla.</span></div>` : ''}
      ${D.sus || D.alq || D.com ? `<h4 class="rc-h">Dónde verla en Colombia</h4>${prov('Incluida en', D.sus)}${prov('Alquiler', D.alq)}${prov('Compra', D.com)}` : ''}
      ${(x.rep || []).length ? `<h4 class="rc-h">Reparto</h4><div class="so-car pf-rep">${x.rep.map(r => `<span class="pf-a"><span class="pf-ai"${r.img ? ` style="background-image:${cssUrl(r.img)}"` : ''}>${r.img ? '' : esc(r.n.charAt(0))}</span><b>${esc(r.n)}</b><small>${esc(r.p || '')}</small></span>`).join('')}</div>` : cargando ? '<span class="skel" style="height:110px;margin:10px 0"></span>' : ''}
      ${(x.dir || []).length ? `<p class="pf-dir"><small>${x.k === 'tv' ? 'Creada por' : 'Dirección'}</small> ${esc(x.dir.join(', '))}</p>` : ''}
      <div class="pie">${desde === 'netflix' ? `<a class="btn pri" href="https://www.netflix.com/search?q=${encodeURIComponent(x.t)}" target="_blank" rel="noopener">Buscar en Netflix ↗</a>` : ''}${otra ? '<button class="btn" data-pfotra>Otra sugerencia ↻</button>' : ''}<button class="btn" data-pfcomp>Compartir</button><a class="btn" href="https://www.themoviedb.org/${encodeURIComponent(x.k)}/${encodeURIComponent(x.id)}" target="_blank" rel="noopener">Ficha en TMDB ↗</a></div>`;
    fichaPeliGuardar(c.querySelector('[data-pgf]'), n);
    const car = c.querySelector('.pf-rep'); if (car) marcarDesliza(car);
  };
  pinta(pelFichas.get(clavePeli(n)), !pelFichas.has(clavePeli(n)));
  if (!pelFichas.has(clavePeli(n))) fichaTMDB(n).then(d => { if (c.isConnected && c.dataset.pfk === clavePeli(n)) pinta(d, false); });
  c.dataset.pfk = clavePeli(n);
  c.onclick = e => {
    const t = e.target.closest('[data-tr]');
    if (t) { metrica('pel_trailer'); t.outerHTML = `<div class="pf-yt"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(t.dataset.tr)}?autoplay=1&rel=0&playsinline=1" title="Tráiler" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`; return; }
    if (e.target.closest('[data-pfcomp]')) { compartirTodo({ titulo: n.t, texto: `${n.t}${n.y ? ' (' + n.y + ')' : ''}: mírala en Hoy.`, url: location.origin + '/social/peliculas/', origen: 'pelicula' }); return; }
    if (e.target.closest('[data-pfotra]')) { metrica('nf_otra'); const m = otra(); if (m) { pelFicha(c, s, m, otra, desde); c.scrollTop = 0; } }
  };
}
// Bloque de cartelera para el scroll de Social y del inicio: la de más público, grande, y las demás en fila.
function htmlCines(dataAttr, accion) {
  if (!pelis || (pelis.cines || []).length < 4) return '';
  const ks = pelis.cines.slice(0, 10), h = pelis.pool[ks[0]];
  return `<button class="fd-nf pc-fd" ${dataAttr}="${accion(ks[0])}" style="background-image:${h.bg ? cssUrl(h.bg) + ',' : ''}linear-gradient(135deg,#e50914,#3a0a0d)"><span><em>En cines · ${esc([durTxt(h.dur), (h.g || [])[0]].filter(Boolean).join(' · '))}</em><b>${esc(h.t)}</b><small>${esc([clTxt(h.cl) ? 'Clasificación ' + clTxt(h.cl).replace(/^EE\. UU\.\s*/, '') : '', pelNota(h)].filter(Boolean).join(' · '))}</small>${h.sin ? `<i>${esc(recorta(h.sin, 120))}</i>` : ''}</span></button>
    <div class="so-car so-nf">${ks.slice(1).map(k => { const n = pelis.pool[k]; return `<button class="snf" ${dataAttr}="${accion(k)}"><span class="snf-img"${n.img ? ` style="background-image:${cssUrl(n.img)}"` : ''}>${clBadge(n.cl)}${n.n ? `<i>${esc(pelNota(n))}</i>` : ''}</span><b>${esc(n.t)}</b><small>${esc([durTxt(n.dur), (n.g || [])[0]].filter(Boolean).join(' · '))}</small></button>`; }).join('')}</div>`;
}

/* ---------- MÚSICA ---------- */
function pintaMusica(c) {
  const S = social || {}, M = S.musica || [], PL = S.playlists || [], Y = S.yt || [];
  if (!M.length && !PL.length) { temaEspera(c, 'Trayendo lo que suena…'); return; }
  c.innerHTML = `${M.length ? `<div class="so-h"><h3>Top ${M.length} Colombia</h3><span>Spotify · hoy</span></div>
      <ol class="tm-mus">${M.map((m, i) => `<li><button data-mt="${i}"><span class="tm-mi"${m.img ? ` style="background-image:${cssUrl(m.img)}"` : ''}></span><em>${m.p || i + 1}</em><span><b>${esc(m.t)}</b><small>${esc(m.a)}</small></span><i aria-hidden="true">▶</i></button></li>`).join('')}</ol>` : ''}
    ${PL.length ? `<div class="so-h"><h3>Playlists</h3><span>para cada momento</span></div><div class="tm-grid tm-gpl">${PL.map((p, i) => `<button class="sc" data-mp="${i}"><span class="sc-img"${p.img ? ` style="background-image:${cssUrl(p.img)}"` : ''}><em>${esc(p.g || 'Spotify')}</em><i>▶</i></span><b>${esc(p.t)}</b><small>Escuchar aquí</small></button>`).join('')}</div>` : ''}
    ${Y.length ? `<div class="so-h"><h3>En tendencia en YouTube</h3><span>Colombia</span></div><div class="tm-grid tm-gyt">${Y.map(v => `<a class="sy" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener"><span class="sy-img" style="background-image:url('https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg')"><i>▶</i></span><b>${esc(recorta(v.t, 80))}</b></a>`).join('')}</div>` : ''}
    <p class="so-atr">Top diario de Spotify Colombia (kworb.net) y tendencias de YouTube. Sin sesión en Spotify se escuchan avances de 30 segundos.</p>`;
  c.onclick = e => {
    const t = e.target.closest('[data-mt]'); if (t) { const m = M[+t.dataset.mt]; if (!m) return; metrica('tema_musica_cancion');
      abrirHoja(m.t, cc => { cc.innerHTML = `<iframe class="sp-emb sp-track" src="https://open.spotify.com/embed/track/${encodeURIComponent(m.id)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
        <p class="tm-sub" style="margin-top:12px">#${m.p} hoy en Colombia · ${esc(m.a)}</p><div class="pie" style="margin-top:12px"><a class="btn pri" href="https://open.spotify.com/track/${encodeURIComponent(m.id)}" target="_blank" rel="noopener">Abrir en Spotify ↗</a><a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.t + ' ' + m.a)}" target="_blank" rel="noopener">Buscar en YouTube ↗</a></div>`; }); return; }
    const p = e.target.closest('[data-mp]'); if (p) { const x = PL[+p.dataset.mp]; if (!x) return; metrica('tema_musica_playlist');
      abrirHoja(x.t, cc => { cc.innerHTML = `<iframe class="sp-emb" src="https://open.spotify.com/embed/playlist/${encodeURIComponent(x.id)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe><p class="faint" style="font-size:13px;margin-top:10px"><a href="https://open.spotify.com/playlist/${encodeURIComponent(x.id)}" target="_blank" rel="noopener" style="color:var(--a3)">Abrir en Spotify ↗</a></p>`; }); }
  };
}

/* ---------- LIBROS ---------- */
let tmLib = 'todos';
function pintaLibros(c) {
  const P = lbPool(); if (!P) { temaEspera(c, 'Trayendo los libros…'); cargarLibros(); return; }
  const chips = [{ id: 'todos', n: 'Todos', b: Object.keys(P.pool).length }].concat(P.listas.map(l => ({ id: l.id, n: l.n, b: l.k.length }))).concat(misLibros.length ? [{ id: 'mios', n: 'Mis libros', b: misLibros.length }] : []);
  if (!chips.some(x => x.id === tmLib)) tmLib = 'todos';
  const pinta = () => {
    const v = c.querySelector('.tm-v');
    if (tmLib === 'mios') { const repinta = () => guLibros(v, repinta); repinta(); return; }
    const l = P.listas.find(x => x.id === tmLib), ks = tmLib === 'todos' ? Object.keys(P.pool).sort((a, b) => P.pool[a].t.localeCompare(P.pool[b].t, 'es')) : l ? l.k : [];
    v.innerHTML = `<div class="tm-grid tm-glb">${ks.map(k => { const b = P.pool[k]; return `<button class="slb" data-lbk="${esc(k)}" data-q="${esc(b.t + ' ' + (b.a || ''))}">${portadaLibro(b)}${marcaLibro(k)}<b>${esc(b.t)}</b><small>${esc(b.a || '')}</small></button>`; }).join('')}</div><p class="tm-nada" hidden>No hay libros con ese nombre o autor.</p>`;
    tmFiltra(c, '.tm-glb .slb');
    const inp = c.querySelector('.tm-bus input'); if (inp && inp.value) inp.oninput();
  };
  c.innerHTML = `${tmBuscar('Busca por título o autor')}${tmChips(chips, tmLib, 'data-lt')}<div class="tm-v"></div><p class="so-atr">Reseñas cortas del portal Hoy. Portadas de <a href="https://openlibrary.org" target="_blank" rel="noopener">Open Library</a>.</p>`;
  pinta();
  c.onclick = e => {
    const t = e.target.closest('[data-lt]'); if (t) { tmLib = t.dataset.lt; c.querySelectorAll('[data-lt]').forEach(b => b.classList.toggle('on', b === t)); metrica('tema_libros:' + tmLib); pinta(); return; }
    if (tmLib === 'mios') return;
    const g = e.target.closest('[data-lbg]'); if (g) { e.preventDefault(); const b = P.pool[g.dataset.lbg]; if (b) { if (libroGuardado(b.id)) { misLibros = misLibros.filter(y => y.id !== b.id); guardarLibros(); toast('Quitado de Mis libros'); } else alternarLibro(b, 'l'); } return; }
    const k = e.target.closest('[data-lbk]'); if (k) { const b = P.pool[k.dataset.lbk]; if (b) abrirLibro(b); }
  };
}

/* ---------- RECETAS (con Mis recetas guardadas) ---------- */
let tmRec = 'todas';
function pintaRecetas(c) {
  const P = rcPool(); if (!P) { temaEspera(c, 'Trayendo las recetas…'); cargarRecetas(); return; }
  const chips = [{ id: 'todas', n: 'Todas', b: Object.keys(P.pool).length }].concat(P.listas.map(l => ({ id: l.id, n: l.n, b: l.k.length }))).concat(misRecetas.length ? [{ id: 'mias', n: 'Mis recetas', b: misRecetas.length }] : []);
  if (!chips.some(x => x.id === tmRec)) tmRec = 'todas';
  const pinta = () => {
    const v = c.querySelector('.tm-v');
    if (tmRec === 'mias') { const repinta = () => guRecetas(v, repinta); repinta(); return; }
    const l = P.listas.find(x => x.id === tmRec), ks = tmRec === 'todas' ? Object.keys(P.pool) : l ? l.k : [];
    v.innerHTML = `<div class="tm-grid tm-grc">${ks.map(k => { const r = P.pool[k]; return `<button class="src" data-rck="${esc(k)}" data-q="${esc(r.t + ' ' + (r.i || []).join(' '))}">${rcFoto(r)}${marcaReceta(k)}<b>${esc(r.t)}</b><small>${esc([rcTiempo(r.m), r.r].filter(Boolean).join(' · '))}</small></button>`; }).join('')}</div><p class="tm-nada" hidden>Ninguna receta tiene eso. Prueba con un ingrediente (pollo, arroz, maduro…).</p>`;
    tmFiltra(c, '.tm-grc .src');
    const inp = c.querySelector('.tm-bus input'); if (inp && inp.value) inp.oninput();
  };
  c.innerHTML = `${tmBuscar('Busca por plato o ingrediente')}${tmChips(chips, tmRec, 'data-rt')}<div class="tm-v"></div><p class="so-atr">Recetas del portal Hoy. Fotos de los platos: <a href="https://es.wikipedia.org" target="_blank" rel="noopener">Wikipedia</a> (Wikimedia Commons).</p>`;
  pinta();
  c.onclick = e => {
    const t = e.target.closest('[data-rt]'); if (t) { tmRec = t.dataset.rt; c.querySelectorAll('[data-rt]').forEach(b => b.classList.toggle('on', b === t)); metrica('tema_recetas:' + tmRec); pinta(); return; }
    if (tmRec === 'mias') return;
    const g = e.target.closest('[data-rcg]'); if (g) { e.preventDefault(); const r = P.pool[g.dataset.rcg]; if (r) alternarReceta(r); return; }
    const k = e.target.closest('[data-rck]'); if (k) { const r = P.pool[k.dataset.rck]; if (r) abrirReceta(r, null, 'tema_receta'); }
  };
}
// Mis recetas: se guardan en este navegador (como los libros y las películas).
const RECETA_MAX = 200;
const recetaGuardada = id => misRecetas.find(r => r.id === id) || null;
const marcaReceta = id => { const g = recetaGuardada(id); return `<span class="mk-g${g ? ' on' : ''}" data-rcg="${esc(id)}" role="button" aria-label="${g ? 'Quitar de Mis recetas' : 'Guardar receta'}">${g ? IC.guardado : IC.guardar}</span>`; };
function guardarRecetas() {
  store.set('misRecetas', misRecetas);
  try { pintarBtnGuardadas(); $$('[data-rcg]').forEach(m => { const g = recetaGuardada(m.dataset.rcg); m.classList.toggle('on', !!g); m.innerHTML = g ? IC.guardado : IC.guardar; m.setAttribute('aria-label', g ? 'Quitar de Mis recetas' : 'Guardar receta'); }); } catch (e) { fallo(e); }
}
function alternarReceta(r) {
  const ya = recetaGuardada(r.id);
  if (ya) misRecetas = misRecetas.filter(x => x.id !== r.id);
  else misRecetas = [{ id: r.id, t: r.t, img: r.img || '', e: r.e || '', m: r.m || 0, r: r.r || '', c: (r.c || []).slice(0, 2), at: Date.now() }, ...misRecetas].slice(0, RECETA_MAX);
  guardarRecetas(); metrica(ya ? 'rc_quitar' : 'rc_guardar');
  toast(ya ? 'Quitada de Mis recetas' : 'En Mis recetas · la encuentras en Guardados');
  return !ya;
}
function fichaRecetaGuardar(el, r) {
  if (!el) return;
  const pinta = () => { const g = recetaGuardada(r.id); el.innerHTML = `<button class="btn mi-b${g ? ' on' : ''}" data-a="g">${g ? IC.guardado + 'En Mis recetas' : IC.guardar + 'Guardar receta'}</button>`; };
  el.onclick = e => { if (e.target.closest('[data-a]')) { alternarReceta(r); pinta(); } };
  pinta();
}
function guRecetas(c, repinta) {
  if (!misRecetas.length) { c.innerHTML = `<div class="tl-vacio">${IC.guardar}<b>Aún no guardas recetas</b><span>En Social › Recetas, toca el marcador de una receta o "Guardar receta" en su ficha y aparecerá aquí.</span></div>`; return; }
  const P = rcPool();
  c.innerHTML = `<div class="gu-l">${misRecetas.map(x => { const r = (P && P.pool[x.id]) || x; return `<article class="gu mr" data-id="${esc(x.id)}">${rcFoto({ ...x, ...r }, 'rc-mini')}<div class="gu-t"><span class="cat" style="--c:${RC_C}">${esc(P ? rcCat(P, r) : 'Receta')}</span><b>${esc(r.t)}</b><small>${esc([rcTiempo(r.m), r.r].filter(Boolean).join(' · '))}</small><small>Guardada ${esc(hace(x.at))}</small></div><button class="gu-x" aria-label="Quitar de Mis recetas">×</button></article>`; }).join('')}</div>
    <p class="leyenda-c">Se guardan en este navegador (hasta ${RECETA_MAX}).</p>`;
  c.querySelectorAll('.mr').forEach(a => a.onclick = e => {
    const x = recetaGuardada(a.dataset.id); if (!x) return;
    if (e.target.closest('.gu-x')) { alternarReceta(x); repinta(); return; }
    const P2 = rcPool(), r = P2 && P2.pool[x.id];
    if (r) abrirHoja(r.t, (cc, s) => rcFicha(cc, s, r), repinta); else toast('Esta receta ya no está en la lista');
  });
}

/* ---------- PODCASTS ---------- */
let tmPod = '';
function pintaPodcasts(c) {
  const p = podDatos(social || {}); if (!p) { temaEspera(c, 'Trayendo los podcasts…'); return; }
  if (!p.listas.some(l => l.id === tmPod)) tmPod = p.listas[0].id;
  const pinta = () => {
    const l = p.listas.find(x => x.id === tmPod), num = podRank(tmPod), v = c.querySelector('.tm-v');
    v.innerHTML = `<p class="tm-sub">${esc(cap(l.d || l.n))}</p><div class="tm-grid tm-gpod">${l.k.filter(k => p.pool[k]).map((k, i) => `<button class="spod" data-podk="${esc(k)}" data-q="${esc(p.pool[k].t + ' ' + (p.pool[k].a || ''))}">${podTarjeta(p, k, i, num)}</button>`).join('')}</div><p class="tm-nada" hidden>No hay podcasts con ese nombre.</p>`;
    tmFiltra(c, '.tm-gpod .spod'); const inp = c.querySelector('.tm-bus input'); if (inp && inp.value) inp.oninput();
  };
  c.innerHTML = `${tmBuscar('Busca un podcast')}${tmChips(p.listas.map(l => ({ id: l.id, n: l.n })), tmPod, 'data-pdl')}<div class="tm-v"></div><p class="so-atr">Según los rankings públicos de Spotify y Apple Podcasts en Colombia.</p>`;
  pinta();
  c.onclick = e => {
    const t = e.target.closest('[data-pdl]'); if (t) { tmPod = t.dataset.pdl; c.querySelectorAll('[data-pdl]').forEach(b => b.classList.toggle('on', b === t)); metrica('tema_pod:' + tmPod); pinta(); return; }
    const b = e.target.closest('[data-podk]'); if (b) abrirPodcast(p, b.dataset.podk, 'tema_podcast');
  };
}

/* ---------- TENDENCIAS ---------- */
function pintaTendencias(c) {
  const S = social || {}, G = S.google || [], X = (S.x || []).filter(x => x.t && x.t.length < 50);
  if (!G.length && !X.length) { temaEspera(c, 'Trayendo las tendencias…'); return; }
  c.innerHTML = `${G.length ? `<div class="so-h"><h3>Lo más buscado en Google</h3><span>Colombia · hoy</span></div>
      <div class="tm-tg">${G.map((g, i) => { const n = (g.n || []).filter(y => y.t && !PROMO.test(y.t))[0], img = g.img || ((g.n || []).find(y => y.img) || {}).img;
        return `<button class="tm-t" data-tg="${i}"><em>${i + 1}</em>${img ? `<span class="tm-ti" style="background-image:${cssUrl(img)}"></span>` : ''}<span><b>${esc(cap(g.q))}</b>${n ? `<small><i>Por qué:</i> ${esc(recorta(n.t, 110))}</small>` : ''}${g.tr ? `<small class="tm-tr">${esc(fmtTr(g.tr))}+ búsquedas</small>` : ''}</span></button>`; }).join('')}</div>` : ''}
    ${X.length ? `<div class="so-h"><h3>De qué se habla en X</h3><span>Colombia · última hora</span></div><div class="so-x">${X.map(x => `<a href="https://x.com/search?q=${encodeURIComponent(x.t)}" target="_blank" rel="noopener"><b>${esc(x.t)}</b>${x.n ? `<small>${esc(fmtN(x.n))}</small>` : ''}</a>`).join('')}</div>` : ''}
    <p class="so-atr">Google Trends (Colombia) y trends24.in. Se actualiza cada 20 minutos.</p>`;
  c.onclick = e => { const b = e.target.closest('[data-tg]'); if (!b) return; const g = G[+b.dataset.tg]; metrica('tema_tend');
    const t = porQueItems().find(x => x.g === g), l = notasTrend(g).filter(y => !PROMO.test(y.title)); if (t && t.propia) l.unshift(t.propia); if (l.length) abrirLector(l[0], l, 0); };
}

/* ---------- VIRALES ---------- */
function pintaVirales(c) {
  const V = virales(40);
  if (!V.length) { temaEspera(c, 'Trayendo lo viral…'); return; }
  c.innerHTML = `<p class="tm-sub">Lo más reciente de los medios de entretenimiento y redes</p><div class="tm-gvir">${V.map((x, i) => `<button class="sv" data-vi="${i}" style="background-image:${cssUrl(x.image)}"><span class="sv-t"><small>${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</small><b>${esc(recorta(x.title, 110))}</b></span></button>`).join('')}</div>`;
  c.onclick = e => { const b = e.target.closest('[data-vi]'); if (b) { metrica('tema_viral'); abrirLector(V[+b.dataset.vi], V, +b.dataset.vi); } };
}

const TEMA_PINTA = { peliculas: pintaPelis, musica: pintaMusica, libros: pintaLibros, recetas: pintaRecetas, podcasts: pintaPodcasts, tendencias: pintaTendencias, virales: pintaVirales };
// /social/peliculas/ y las demás direcciones de tema abren su sección al cargar.
if (window.HOY_TEMA && temaDe(window.HOY_TEMA)) setTimeout(() => { try { abrirTema(window.HOY_TEMA); } catch (e) { fallo(e); } }, 0);
