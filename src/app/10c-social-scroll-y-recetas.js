/* =========================================================
   v137 · RECETAS y SOCIAL COMO SCROLL
   - Recetas: lista propia (lib/recetas.json) con ingredientes, pasos y un consejo; recetas.php le pone la foto del plato
     desde Wikipedia. Funciona como Netflix y Libros: "Para hoy" cambia cada día, filtros por tipo (Navidad en diciembre),
     "Sorpréndeme" y "Ver otras". La ficha deja tachar ingredientes mientras cocinas y compartir la receta.
   - Social deja de ser una lista fija: arriba quedan Guardados y Virales, y de ahí para abajo va un scroll que mezcla
     bloques (Netflix, libros, podcasts, recetas, música, YouTube, búsquedas, datos curiosos, un día como hoy…) en un orden
     distinto en cada visita, sin dos bloques iguales seguidos. Mientras estás en la página el orden no cambia.
   ========================================================= */
let recetas = null, rcLista = 'hoy';
const rcOrden = {}, rcVistas = new Set(), RC_MOS = 12, RC_C = '#ff8a3d';
async function cargarRecetas() {
  // v162: recetas nuevas cada día (recetas.php las trae de la fuente); la copia guardada solo sirve el mismo día.
  const c = store.get('c:recetas3', null), hoy = ymd(new Date());
  if (c && c.d && c.d.dia === hoy && Date.now() - c.t < (c.d.sinFoto ? 2 : 3 * 60) * 60e3) recetas = c.d;
  else {
    try { const d = await getJSON('recetas.php?v=3&d=' + hoy, 40000); if (d && Array.isArray(d.recetas) && d.recetas.length) { d.sinFoto = d.recetas.filter(r => !r.img).length > d.recetas.length / 3; recetas = d; store.set('c:recetas3', { t: Date.now(), d }); } else if (c) recetas = c.d; }
    catch { if (c && c.d) recetas = c.d; }
  }
  rcPool.d = null;
  try { pintarRecetas(); temaRefresca('recetas'); } catch (e) { fallo(e); }
}
function rcPool() {   // { pool: {id: receta}, listas } con Navidad solo en su temporada
  if (!recetas || !Array.isArray(recetas.recetas) || !Array.isArray(recetas.listas)) return null;
  if (rcPool.d && rcPool.src === recetas) return rcPool.d;
  const pool = {}; recetas.recetas.forEach(r => { if (r && r.id && r.t && Array.isArray(r.i) && Array.isArray(r.s) && (r.s.length || rcFuente(r))) pool[r.id] = r; });
  const mes = hoyCO().getMonth() + 1;
  const listas = recetas.listas.filter(l => !l.meses || l.meses.includes(mes)).map(l => ({ id: l.id, n: l.n, k: (l.k || []).filter(k => pool[k]) })).filter(l => l.k.length);
  rcPool.src = recetas;
  return (rcPool.d = Object.keys(pool).length ? { pool, listas } : null);
}
// v162: receta de otra fuente: solo se muestra con enlace válido a la receta original (allí está la preparación).
const rcFuente = r => r && typeof r.fu === 'string' && /^https:\/\/www\.directoalpaladar\.com\//.test(r.fu) ? r.fu : '';
const rcCat = (P, r) => { const l = P && P.listas.find(x => (r.c || []).includes(x.id)); return l ? l.n : 'Receta'; };
const rcTiempo = m => !m ? '' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
const rcMeta = r => [rcTiempo(r.m), r.p ? r.p + (r.p === 1 ? ' porción' : ' porciones') : '', r.f].filter(Boolean).join(' · ');
// Foto del plato con respaldo: si no hay o no carga, queda el emoji sobre un degradado del color de la receta.
const rcFoto = (r, cls) => `<span class="rc-img${cls ? ' ' + cls : ''}" style="--h:${semilla(r.id) % 360}"><em aria-hidden="true">${esc(r.e || '🍽️')}</em>${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="this.classList.add('ok')" onerror="this.remove()">` : ''}</span>`;
// Selección del día: la misma durante el día, distinta cada día; en diciembre la primera es navideña.
function rcParaHoy(P) {   // v162: primero las recién publicadas (de la más nueva a la más vieja de la semana)
  const hoy = ymd(hoyCO()), sem = Date.now() / 1000 - 7 * 86400;
  const nuevas = Object.keys(P.pool).filter(k => P.pool[k].n > sem).sort((a, b) => P.pool[b].n - P.pool[a].n).slice(0, 6);
  const todos = nuevas.concat(shuffle(Object.keys(P.pool).filter(k => !nuevas.includes(k)), mulberry32(semilla('rc' + hoy))));
  const nav = P.listas.find(l => l.id === 'navidad');
  if (nav) { const i = todos.findIndex(k => nav.k.includes(k)); if (i > 0) todos.unshift(todos.splice(i, 1)[0]); }
  return todos.slice(0, 16);
}
function rcClaves(P, id) {
  if (rcOrden[id] && rcOrden[id].every(k => P.pool[k])) return rcOrden[id];
  const l = P.listas.find(x => x.id === id);
  return (rcOrden[id] = id === 'hoy' ? rcParaHoy(P) : l ? shuffle(l.k) : []);
}
function rcOtras(P) {   // otra tanda: lo que no se acaba de mostrar va primero
  const ahora = new Set(rcClaves(P, rcLista).slice(0, RC_MOS)), l = P.listas.find(x => x.id === rcLista);
  const base = rcLista === 'hoy' || !l ? Object.keys(P.pool) : l.k, nuevos = shuffle(base.filter(k => !ahora.has(k)));
  rcOrden[rcLista] = (nuevos.length >= 6 ? nuevos : shuffle(base)).slice(0, 16);
}
function rcAlAzar(P) {   // de la lista elegida (o de todas): primero las que no has abierto
  const l = P.listas.find(x => x.id === rcLista), base = rcLista !== 'hoy' && l ? l.k : Object.keys(P.pool);
  const nuevas = base.filter(k => !rcVistas.has(k)), de = nuevas.length ? nuevas : base;
  return de.length ? P.pool[de[Math.floor(Math.random() * de.length)]] : null;
}
function pintarRecetas() {
  const el = $('#sRec'); if (!el) return;
  const P = rcPool(); if (!P) { el.innerHTML = ''; el.closest('.fd-b') && (el.closest('.fd-b').hidden = true); return; }
  const sec = el.closest('.fd-b'); if (sec) sec.hidden = false;
  if (rcLista !== 'hoy' && !P.listas.some(l => l.id === rcLista)) rcLista = 'hoy';
  const chips = [{ id: 'hoy', n: 'Para hoy' }].concat(P.listas), ks = rcClaves(P, rcLista);
  const x0 = (el.querySelector('.nf-chips') || {}).scrollLeft || 0;
  el.innerHTML = `<div class="so-h"><h3>Recetas</h3></div><p class="so-sub">${rcLista === 'hoy' ? 'una selección distinta cada día' : esc((P.listas.find(l => l.id === rcLista) || {}).n || '')}</p>
    <div class="cats nf-chips rc-chips">${chips.map(c => `<button data-rcl="${esc(c.id)}"${c.id === rcLista ? ' class="on"' : ''}>${esc(c.n)}</button>`).join('')}</div>
    <div class="so-car so-rc">${ks.slice(0, RC_MOS).map((k, i) => { const r = P.pool[k]; return `<button class="src" data-rck="${esc(k)}" style="--i:${i}">${rcFoto(r)}${marcaReceta(k)}<b>${esc(r.t)}</b><small>${esc([rcTiempo(r.m), r.r].filter(Boolean).join(' · '))}</small></button>`; }).join('')}</div>
    <div class="nf-acc"><button class="btn pri" data-rcsor>Sorpréndeme</button><button class="btn" data-rcotras>Ver otras ↻</button></div>
    ${temaIr('recetas', 'Todas las recetas, con buscador por ingrediente')}
    ${RC_ATR}`;
  const ch = el.querySelector('.nf-chips'); if (ch && x0) ch.scrollLeft = x0;
  const car = el.querySelector('.so-car'); if (car) { car._desl = 0; marcarDesliza(car); }
}
const RC_ATR = `<p class="so-atr">Recetas nuevas cada día de <a href="https://www.directoalpaladar.com" target="_blank" rel="noopener">Directo al Paladar</a>, más las del portal Hoy (fotos de <a href="https://es.wikipedia.org" target="_blank" rel="noopener">Wikipedia</a>).</p>`;
function rcTexto(r) {   // la receta en texto plano, para compartirla por WhatsApp o copiarla
  return `${r.t}\n${rcMeta(r)}\n\nIngredientes:\n${r.i.map(x => '• ' + x).join('\n')}${r.s.length ? `\n\nPreparación:\n${r.s.map((x, i) => `${i + 1}. ${x}`).join('\n')}` : rcFuente(r) ? `\n\nPreparación paso a paso: ${rcFuente(r)}` : ''}${r.tip ? `\n\nConsejo: ${r.tip}` : ''}\n\n${rcFuente(r) ? 'Receta de ' + (r.fn || 'la fuente') + ' · vista en Hoy. · acostacaly.com' : 'Receta de Hoy. · acostacaly.com'}`;
}
function rcFicha(c, s, r, otra) {
  rcVistas.add(r.id);
  const P = rcPool(), h2 = s && s.querySelector('.hoja-top h2'); if (h2) h2.textContent = r.t;
  c.innerHTML = `${rcFoto(r, 'rc-big')}
    <div class="rc-f"><span class="cat" style="--c:${RC_C}">${esc(rcCat(P, r))}</span><h3>${esc(r.t)}</h3><small>${esc([rcMeta(r), r.r].filter(Boolean).join(' · '))}</small>${r.d ? `<p>${esc(r.d)}</p>` : ''}</div>
    <h4 class="rc-h">Ingredientes <small>toca para tachar lo que ya tienes</small></h4>
    <ul class="rc-ing">${r.i.map((x, i) => `<li><button data-rci="${i}"><i></i><span>${esc(x)}</span></button></li>`).join('')}</ul>
    <h4 class="rc-h">Preparación</h4>
    ${r.s.length ? `<ol class="rc-pas">${r.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : `<p class="rc-fu">El paso a paso está en la receta original de ${esc(r.fn || 'la fuente')}.</p><a class="btn pri rc-fub" href="${esc(rcFuente(r))}" target="_blank" rel="noopener">Ver la preparación ↗</a>`}
    ${r.tip ? `<div class="rc-tip"><b>Consejo</b><span>${esc(r.tip)}</span></div>` : ''}
    <div class="mi-g" data-rcgf></div>
    <div class="pie"><button class="btn pri" data-rccomp>Compartir receta</button>${otra ? '<button class="btn" data-rcotra>Otra receta ↻</button>' : ''}${r.wu && /^https:\/\/(es|en)\.(m\.)?wikipedia\.org\//.test(r.wu) ? `<a class="btn" href="${esc(r.wu)}" target="_blank" rel="noopener">El plato en Wikipedia ↗</a>` : ''}</div>`;
  fichaRecetaGuardar(c.querySelector('[data-rcgf]'), r);   // v146: guardar en Mis recetas
  c.onclick = e => {
    const ing = e.target.closest('[data-rci]'); if (ing) { ing.classList.toggle('on'); return; }
    if (e.target.closest('[data-rccomp]')) { compartirTodo({ titulo: r.t, texto: rcTexto(r), origen: 'receta' }); return; }
    if (e.target.closest('[data-rcotra]')) { metrica('rc_otra'); const m = otra(); if (m) { rcFicha(c, s, m, otra); c.scrollTop = 0; } }
  };
}
function abrirReceta(r, otra, ev) { metrica(ev || 'rc_ficha'); abrirHoja(r.t, (c, s) => rcFicha(c, s, r, otra)); }
function clicRecetas(e) {
  if (!e.target.closest('#sRec')) return false;
  const P = rcPool(); if (!P) return true;
  const g = e.target.closest('[data-rcg]'); if (g) { e.preventDefault(); const r = P.pool[g.dataset.rcg]; if (r) alternarReceta(r); return true; }
  const ch = e.target.closest('[data-rcl]');
  if (ch) { if (ch.dataset.rcl !== rcLista) { rcLista = ch.dataset.rcl; metrica('rc_lista:' + rcLista); pintarRecetas(); const car = $('#sRec .so-car'); if (car) car.scrollLeft = 0; } return true; }
  if (e.target.closest('[data-rcotras]')) { metrica('rc_otras'); rcOtras(P); pintarRecetas(); const car = $('#sRec .so-car'); if (car && car.scrollTo) car.scrollTo({ left: 0, behavior: 'smooth' }); return true; }
  if (e.target.closest('[data-rcsor]')) { metrica('rc_sorprende'); const r = rcAlAzar(P); if (r) abrirReceta(r, () => rcAlAzar(P)); return true; }
  const k = e.target.closest('[data-rck]'); if (k) { const r = P.pool[k.dataset.rck]; if (r) abrirReceta(r); return true; }
  return true;
}
// Tarjeta grande de una receta, para el scroll de Social y el del inicio.
function rcTarjeta(r, P) {
  return `<span class="fd-rc">${rcFoto(r, 'rc-fd')}<span><em>${esc(rcCat(P, r))} · ${esc(rcTiempo(r.m))}</em><b>${esc(r.t)}</b>${r.d ? `<i>${esc(recorta(r.d, 130))}</i>` : ''}<small>${esc(r.r || '')}</small></span></span>`;
}
// La siguiente receta para una tarjeta suelta: primero la selección del día, sin repetir lo ya puesto.
function rcSiguiente(usadas) {
  const P = rcPool(); if (!P) return null;
  const hoy = rcParaHoy(P), k = hoy.concat(shuffle(Object.keys(P.pool).filter(x => !hoy.includes(x)))).find(x => !usadas.has('rc:' + x));
  if (!k) return null; usadas.add('rc:' + k);
  return { r: P.pool[k], P };
}

