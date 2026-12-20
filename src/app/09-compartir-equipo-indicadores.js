/* =========================================================
   v8 · TANDA 2: compartir, lo más contado, mi equipo, resumen del día,
   indicadores de Colombia
   ========================================================= */
// ---------- compartir: menú del teléfono (Instagram, WhatsApp, Telegram, Facebook…) y, si no existe, un menú propio ----------
async function compartirTodo({ titulo = '', texto = '', url = '', archivo = null, origen = 'general' }) {
  metrica('compartir:' + origen);
  const datosC = { title: titulo || 'Hoy.', text: texto, ...(url ? { url } : {}) };
  if (archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) { try { await navigator.share({ files: [archivo], text: texto }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  if (!archivo && navigator.share) { try { await navigator.share(datosC); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const todo = [texto, url].filter(Boolean).join('\n'), q = encodeURIComponent(todo), u = encodeURIComponent(url || location.origin);
  const ops = [['WhatsApp', 'https://wa.me/?text=' + q], ['Telegram', `https://t.me/share/url?url=${u}&text=${encodeURIComponent(texto)}`], ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + u],
    ['X', `https://x.com/intent/post?text=${encodeURIComponent(texto)}&url=${u}`], ['Correo', `mailto:?subject=${encodeURIComponent(titulo || 'Te comparto esto')}&body=${q}`]];
  abrirHoja('Compartir', c => {
    c.innerHTML = `<div class="comp">${archivo ? `<button class="comp-b" data-desc>Descargar imagen<small>para subirla a Instagram u otra red</small></button>` : ''}
      ${ops.map(([n, h]) => `<a class="comp-b" href="${esc(h)}" target="_blank" rel="noopener">${n}</a>`).join('')}<button class="comp-b" data-cop>Copiar ${url ? 'enlace' : 'texto'}</button></div>`;
    c.onclick = e => {
      if (e.target.closest('[data-cop]')) copiar(url || todo);
      if (e.target.closest('[data-desc]')) { const a = document.createElement('a'); a.href = URL.createObjectURL(archivo); a.download = archivo.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Imagen descargada'); }
    };
  });
}
// Imagen vertical (formato historia) con el titular, para Instagram, WhatsApp Estados, etc.
async function imagenHistoria({ etiqueta, titulo, pie, sub }) {
  const w = 1080, h = 1920, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#0b1424'); f.addColorStop(.55, '#11243a'); f.addColorStop(1, '#2a1630'); g.fillStyle = f; g.fillRect(0, 0, w, h);
  const luz = (x, y, r, col) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };
  luz(w * .15, h * .12, w * .8, 'rgba(52,224,180,.35)'); luz(w * .9, h * .85, w * .9, 'rgba(255,71,87,.28)');
  const pad = 96; g.textAlign = 'left';
  let fs = 82; const lin = () => { g.font = `600 ${fs}px Georgia, 'Times New Roman', serif`; const o = []; let cur = ''; for (const p of titulo.split(' ')) { const t = cur ? cur + ' ' + p : p; if (g.measureText(t).width > w - pad * 2 && cur) { o.push(cur); cur = p; } else cur = t; } if (cur) o.push(cur); return o; };
  let L = lin(); while (L.length * fs * 1.22 > 900 && fs > 48) { fs -= 4; L = lin(); }
  const bloque = 60 + L.length * fs * 1.22 + 150, y0 = Math.max(260, (h - bloque) / 2 - 80);   // el bloque de texto va centrado
  g.fillStyle = '#34e0b4'; g.font = '700 38px system-ui, sans-serif'; g.fillText(etiqueta.toUpperCase(), pad, y0);
  g.fillStyle = '#fff'; g.font = `600 ${fs}px Georgia, 'Times New Roman', serif`; L.forEach((t, i) => g.fillText(t, pad, y0 + 60 + i * fs * 1.22 + fs * .85));
  g.fillStyle = '#34e0b4'; g.fillRect(pad, y0 + 60 + L.length * fs * 1.22 + 40, 90, 6);
  const yb = y0 + 60 + L.length * fs * 1.22 + 110; g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '500 40px system-ui, sans-serif'; g.fillText(pie, pad, yb);
  if (sub) { g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '400 34px system-ui, sans-serif'; g.fillText(sub, pad, yb + 56); }
  g.fillStyle = '#fff'; g.font = '600 64px Georgia, serif'; g.fillText('Hoy', pad, h - 170); g.fillStyle = '#34e0b4'; g.fillText('.', pad + g.measureText('Hoy').width, h - 170);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '400 34px system-ui, sans-serif'; g.fillText(location.host + '  ·  lo importante del día', pad, h - 110);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  return new File([blob], 'hoy-historia.jpg', { type: 'image/jpeg' });
}
// ---------- compartir por WhatsApp (botón directo) ----------
const IC_WA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.8.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>';
function porWhatsApp(texto) { metrica('compartir_wa'); window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener'); }

// ---------- lo que todos están contando ----------
const STOP = new Set('para como pero porque cuando donde desde hasta entre sobre tras ante contra este esta estos estas ese esa esos esas aquel otro otra otros otras todo toda todos todas cada mismo misma solo tambien ademas aunque segun mientras luego antes despues ahora hace tiene tienen tuvo habia haber sera seria puede pueden dijo dice dicen tras durante sera fueron estan esta estar sido siendo cual cuales quien quienes cuanto mucho mucha muchos muchas poco pocos menos mayor nueva nuevo nuevas nuevos primer primera ultimo ultima años anos dias horas semana millones parte caso casos video fotos asi esto eso alli aqui este'.split(' '));
// Palabras de relleno en titulares (raíces de 6 letras): no sirven para saber si dos notas hablan de lo mismo.
const raiz6 = w => w.length > 6 ? w.slice(0, 6) : w;
const GEN = new Set('fecha hora horas partid result video videos canal vivo minuto ultima ultimo nuevo nueva nuevos polemi asegur afirma afirmo segun tras cuando donde porque sobre entre ademas colomb mundo pais dias anos millon quien quienes moment conozca revela revelo habla hablo dijo esto estos estas otra otro despue antes mientr durant contra hasta desde tiene tienen sera seran puede pueden hacer hecho caso casos parte gente'.split(' ').map(raiz6));
const fichas = t => new Set(sinTilde(t || '').replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w)).map(raiz6).filter(w => !GEN.has(w)));
const MEDIOS_COL = new Set(['vanguardia', 'pubnoti', 'minutotreinta', 'occidente', 'radional', 'colombneg', 'ascol', 'heraldodep', 'vanguardiadep', 'pubdep', 'eltiempo', 'semana', 'espectador', 'caracoltv', 'rcn', 'blu', 'nuevosiglo', 'caracolradio', 'colombiano', 'heraldo', 'elpaiscali', 'infobaecol', 'silla', 'orillas', 'larepublica', 'portafolio', 'valora', 'semanaeco', 'eltiempodep', 'eltdepfut', 'semanadep', 'tiempotec', 'tecnosfera', 'eltiemposalud', 'eltentret', 'eltcine', 'semgente', 'heraldotend', 'minuentre']);
let grupos = [], grupoDe = new Map();
function agrupar() {
  grupos = []; grupoDe = new Map();
  const lim = Date.now() - 30 * 3600e3;
  const notas = todasNotas.filter(x => x.title && x.date && x.date > lim && x.cat !== 'social').sort((a, b) => b.date - a.date);
  for (const x of notas) {
    // Se compara el titular y, como apoyo, el arranque del resumen (nombres, lugares, cifras).
    const ft = fichas(x.title); if (ft.size < 2) continue;
    const fa = new Set([...ft, ...fichas((x.summary || '').slice(0, 180))]);
    let mejor = null, mj = 0;
    for (const g of grupos) {
      let st = 0, so = 0; ft.forEach(w => { if (g.ft.has(w)) st++; }); fa.forEach(w => { if (g.fa.has(w)) so++; });
      const j1 = st / Math.min(ft.size, g.ft.size), j2 = so / Math.min(fa.size, g.fa.size);
      const p = st >= 2 && j1 >= 0.4 ? j1 : st >= 1 && so >= 5 && j2 >= 0.35 ? j2 * 0.9 : 0;
      if (p > mj) { mj = p; mejor = g; }
    }
    if (mejor) { mejor.items.push(x); mejor.src.add(x.src); grupoDe.set(x.link, mejor); }
    else { const g = { ft, fa, items: [x], src: new Set([x.src]) }; grupos.push(g); grupoDe.set(x.link, g); }
  }
}
const esCol = g => { const c = g.items.filter(x => MEDIOS_COL.has(x.feed)).length; return c >= 2 && c * 2 >= g.items.length; };
function masContado() {
  // Hasta 5 historias contadas por 2 o más medios; las colombianas suben un puesto de ventaja.
  const p = g => g.src.size + (esCol(g) ? 1.5 : 0);
  return grupos.filter(g => g.src.size >= 2).sort((a, b) => p(b) - p(a) || b.items.length - a.items.length || b.items[0].date - a.items[0].date).slice(0, 5);
}
function pintarMasContado() {
  const el = $('#nMas'); if (!el) return;
  const top = masContado();
  if (!top.length) { el.hidden = true; return; }
  el.hidden = false;
  const ab = el.classList.contains('abierto'), fotos = top.map(g => (g.items.find(y => y.image) || {}).image).filter(Boolean).slice(0, 4);
  el.classList.toggle('abierto', ab);
  el.innerHTML = `<button class="mc-cab" aria-expanded="${ab}"><span class="mc-fotos">${fotos.map(u => `<i style="background-image:${cssUrl(u)}"></i>`).join('')}</span>
      <span class="mc-ct"><b>Lo que todos están contando</b><small>${plural(top.length, 'historia')} en varios medios · últimas 30 horas</small></span><span class="mc-fl" aria-hidden="true">›</span></button>
    <div class="mc-lista">${top.map((g, i) => { const x = g.items.find(y => y.image) || g.items[0];
      return `<button class="mc" data-i="${i}"><span class="mc-n">${i + 1}</span><span class="mc-t"><b>${esc(x.title)}</b><small>En ${g.src.size} medios · ${esc([...g.src].slice(0, 3).join(', '))}${g.src.size > 3 ? '…' : ''}</small></span>${x.image ? `<img src="${esc(x.image)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</button>`; }).join('')}
      <button class="mc-cerrar">Contraer <span aria-hidden="true">⌃</span></button></div>`;
  masVigila(el);
  el.onclick = e => {
    if (e.target.closest('.mc-cerrar')) { masCerrar(el); metrica('mas_contado_cierra'); return; }
    if (e.target.closest('.mc-cab')) { const v = !el.classList.contains('abierto'); if (v) { el.classList.add('abierto'); el._visto = 1; } else masCerrar(el); e.target.closest('.mc-cab').setAttribute('aria-expanded', v); metrica(v ? 'mas_contado_abre' : 'mas_contado_cierra'); return; }
    const b = e.target.closest('.mc'); if (!b) return; const g = top[+b.dataset.i], l = [...new Map(g.items.map(y => [y.src, y])).values()]; metrica('mas_contado'); abrirLector(l[0], l, 0);
  };
}

// Al cerrarse, si el bloque quedó arriba de lo que estás viendo, la página no salta: se compensa lo que se encogió.
function masCerrar(el) {
  if (!el.classList.contains('abierto')) return;
  const sr = scroller.getBoundingClientRect(), r0 = el.getBoundingClientRect(), arriba = r0.bottom < sr.top + 40, h0 = el.offsetHeight;
  scroller.style.overflowAnchor = 'none';
  el.classList.remove('abierto'); const cab = el.querySelector('.mc-cab'); if (cab) cab.setAttribute('aria-expanded', false);
  if (arriba) scroller.scrollTop -= h0 - el.offsetHeight;
  else if (r0.top < sr.top) scroller.scrollTop += el.getBoundingClientRect().top - sr.top - 8;
  setTimeout(() => { scroller.style.overflowAnchor = ''; }, 250);
}
function masVigila(el) {
  if (el._io) return;
  el._io = new IntersectionObserver(es => { for (const x of es) { if (x.isIntersecting) { if (el.classList.contains('abierto')) el._visto = 1; } else if (el._visto && el.classList.contains('abierto')) { el._visto = 0; masCerrar(el); } } }, { root: scroller });
  el._io.observe(el);
}
document.addEventListener('tab', () => { const el = $('#nMas'); if (el) { el.classList.remove('abierto'); const c = el.querySelector('.mc-cab'); if (c) c.setAttribute('aria-expanded', false); } });
store.del('masAbierto');

// ---------- menú inferior: cada tanto brilla uno de los botones no activos, al azar ----------
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let ultimo = null;
  const brillar = () => {
    setTimeout(brillar, 6000 + Math.random() * 5000);
    if (document.hidden || quieto.matches) return;
    const L = $$('#menu button').filter(b => !b.classList.contains('on') && b !== ultimo);
    const b = L[Math.floor(Math.random() * L.length)]; if (!b) return;
    ultimo = b; b.classList.toggle('brilla', false); void b.offsetWidth; b.classList.add('brilla');
    setTimeout(() => b.classList.toggle('brilla', false), 2200);
  };
  setTimeout(brillar, 4000);
})();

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
  for (const l of COMPS) for (const p of (depDatos.ligas[l.id] || [])) for (const t of [p.loc, p.vis]) if (!m.has(t.full)) m.set(t.full, { n: t.full, c: t.n, logo: t.logo, g: l.g, liga: l.n });
  // v141: todas las regiones tienen orden (antes Norteamérica, Mundo y Selección daban NaN y la lista salía revuelta,
  // con el mismo título de región repetido varias veces)
  const ord = { Colombia: 0, 'Selección Colombia': 1, 'Sudamérica': 2, 'Norteamérica': 3, Europa: 4, Mundo: 5 }, o = g => ord[g] ?? 9;
  return [...m.values()].sort((a, b) => o(a.g) - o(b.g) || a.n.localeCompare(b.n, 'es'));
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
// Datos de un equipo cualquiera (por su nombre completo)
function datosEquipo(n) {
  const ps = partidosEquipo(n), ahora = Date.now(), loc = p => p.loc.full === n;
  const vivo = ps.find(x => x.p.st === 'in'), prox = ps.find(x => x.p.st === 'pre' && new Date(x.p.f) > ahora - 3 * 3600e3);
  const jug = ps.filter(x => x.p.st === 'post' && x.p.loc.g != null);
  const forma = jug.slice(-5).map(x => { const m = loc(x.p) ? x.p.loc : x.p.vis, o = loc(x.p) ? x.p.vis : x.p.loc; return +m.g > +o.g ? 'G' : +m.g < +o.g ? 'P' : 'E'; });
  const cuenta = ps.reduce((m, x) => m.set(x.l, (m.get(x.l) || 0) + 1), new Map());
  const liga = [...cuenta].filter(([l]) => COMPS.some(c => c.id === l && c.chip && l !== 'seleccion')).sort((a, b) => b[1] - a[1])[0];
  return { ps, vivo, prox, ult: jug[jug.length - 1], ultimos: jug.slice(-5).reverse(), forma, liga: liga ? liga[0] : (ps[0] || {}).l, loc };
}
function enCuanto(f) {
  const d = new Date(f) - Date.now(); if (d < 0) return 'ya empezó';
  const h = d / 36e5; if (h < 1) return `en ${Math.max(1, Math.round(d / 6e4))} min`; if (h < 24) return `en ${Math.round(h)} h`;
  const dias = diaN(new Date(f)) - diaN(hoy0()); return dias === 1 ? 'mañana' : `en ${dias} días`;
}
// Ficha visual de un equipo: posición, racha, próximo y último partido
function htmlEquipo(t, d, mio) {
  const riv = x => d.loc(x.p) ? x.p.vis : x.p.loc;
  const res = x => { const p = x.p, m = d.loc(p) ? p.loc : p.vis, o = riv(x), r = +m.g > +o.g ? 'G' : +m.g < +o.g ? 'P' : 'E';
    const pe = defPartido(p).pe, mp = pe && (d.loc(p) ? pe.l : pe.v), op = pe && (d.loc(p) ? pe.v : pe.l);
    return `<span class="me-r r${r}">${r}</span><span class="me-mar">${esc(m.g)}–${esc(o.g)}${pe ? ` <small class="me-pen${mp > op ? ' gano' : ''}">${mp > op ? 'ganó' : 'perdió'} ${mp}-${op} en penales</small>` : ''}</span><span class="me-rv">${o.logo ? `<img src="${esc(o.logo)}" alt="" loading="lazy">` : ''}${d.loc(p) ? 'vs.' : 'en'} ${esc(o.n)}</span>`; };
  return `<div class="me-top">${t.logo ? `<img src="${esc(t.logo)}" alt="">` : ''}<div class="me-id"><b>${esc(t.n)}</b><small class="me-pos" data-liga="${esc(d.liga || '')}">${esc(nomLiga(d.liga) || '')}</small></div>
      ${d.forma.length ? `<div class="me-forma" title="Últimos ${d.forma.length} partidos (el más reciente a la derecha)">${d.forma.map(r => `<i class="r${r}">${r}</i>`).join('')}</div>` : ''}</div>
    ${d.vivo ? `<div class="me-vivo"><span class="pv"></span><b>EN VIVO ${esc(d.vivo.p.min || '')}</b><span>${esc(d.vivo.p.loc.n)} ${esc(d.vivo.p.loc.g ?? '')} – ${esc(d.vivo.p.vis.g ?? '')} ${esc(d.vivo.p.vis.n)}</span></div>` : ''}
    <div class="me-cajas">
      <div class="me-caja"><span class="k">Próximo</span>${d.prox ? `<div class="me-rv grande">${riv(d.prox).logo ? `<img src="${esc(riv(d.prox).logo)}" alt="" loading="lazy">` : ''}<span>${d.loc(d.prox.p) ? 'vs.' : 'en casa de'} <b>${esc(riv(d.prox).n)}</b></span></div>
        <small>${esc(etiquetaDia(d.prox.p.f))} · ${esc(horaCorta(d.prox.p.f))}${/^(en \d+ (h|min)|en \d+ días)$/.test(enCuanto(d.prox.p.f)) && !/^ma/i.test(etiquetaDia(d.prox.p.f)) || /h|min/.test(enCuanto(d.prox.p.f)) ? ` · <b class="me-cd">${esc(enCuanto(d.prox.p.f))}</b>` : ''}</small><small>${esc(nomLiga(d.prox.l))}</small>` : '<small class="faint">Sin partidos programados por ahora</small>'}</div>
      <div class="me-caja"><span class="k">Último</span>${d.ult ? `<div class="me-ult">${res(d.ult)}</div><small>${esc(etiquetaDia(d.ult.p.f))} · ${esc(nomLiga(d.ult.l))}</small>` : '<small class="faint">Sin resultados recientes</small>'}</div>
    </div>`;
}
// Posición en la tabla (se completa cuando llega la tabla de su liga)
async function ponerPosicion(cont, t) {
  const el = cont.querySelector('.me-pos'); if (!el || !el.dataset.liga || LIGAS_DEP.find(l => l.id === el.dataset.liga)?.sinTabla) return;
  try {
    const tb = await cargarTabla(el.dataset.liga), nn = [t.n, t.c].map(x => sinTilde(x || ''));
    for (const g of tb.grupos) { const f = g.filas.find(r => nn.includes(sinTilde(r.n))); if (f) { el.innerHTML = `<b>${f.pos}.º</b> en ${esc(nomLiga(el.dataset.liga))}${tb.grupos.length > 1 ? ` · ${esc(g.n.replace(/ - /g, ' · '))}` : ''} · ${esc(f.pts)} pts`; return; } }
  } catch (e) { fallo(e); }
}
function pintarMiEq() {
  const el = $('#dMiEq'); if (!el) return;
  // v152: sin equipo elegido, en vez de una tarjeta grande arriba de todo queda un botón pequeño
  el.classList.toggle('me-sin', !miEq);
  if (!miEq) { el.innerHTML = `<button class="me-chip" id="meElegir" type="button" aria-label="Elegir mi equipo: ve siempre su próximo partido y su posición"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>Elegir mi equipo</button>`; $('#meElegir').onclick = elegirEquipo; return; }
  const d = datosEquipo(miEq.n);
  if (d.liga && miEq.l !== d.liga) { miEq.l = d.liga; store.set('miEq', miEq); }
  el.innerHTML = htmlEquipo(miEq, d, true) + `<div class="me-acc">${d.prox ? `<button class="me-wa" id="meWa">${IC.compartir}Compartir el partido</button>` : ''}<button class="link-b" id="meCam">Cambiar equipo</button></div>`;
  ponerPosicion(el, miEq);
  $('#meCam').onclick = elegirEquipo;
  if ($('#meWa')) $('#meWa').onclick = () => compartirTodo({ titulo: miEq.n, texto: `⚽ ${miEq.n} juega ${textoProx(d.prox)} (${nomLiga(d.prox.l)}).`, url: location.origin + '/#deportes', origen: 'mi_equipo' });
}
// Buscador de equipos de Deportes
function fichaEquipo(t) {
  metrica('dep_buscar');
  abrirHoja(t.c || t.n, c => {
    const d = datosEquipo(t.n), riv = x => d.loc(x.p) ? x.p.vis : x.p.loc;
    c.innerHTML = `<div class="cardx mi-eq">${htmlEquipo(t, d)}</div>
      ${d.ultimos.length ? `<div class="sec-t">Últimos resultados</div>${d.ultimos.map(x => filaPartido(x.p, x.l)).join('')}` : ''}
      ${d.ps.filter(x => x.p.st === 'pre').length ? `<div class="sec-t">Próximos partidos</div>${d.ps.filter(x => x.p.st === 'pre').slice(0, 5).map(x => filaPartido(x.p, x.l)).join('')}` : ''}
      <div class="pie" style="margin-top:14px">${miEq && miEq.n === t.n ? '<span class="faint">Es tu equipo</span>' : '<button class="btn pri" id="feSeguir">Seguir como mi equipo</button>'}</div>
      <p class="leyenda-c">Muestra lo que la app tiene cargado: unas dos semanas de todas las ligas y el calendario completo de la liga que abras.</p>`;
    ponerPosicion(c, t);
    if ($('#feSeguir')) $('#feSeguir').onclick = () => { miEq = { n: t.n, c: t.c, logo: t.logo, l: d.liga }; store.set('miEq', miEq); metrica('mi_equipo'); pintarMiEq(); pintarResumen(); toast(`${t.c || t.n} es tu equipo`); history.back(); cargarDeportes(); };
  });
}
function iniciarBuscadorDep() {
  const i = $('#dBus'), out = $('#dBusR'); if (!i) return;
  const pinta = () => {
    const q = sinTilde(i.value.trim()); if (q.length < 2) { out.hidden = true; out.innerHTML = ''; return; }
    const r = equiposDisponibles().filter(t => sinTilde(t.n).includes(q) || sinTilde(t.c).includes(q)).slice(0, 8);
    out.hidden = false;
    out.innerHTML = r.length ? r.map(t => `<button data-n="${esc(t.n)}">${t.logo ? `<img src="${esc(t.logo)}" alt="" loading="lazy">` : '<i></i>'}<span>${esc(t.n)}</span><small>${esc(t.liga)}</small></button>`).join('') : '<p class="faint" style="padding:10px 12px">No encontré ese equipo en lo que hay cargado. Prueba con otro nombre o abre su liga.</p>';
  };
  i.oninput = pinta; i.onfocus = pinta;
  out.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const t = equiposDisponibles().find(x => x.n === b.dataset.n); i.value = ''; out.hidden = true; i.blur(); if (t) fichaEquipo(t); };
  document.addEventListener('click', e => { if (!e.target.closest('.dep-bus')) out.hidden = true; });
}
iniciarBuscadorDep();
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
    $('#meLista').onclick = e => { const b = e.target.closest('.me-op'); if (!b) return; const t = lista.find(x => x.n === b.dataset.n); miEq = { n: t.n, c: t.c, logo: t.logo, l: datosEquipo(t.n).liga }; store.set('miEq', miEq); cargarDeportes(); metrica('mi_equipo'); pintarMiEq(); pintarResumen(); history.back(); };
  });
}

// ---------- resumen del día (Hoy) ----------
function trmHoy() {
  if (!trm) return null;
  const hoy = ymd(new Date()); let i = trm.findIndex(r => r.de <= hoy && r.a >= hoy); if (i < 0) i = trm.findIndex(r => r.de <= hoy); if (i < 0) i = 0;
  return { v: trm[i].v, p: trm[i + 1] ? (trm[i].v / trm[i + 1].v - 1) * 100 : 0 };
}
function pintarResumen() {
  // v131: el reloj (tic) lo llama desde la primera línea del arranque, antes de que existan miEq, grupos y compañía:
  // fallaba siempre la primera vez (error atrapado). Ahora espera a que la app termine de cargar; el siguiente tic lo pinta.
  if (!window.__appOk) return;
  const el = $('#hRes'); if (!el) return;
  const h = new Date().getHours(), saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  const filas = [];
  if (climaUlt && ciudad) filas.push(['clima', ICO[climaUlt.ic] || '', `<b>${climaUlt.t}°</b> en ${esc(ciudad.nombre)} · ${esc(climaUlt.desc.toLowerCase())}`, 'p-hoy']);
  const t = trmHoy(); if (t) filas.push(['dolar', '<span class="rs-i">$</span>', `Dólar a <b>$${nf(t.v)}</b> <span class="${t.p > 0.005 ? 'neg' : t.p < -0.005 ? 'pos' : 'muted'}">${t.p > 0 ? '▲' : t.p < 0 ? '▼' : '='} ${nf(Math.abs(t.p))} %</span>`, 'p-finanzas']);
  try { const f = proximosFestivos(hoy0(), 1)[0], d = diaN(f.d) - diaN(hoy0()); filas.push(['festivo', '<span class="rs-i">◆</span>', `${d === 0 ? 'Hoy es festivo' : `Festivo ${d === 1 ? 'mañana' : `en ${d} días`}`}: <b>${esc(f.n)}</b>`, 'p-hoy']); } catch (e) { fallo(e); }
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
  try { ser = await datos('banrep:ind', 'https://suameca.banrep.gov.co/estadisticas-economicas-back/rest/estadisticaEconomicaRestService/consultaInformacionSerieXTipoDato?idSerie=15270,59&tipoDato=0&cantDatos=3', 360, j => j.map(s => ({ id: s.id, v: s.valor, f: s.fecha, d: (s.data || []).map(x => x[1]) }))); } catch (e) { fallo(e); }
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
// v97: las herramientas de dinero y trabajo viven en Finanzas
const DINERO_HERR = ['monedas', 'iva', 'gmf', 'prestamo', 'laboral'];
function htmlLanz(ids) { return ids.map(id => { const h = HERR_INFO[id];
  return `<button class="lt" data-h="${id}" style="--c:${h.c}"><span class="lt-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${h.ic}</svg></span><b>${h.t}</b><small>${h.d}</small></button>`; }).join(''); }
{ const el = $('#fHerr'); if (el) { el.innerHTML = htmlLanz(DINERO_HERR); el.onclick = e => { const b = e.target.closest('[data-h]'); if (b) abrirHerr(b.dataset.h); }; } }