/* ---------- el scroll de Social ---------- */
const feedSocial = (() => {
  const MAX = 60, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let animo = {}, raiz = null, lista = null, cola = null, hist = [], usados = new Set(), unicos = new Set(), acc = [], cur = {}, terminado = false, pronto = {};
  const act = fn => { acc.push(fn); return acc.length - 1; };
  const btnVer = (txt, fn) => `<button class="fd-ver" data-sa="${act(fn)}">${txt} <span aria-hidden="true">›</span></button>`;
  const cab = (titulo, extra, color) => `<div class="fd-h"${color ? ` style="--c:${color}"` : ''}><span class="fd-k"><i></i>${titulo}</span>${extra || ''}</div>`;
  const fondo = (img, c) => `background-image:${img ? cssUrl(img) + ',' : ''}linear-gradient(135deg,${c},color-mix(in srgb,${c} 30%,var(--bg)))`;
  const S = () => social || {};
  const irA = sel => () => { const e = $(sel); if (e && e.offsetParent) scroller.scrollTo({ top: scroller.scrollTop + e.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 6, behavior: quieto ? 'auto' : 'smooth' }); };
  const hoja = (titulo, html) => abrirHoja(titulo, c => { c.innerHTML = html; });
  const tema = id => () => { metrica('social_ver_tema:' + id); abrirTema(id); };
  const spotifyPl = p => hoja(p.t, `<iframe class="sp-emb" src="https://open.spotify.com/embed/playlist/${encodeURIComponent(p.id)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe><p class="faint" style="font-size:13px;margin-top:10px">Sin sesión en Spotify se escuchan avances de 30 segundos. <a href="https://open.spotify.com/playlist/${encodeURIComponent(p.id)}" target="_blank" rel="noopener" style="color:var(--a3)">Abrir en Spotify ↗</a></p>`);

  /* secciones completas (una vez por visita) */
  const sNetflix = () => nfDatos(S()) ? { html: '<div id="sNf" class="nf-b"></div>', luego: () => pintarNetflix(S()) } : null;
  const sLibros = () => lbPool() ? { html: '<div id="sLib" class="nf-b"></div>', luego: () => pintarLibros() } : null;
  const sPodcasts = () => podDatos(S()) ? { html: '<div id="sPod" class="nf-b"></div>', luego: () => pintarPodcasts(S()) } : null;
  const sRecetas = () => rcPool() ? { html: '<div id="sRec" class="nf-b"></div>', luego: () => pintarRecetas() } : null;
  const sCines = () => { const a = act((b) => { const n = pelis && pelis.pool[b.dataset.k]; if (n) abrirPeli(n, 'social'); }); const h = htmlCines('data-sa', k => `${a}" data-k="${esc(k)}`);
    return h ? { html: `${cab('En cines esta semana', btnVer('Cartelera', tema('peliculas')), '#e50914')}${h}` } : null; };
  const sVers = () => htmlVersiculo() ? { html: `<div id="sVers">${htmlVersiculo()}</div>` } : null;
  function sGoogle() {
    // v149: sin repetir lo que ya sale en «Por qué es tendencia» (las primeras con foto); el puesto es el de Google.
    const T = S().google || [], ya = new Set(porQueItems().filter(t => !pqMala.has(t.img)).slice(0, 6).map(t => t.g));
    const G = (ya.size >= 3 ? T.filter(g => !ya.has(g)) : T).slice(0, 8); if (G.length < 4) return null;
    const a = act((b, i) => { const l = notasTrend(G[i]); metrica('social_google'); if (l.length) abrirLector(l[0], l, 0); });
    return { html: `${cab(ya.size >= 3 ? 'Más búsquedas en Google' : 'Lo más buscado en Google', btnVer('Tendencias', tema('tendencias')), '#4cc3ff')}<div class="so-gg">${G.map((g, i) => `<button class="sg" data-sa="${a}" data-i="${i}"><span class="sg-n">${T.indexOf(g) + 1}</span>${g.img ? `<img src="${esc(g.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<span class="sg-t"><b>${esc(cap(g.q))}</b><small>${g.tr ? fmtTr(g.tr) + '+ búsquedas' : ''}</small></span></button>`).join('')}</div>` };
  }
  function sPorQue() {
    const L = porQueItems().filter(t => !pqMala.has(t.img)).slice(0, 6); if (L.length < 3) return null;
    const G = S().google || [], a = act((b, i) => { const t = L[i]; metrica('social_por_que'); const l = notasTrend(t.g).filter(y => !PROMO.test(y.title)); if (t.propia) l.unshift(t.propia); if (l.length) abrirLector(l[0], l, 0); });
    return { html: `${cab('Por qué es tendencia', btnVer('Ver todo', tema('tendencias')), '#4cc3ff')}<div class="so-car pq-car">${L.map((t, i) => { const gi = G.indexOf(t.g); return `<button class="pq" data-sa="${a}" data-i="${i}" style="background-image:${cssUrl(t.img)}"><span class="pq-n">${gi + 1}${t.g.tr ? ` · ${esc(fmtTr(t.g.tr))}+ búsquedas` : ''}</span><span class="pq-t"><b>${esc(cap(t.g.q))}</b><small><i>Por qué:</i> ${esc(recorta(t.por, 120))}</small><em>${esc(t.src || '')}</em></span></button>`; }).join('')}</div>` };
  }
  function sX() {
    const X = (S().x || []).filter(x => x.t && x.t.length < 50).slice(0, 14); if (X.length < 4) return null;
    return { html: `${cab('De qué se habla en X', btnVer('Tendencias', tema('tendencias')), '#9aa8ff')}<div class="so-x">${X.map(x => `<a href="https://x.com/search?q=${encodeURIComponent(x.t)}" target="_blank" rel="noopener"><b>${esc(x.t)}</b>${x.n ? `<small>${esc(fmtN(x.n))}</small>` : ''}</a>`).join('')}</div>` };
  }
  function sPlaylists() {
    const P = shuffle((S().playlists || []).filter(p => p.id)).slice(0, 8); if (P.length < 3) return null;
    const a = act((b, i) => { metrica('social_playlist'); spotifyPl(P[i]); });
    return { html: `${cab('Playlists sugeridas', btnVer('Música', tema('musica')), '#1db954')}<div class="so-car so-cri">${P.map((p, i) => `<button class="sc" data-sa="${a}" data-i="${i}"><span class="sc-img"${p.img ? ` style="background-image:${cssUrl(p.img)}"` : ''}><em>${esc(p.g || 'Spotify')}</em><i>▶</i></span><b>${esc(p.t)}</b><small>Escuchar aquí</small></button>`).join('')}</div>` };
  }
  function sFoto() {
    const i = destacado && destacado.img; if (!i || !i.th) return null;
    return { html: `${cab('Foto del día', '', '#5cc8ff')}<a class="fd-foto" href="${esc(i.url || '#')}" target="_blank" rel="noopener" style="${fondo(i.th, '#5cc8ff')}"><span><b>${esc(recorta(i.desc || 'Foto del día en Wikimedia Commons', 160))}</b><small>${esc(i.autor || '')}${i.lic ? ' · ' + esc(i.lic) : ''}</small></span></a>` };
  }

  /* bloques que se repiten con contenido nuevo */
  function bVirales() {
    const V = virales().filter(x => !usados.has(x.link)).slice(0, 6); if (V.length < 3) return null;
    V.forEach(x => usados.add(x.link));
    const a = act((b, i) => { metrica('social_viral'); abrirLector(V[i], V, i); });
    return { html: `${cab('Más virales y redes', btnVer('Ver todo', tema('virales')), '#ff7eb6')}<div class="so-car so-vir">${V.map((x, i) => `<button class="sv" data-sa="${a}" data-i="${i}" style="background-image:${cssUrl(x.image)}"><span class="sv-t"><small>${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</small><b>${esc(recorta(x.title, 110))}</b></span></button>`).join('')}</div>` };
  }
  function bMusica() {
    const i = cur.mus || 0, M = (S().musica || []).slice(i * 8, i * 8 + 8); if (M.length < 4) return null; cur.mus = i + 1;
    return { html: `${cab(i ? 'Más de lo que suena' : 'Lo que suena en Colombia', btnVer('Top ' + (S().musica || []).length, tema('musica')), '#1db954')}<div class="so-car so-mus">${M.map(m => `<a class="sm" href="https://open.spotify.com/track/${esc(m.id)}" target="_blank" rel="noopener"><span class="sm-img"${m.img ? ` style="background-image:${cssUrl(m.img)}"` : ''}><i>${m.p}</i></span><b>${esc(m.t)}</b><small>${esc(m.a)}</small></a>`).join('')}</div>` };
  }
  function bYoutube() {
    const i = cur.yt || 0, Y = (S().yt || []).slice(i * 6, i * 6 + 6); if (Y.length < 3) return null; cur.yt = i + 1;
    return { html: `${cab(i ? 'Más tendencias en YouTube' : 'En YouTube Colombia', btnVer('Música y videos', tema('musica')), '#ff0033')}<div class="so-car so-yt">${Y.map(v => `<a class="sy" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener"><span class="sy-img" style="background-image:url('https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg')"><i>▶</i></span><b>${esc(recorta(v.t, 80))}</b></a>`).join('')}</div>` };
  }
  function bNetflix() {
    const nf = nfDatos(S()); if (!nf) return null;
    const hoy = nfParaHoy(nf), ks = hoy.concat(shuffle(Object.keys(nf.pool).filter(k => !hoy.includes(k)))).filter(k => nf.pool[k] && nf.pool[k].bg && !usados.has('nf:' + k));
    const k = ks[cur.nf ? 0 : Math.min(ks.length - 1, 3)]; if (!k) return null; usados.add('nf:' + k); cur.nf = 1;   // la primera tarjeta no repite la grande de la sección
    const n = nf.pool[k], a = act(() => { metrica('social_nf_tarjeta'); abrirHoja(n.t, (c, s) => nfFicha(c, s, n, () => nfAlAzar(nf))); });
    return { html: `${cab('Para ver hoy', btnVer('Películas y series', tema('peliculas')), '#e50914')}<button class="fd-nf" data-sa="${a}" style="${fondo(n.bg, '#e50914')}"><span><em>Netflix · ${esc(n.tipo)}</em><b>${esc(n.t)}</b><small>${esc([nfMeta(n), nfNota(n)].filter(Boolean).join(' · '))}</small>${n.sin ? `<i>${esc(recorta(n.sin, 130))}</i>` : ''}</span></button>` };
  }
  function bLibro() {
    const P = lbPool(); if (!P) return null;
    const hoy = lbParaHoy(P), ks = shuffle(Object.keys(P.pool)).filter(k => !hoy.slice(0, LB_MOS).includes(k) && !usados.has('lb:' + k) && !libroGuardado(k));
    const k = ks[0]; if (!k) return null; usados.add('lb:' + k);
    const b = P.pool[k], a = act(() => { metrica('social_lb_tarjeta'); abrirLibro(b, () => lbAlAzar(P)); });
    return { html: `${cab('Un libro para ti', btnVer('Todos los libros', tema('libros')), LB_C)}<button class="fd-lb" data-sa="${a}">${portadaLibro(b, 'lb-fd')}<span><em>${esc(lbCat(P, b))}</em><b>${esc(b.t)}</b><small>${esc(lbMeta(b))}</small>${b.s ? `<i>${esc(recorta(b.s, 150))}</i>` : ''}</span></button>` };
  }
  function bLibTend() {   // v153: libros en tendencia (Open Library, se renuevan solos)
    const P = lbPool(), l = P && P.listas.find(x => x.id === 'tend'); if (!l) return null;
    const ks = shuffle(l.k.filter(k => !usados.has('lb:' + k) && !libroGuardado(k))).slice(0, 8); if (ks.length < 4) return null;
    ks.forEach(k => usados.add('lb:' + k));
    const a = act((b, i) => { metrica('social_lbtend'); abrirLibro(P.pool[ks[i]], () => lbAlAzar(P)); });
    return { html: `${cab('Libros en tendencia', btnVer('Ver todos', () => { tmLib = 'tend'; abrirTema('libros'); }), LB_C)}<div class="so-car so-lb">${ks.map((k, i) => { const b = P.pool[k]; return `<button class="slb" data-sa="${a}" data-i="${i}" style="--i:${i}">${portadaLibro(b)}<b>${esc(b.t)}</b><small>${esc(b.a || '')}</small></button>`; }).join('')}</div>` };
  }
  function bPodcast() {
    const p = podDatos(S()); if (!p) return null;
    const orden = cur.podL || (cur.podL = shuffle(p.listas.map(l => l.id).filter(id => id !== podLista)));
    for (let v = 0; v < orden.length; v++) {
      const id = orden[(cur.pod = (cur.pod || 0) + 1) % orden.length], l = p.listas.find(x => x.id === id); if (!l) continue;
      const ks = (podRank(id) ? l.k : shuffle(l.k)).filter(k => p.pool[k] && p.pool[k].img && !usados.has('pod:' + k)).slice(0, 6);
      if (ks.length < 4) continue;
      ks.forEach(k => usados.add('pod:' + k));
      const a = act((b, i) => abrirPodcast(p, ks[i], 'social_pod_tarjeta'));
      const tit = id === 'top' ? 'Podcasts más escuchados' : id === 'tend' ? 'Podcasts en tendencia' : 'Podcasts · ' + esc(l.n);
      return { html: `${cab(tit, btnVer('Todos', tema('podcasts')), POD_C)}<div class="so-car so-pod">${ks.map((k, i) => `<button class="spod" data-sa="${a}" data-i="${i}">${podTarjeta(p, k, l.k.indexOf(k), podRank(id))}</button>`).join('')}</div>` };
    }
    return null;
  }
  function bReceta() {
    const x = rcSiguiente(usados); if (!x) return null;
    const P = x.P, a = act(() => abrirReceta(x.r, () => rcAlAzar(P), 'social_rc_tarjeta'));
    return { html: `${cab('Para cocinar hoy', btnVer('Todas las recetas', tema('recetas')), RC_C)}<button class="fd-rcb" data-sa="${a}">${rcTarjeta(x.r, P)}</button>` };
  }
  function bDato() {
    if (!DATOS.length) return null;
    if (cur.dato == null) cur.dato = rnd(0, DATOS.length - 1);
    const pinta = () => esc(DATOS[cur.dato % DATOS.length]);
    const a = act(b => { cur.dato++; const p = b.closest('.fd-dato').querySelector('p'); p.classList.remove('fd-entra'); void p.offsetWidth; p.innerHTML = pinta(); p.classList.add('fd-entra'); metrica('social_dato'); });
    const html = `<div class="cardx fd-dato"><small>¿Sabías que…?</small><p>${pinta()}</p><button class="btn" data-sa="${a}">Otro dato ↻</button></div>`;
    cur.dato++; return { html };
  }
  function bEfe() {
    const E = (destacado && destacado.efes || []).filter(e => e.t && !usados.has('efe:' + e.t));
    const e = shuffle(E.filter(x => x.th)).concat(shuffle(E.filter(x => !x.th)))[0]; if (!e) return null; usados.add('efe:' + e.t);
    return { html: `${cab(e.c ? 'Un día como hoy en Colombia' : 'Un día como hoy', '', '#e6a94c')}<a class="cardx fd-efe" href="${esc(e.u || '/un-dia-como-hoy/')}" target="_blank" rel="noopener">${e.th ? `<span class="fd-efe-im" style="${fondo(e.th, '#e6a94c')}"></span>` : ''}<span><small>${e.y} · hace ${plural(new Date().getFullYear() - e.y, 'año')}</small><b>${esc(recorta(cap(e.t), 220))}</b></span></a>` };
  }

  // tipo: [peso, separación mínima entre dos del mismo tipo, generador, solo una vez]
  const TIPOS = {
    netflix: [3, 99, sNetflix, 1], cines: [2.5, 99, sCines, 1], recetas: [3, 99, sRecetas, 1], libros: [2.5, 99, sLibros, 1], podcasts: [2.5, 99, sPodcasts, 1],
    google: [2, 99, sGoogle, 1], porque: [1.5, 99, sPorQue, 1], x: [1, 99, sX, 1], playlists: [1.2, 99, sPlaylists, 1], versiculo: [1, 99, sVers, 1], foto: [1, 99, sFoto, 1],
    virales: [1.5, 4, bVirales], musica: [1.5, 6, bMusica], youtube: [1.5, 5, bYoutube], nf: [1.5, 5, bNetflix], libro: [1.2, 6, bLibro], libtend: [1.2, 99, bLibTend], podcast: [1.2, 6, bPodcast],
    receta: [2, 4, bReceta], dato: [1.5, 4, bDato], efe: [1.2, 5, bEfe],
  };
  // Las secciones grandes salen dentro de los primeros bloques, pero en una posición distinta en cada visita.
  const PRONTO = ['netflix', 'cines', 'recetas', 'libros', 'podcasts', 'google'];
  const SECC = { nf: 'netflix', libro: 'libros', podcast: 'podcasts', receta: 'recetas' };
  const PAR = { nf: 'netflix', netflix: 'nf', libro: 'libros', libros: 'libro', podcast: 'podcasts', podcasts: 'podcast', receta: 'recetas', recetas: 'receta' };
  function empezar() {
    hist = []; usados = new Set(); unicos = new Set(); acc = []; cur = {}; terminado = false;
    pronto = {}; shuffle(PRONTO.slice()).forEach((t, i) => { pronto[t] = i * 2 + rnd(0, 2); });
    animo = {}; for (const t in TIPOS) animo[t] = 0.55 + Math.random() * 1.1;
  }
  function siguiente() {
    const n = hist.length, prev = n ? hist[n - 1] : '', fuera = new Set();
    for (let intento = 0; intento < 25; intento++) {
      const cand = [];
      for (const t in TIPOS) {
        const [peso, sep, , uno] = TIPOS[t];
        if (fuera.has(t) || t === prev || (uno && unicos.has(t))) continue;
        const ult = hist.lastIndexOf(t); if (ult >= 0 && n - ult <= sep) continue;
        // una sección y su tarjeta suelta (Netflix, libros, podcasts, recetas) no van pegadas
        if (PAR[t] && prev === PAR[t]) continue;
        if (SECC[t] && !unicos.has(SECC[t])) continue;   // la tarjeta suelta sale después de su sección (así «Más…» lleva a algo)
        let w = peso * (animo[t] || 1);
        if (pronto[t] != null && !unicos.has(t) && n >= pronto[t]) w = 999;
        cand.push([t, w]);
      }
      if (!cand.length) return null;
      let r = Math.random() * cand.reduce((s, x) => s + x[1], 0), t = cand[0][0];
      for (const [k, w] of cand) { if ((r -= w) <= 0) { t = k; break; } }
      let b = null; try { b = TIPOS[t][2](); } catch (e) { fallo(e); b = null; }
      if (!b) { fuera.add(t); continue; }
      if (TIPOS[t][3]) unicos.add(t);
      return { t, ...b };
    }
    return null;
  }
  let verEntrar = null;
  function cargarMas(k) {
    if (terminado || !lista) return;
    for (let i = 0; i < k; i++) {
      if (hist.length >= MAX) { terminar(); return; }
      const b = siguiente(); if (!b) { terminar(); return; }
      hist.push(b.t);
      const sec = document.createElement('section'); sec.className = 'fd-b' + (quieto || !verEntrar ? ' fd-in' : ''); sec.dataset.t = b.t; sec.innerHTML = b.html;
      lista.appendChild(sec);
      if (b.luego) try { b.luego(); } catch (e) { fallo(e); }
      $$('.so-car', sec).forEach(c => { c._desl = 0; marcarDesliza(c); });
      if (verEntrar && !quieto) verEntrar.observe(sec);
    }
  }
  function terminar() {
    if (terminado) return; terminado = true; cola.hidden = true;
    const ir = id => act(() => { metrica('social_fin:' + id); irTab(id); });
    const fin = document.createElement('section'); fin.className = 'fd-b fd-in fd-final';
    fin.innerHTML = `<b>Viste todo por ahora.</b><span>Vuelve en un rato: esto se mezcla distinto cada vez que entras.</span>
      <div class="fd-atajos"><button data-sa="${ir('p-noticias')}">Inicio</button><button data-sa="${ir('p-juegos')}">Juegos</button><button data-sa="${ir('p-deportes')}">Deportes</button><button data-sa="${ir('p-hoy')}">Tu día</button></div>
      <button class="btn pri" data-sa="${act(() => scroller.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }))}">Volver arriba</button>`;
    lista.appendChild(fin);
  }
  function cerca() { if (terminado || !raiz || !raiz.isConnected || !raiz.offsetParent) return false; const r = cola.getBoundingClientRect(), sr = scroller.getBoundingClientRect(); return r.top < sr.bottom + 1400; }
  function alimentar() { let v = 0; while (cerca() && v++ < 4) cargarMas(3); }
  let obsCola = null;
  document.addEventListener('tab', e => { if (e.detail === 'p-social') requestAnimationFrame(alimentar); });
  return {
    // Arma el scroll desde cero dentro de #sFeed (cada vez que se pinta Social desde arriba).
    armar(yaPuestos) {
      raiz = $('#sFeed'); if (!raiz) return;
      lista = raiz.querySelector('.fd-lista'); cola = raiz.querySelector('.fd-fin');
      if (!verEntrar && 'IntersectionObserver' in window) verEntrar = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('fd-in'); verEntrar.unobserve(x.target); } }), { root: scroller, rootMargin: '0px 0px 12% 0px' });   // v149: entran un poco antes de verse (al bajar rápido no quedan vacíos)
      if (obsCola) obsCola.disconnect();
      if ('IntersectionObserver' in window) { obsCola = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) alimentar(); }, { root: scroller, rootMargin: '0px 0px 1400px 0px' }); obsCola.observe(cola); }
      lista.innerHTML = ''; cola.hidden = false;
      empezar(); (yaPuestos || []).forEach(x => x && x.link && usados.add(x.link)); cargarMas(4); requestAnimationFrame(alimentar);
    },
    clic(e) { const b = e.target.closest('[data-sa]'); if (!b || !raiz || !raiz.contains(b)) return false; const f = acc[+b.dataset.sa]; if (f) f(b, +(b.dataset.i || 0)); return true; },
    activo() { return !!(raiz && raiz.isConnected && hist.length); },
  };
})();
