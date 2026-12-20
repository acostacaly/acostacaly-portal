/* =========================================================
   v10 · SOCIAL: lo más buscado, tendencias en X, lo más leído y redes
   ========================================================= */
let social = null;
const fmtTr = t => String(t || '').replace('+', '').replace(/(\d)000000$/, '$1 M').replace(/(\d)000$/, '$1 mil');
const fmtN = n => n == null ? '' : typeof n === 'number' ? (n >= 1e6 ? nf(n / 1e6, 1) + ' M' : n >= 1e3 ? Math.round(n / 1e3) + ' mil' : n) : String(n);
async function cargarSocial() {
  try { social = await datos('social', 'social.php', 20); } catch { social = social || null; }
  cargarSocial.hecho = true;
  pintarSocial(); pintarTendStrip();
  cargarLibros();   // v133: libros sugeridos (tiene su propio tiempo de caché)
}
function notasTrend(g) { return (g.n || []).map(n => ({ title: n.t, link: n.u, image: n.img || '', summary: '', date: null, src: n.src, feed: '', cat: '' })); }
function pintarTendStrip() {
  const el = $('#nTend'); if (!el) return;
  const G = social && social.google || [];
  if (!G.length) { el.hidden = true; pintarPorQue(); return; }
  el.hidden = false;
  // Cada chip lleva su puesto y una foto pequeña; si la búsqueda tiene tarjeta abajo, el chip la trae a la vista.
  const foto = g => g.img || ((g.n || []).find(y => y.img) || {}).img || '';
  const x0 = (el.querySelector('.tz-c') || {}).scrollLeft || 0;
  el.innerHTML = `<button class="tz-l" data-s="1"><i></i>Tendencias</button><div class="tz-c">${G.slice(0, 8).map((g, i) => { const f = foto(g);
    return `<button class="tzc${i < 3 ? ' top3' : ''}" data-g="${i}" style="--d:${i * 45}ms"><span class="tzc-av"${f ? ` style="background-image:${cssUrl(f)}"` : ''}><i>${i + 1}</i></span><span class="tzc-t"><b>${esc(cap(g.q))}</b>${g.tr ? `<small>${esc(fmtTr(g.tr))}+</small>` : ''}</span></button>`; }).join('')}</div>`;
  const tc = el.querySelector('.tz-c'); if (x0) tc.scrollLeft = x0;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; metrica('tend_strip');
    if (b.dataset.g == null) { irTab('p-social'); return; }
    const card = $(`#pqCar .pq[data-g="${b.dataset.g}"]`);
    if (card && !$('#nPorQue').hidden) { tendVer(card); return; }
    const g = G[+b.dataset.g], l = notasTrend(g); if (l.length) abrirLector(l[0], l, 0); };
  marcarDesliza(tc);
  pintarPorQue();
}
// Lleva el carrusel a la tarjeta de esa búsqueda (sin mover la página) y la hace destellar.
function tendVer(card) {
  const car = card.parentElement, x = car.scrollLeft + card.getBoundingClientRect().left - car.getBoundingClientRect().left - 18;
  car.scrollTo({ left: Math.max(0, x), behavior: 'smooth' });
  card.classList.remove('pq-ve'); void card.offsetWidth; card.classList.add('pq-ve');
  const r = card.getBoundingClientRect(), sr = scroller.getBoundingClientRect();
  if (r.bottom > sr.bottom - 10 || r.top < sr.top) scroller.scrollTo({ top: scroller.scrollTop + r.top - sr.top - sr.height / 2 + r.height / 2, behavior: 'smooth' });
}
// El chip de la tarjeta que se ve queda marcado; la fila de chips solo se mueve si ese chip quedó fuera de vista.
function tendMarca() {
  const car = $('#pqCar'), tc = $('#nTend .tz-c'); if (!car || !tc) return;
  const cl = car.getBoundingClientRect().left; let mejor = null, d = 1e9;
  car.querySelectorAll('.pq').forEach(c => { const x = Math.abs(c.getBoundingClientRect().left - cl - 18); if (x < d) { d = x; mejor = c; } });
  const g = mejor ? mejor.dataset.g : null;
  tc.querySelectorAll('.tzc').forEach(b => b.classList.toggle('on', b.dataset.g === g));
  const on = tc.querySelector('.tzc.on'); if (!on || !car._toco) return;
  const tr = tc.getBoundingClientRect(), br = on.getBoundingClientRect();
  if (br.left < tr.left + 6 || br.right > tr.right - 6) tc.scrollTo({ left: tc.scrollLeft + br.left - tr.left - 24, behavior: 'smooth' });
}
// ---------- por qué es tendencia: cada búsqueda con su foto y el titular que la explica ----------
const PROMO = /promo|bonus|bono|apuesta|betting|odds|cuotas|pron[oó]stico|prediction|how to watch|live stream|d[oó]nde ver|en vivo y gratis/i;
const palabras = t => new Set(sinTilde(t || '').replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w)));
function notaPropia(g) {
  // Busca la misma historia en los medios del portal (trae foto grande y resumen).
  // Debe nombrar lo buscado y además coincidir con los titulares de la tendencia, para no confundir temas.
  const pq = palabras(g.q), ref = new Set((g.n || []).flatMap(y => [...fichas(y.t)]));
  if (!pq.size || !ref.size || !todasNotas.length) return null;
  const lim = Date.now() - 48 * 3600e3, nec = Math.min(pq.size, 2);
  let mejor = null;
  for (const x of todasNotas) {
    if (!x.image || !x.title || !x.date || x.date < lim || x.cat === 'social') continue;
    const px = palabras(x.title); let c = 0; pq.forEach(w => { if (px.has(w) || [...px].some(y => y.startsWith(w))) c++; });
    if (c < nec) continue;
    let r = 0; fichas(x.title).forEach(w => { if (ref.has(w)) r++; });
    if (r >= 2 && (!mejor || x.date > mejor.date)) mejor = x;
  }
  return mejor;
}
function porQueItems() {
  const G = social && social.google || [], out = [];
  for (const g of G) {
    const n = (g.n || []).filter(y => y.t && !PROMO.test(y.t)), propia = notaPropia(g);
    const img = (propia && propia.image) || g.img || (n.find(y => y.img) || {}).img;
    const por = propia ? propia.title : n[0] && n[0].t;
    if (!img || !por) continue;   // siempre con foto y con la explicación
    out.push({ g, img, por, src: propia ? propia.src : n[0].src, propia });
    if (out.length >= 8) break;
  }
  return out;
}
const pqMala = new Set();
function pintarPorQue() {
  const el = $('#nPorQue'); if (!el) return;
  const L = porQueItems().filter(t => !pqMala.has(t.img));
  if (L.length < 3) { el.hidden = true; return; }
  el.hidden = false;
  const car = el.querySelector('.so-car'), x0 = car ? car.scrollLeft : 0;
  const G = social && social.google || [];
  el.innerHTML = `<div class="so-car pq-car" id="pqCar">${L.map((t, i) => { const gi = G.indexOf(t.g); return `<button class="pq" data-i="${i}" data-g="${gi}" style="background-image:${cssUrl(t.img)}">
      <span class="pq-n">${gi + 1}${t.g.tr ? ` · ${esc(fmtTr(t.g.tr))}+ búsquedas` : ''}</span>
      <span class="pq-t"><b>${esc(cap(t.g.q))}</b><small><i>Por qué:</i> ${esc(recorta(t.por, 120))}</small><em>${esc(t.src || '')}</em></span></button>`; }).join('')}</div>`;
  const nc = el.querySelector('.so-car'); if (x0) nc.scrollLeft = x0; marcarDesliza(nc);
  let rafT = 0; nc.addEventListener('scroll', () => { if (!rafT) rafT = requestAnimationFrame(() => { rafT = 0; tendMarca(); }); }, { passive: true });
  ['pointerdown', 'touchstart', 'wheel'].forEach(t => nc.addEventListener(t, () => { nc._toco = 1; }, { passive: true }));
  tendMarca();
  // Si una foto no carga (o llega diminuta), esa tarjeta sale del carrusel: nunca se muestra una tarjeta sin foto.
  L.forEach(t => { const im = new Image(), mala = () => { if (pqMala.has(t.img)) return; pqMala.add(t.img); pintarPorQue(); };
    im.onerror = mala; im.onload = () => { if (im.naturalWidth < 60) mala(); }; im.src = t.img; });
  el.onclick = e => { const b = e.target.closest('.pq'); if (!b) return; const t = L[+b.dataset.i]; metrica('por_que_tend');
    const l = notasTrend(t.g).filter(y => !PROMO.test(y.title)); if (t.propia) l.unshift(t.propia); if (l.length) abrirLector(l[0], l, 0); };
}
const PESADO = /muri[óo]|muert|fallec|asesin|homicid|c[aá]ncer|tragedia|accidente|violaci|abus[oa]|robo|herid|crimen|ataque|disparo|balacera|secuestr|suicid|captur|c[aá]rcel|guerra|cad[aá]ver|droga|sexual|v[ií]ctima|polic[ií]a|fiscal[ií]a|denunci|golpi|maltrat|enferm|hospital|urgencia|quir[óo]fano/i;
const RUIDO_V = /loter[ií]a|chontico|baloto|chance|dorado (ma[ñn]ana|tarde|noche)|cafeterito|paisita|culona|sinuano|super ?astro|astro ?luz|hor[oó]scopo|resultados? del sorteo|sorteo realizado/i;
function virales() {
  // v99: solo lo reciente (3 días; si hay muy poco, hasta 7) y alternando medios, para que uno solo no llene el carrusel.
  const v = new Set(), ahora = Date.now();
  const ok = itemsCat('social').filter(x => x.image && !PESADO.test(x.title + ' ' + x.summary) && !RUIDO_V.test(x.title) && !v.has(x.title) && v.add(x.title));
  let L = ok.filter(x => x.date && ahora - x.date < 3 * 864e5);
  if (L.length < 6) L = ok.filter(x => x.date && ahora - x.date < 7 * 864e5);
  const porSrc = new Map(); L.forEach(x => { const k = x.feed || x.src; if (!porSrc.has(k)) porSrc.set(k, []); porSrc.get(k).push(x); });
  const colas = [...porSrc.values()], out = [];
  while (out.length < 14 && colas.some(c => c.length)) colas.forEach(c => { if (c.length && out.length < 14) out.push(c.shift()); });
  return out;
}
function pintarSocial() {
  const el = $('#sCont'); if (!el) return;
  if (!social && !noti) { el.innerHTML = cargarSocial.hecho ? '<p class="err">No se pudo cargar lo que se mueve en redes. Se reintenta en unos minutos.</p>' : '<span class="skel" style="height:320px;border-radius:20px"></span>'; return; }
  const S = social || {}, G = S.google || [], X = (S.x || []).filter(x => x.t && x.t.length < 50), M = S.musica || [], Y = S.yt || [], V = virales();
  $('#sAct').textContent = 'Para despejarse un rato';
  const sec = (t, s) => `<div class="so-h"><h3>${t}</h3>${s ? `<span>${s}</span>` : ''}</div>`;
  el.innerHTML = `
    ${filaGuardados()}
    ${V.length ? `${sec('Virales y redes', 'desliza')}<div class="so-car so-vir" id="sVir">${V.map((x, i) => `<button class="sv" data-i="${i}" style="background-image:${cssUrl(x.image)}"><span class="sv-t"><small>${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</small><b>${esc(recorta(x.title, 110))}</b></span></button>`).join('')}</div>` : ''}
    ${G.length ? `${sec('Lo más buscado en Google', 'Colombia · hoy')}<div class="so-gg" id="sGoo">${G.slice(0, 8).map((g, i) => `<button class="sg" data-g="${i}"><span class="sg-n">${i + 1}</span>${g.img ? `<img src="${esc(g.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<span class="sg-t"><b>${esc(cap(g.q))}</b><small>${g.tr ? fmtTr(g.tr) + '+ búsquedas' : ''}</small></span></button>`).join('')}</div>` : ''}
    ${M.length ? `${sec('Lo que suena en Colombia', 'top de Spotify hoy')}<div class="so-car so-mus">${M.map(m => `<a class="sm" href="https://open.spotify.com/track/${esc(m.id)}" target="_blank" rel="noopener"><span class="sm-img"${m.img ? ` style="background-image:${cssUrl(m.img)}"` : ''}><i>${m.p}</i></span><b>${esc(m.t)}</b><small>${esc(m.a)}</small></a>`).join('')}</div>` : ''}
    ${(S.playlists || []).length ? `${sec('Playlists sugeridas', 'para cada momento')}<div class="so-car so-cri">${S.playlists.map(p => `<button class="sc" data-pl="${esc(p.id)}"><span class="sc-img"${p.img ? ` style="background-image:${cssUrl(p.img)}"` : ''}><em>${esc(p.g)}</em><i>▶</i></span><b>${esc(p.t)}</b><small>Escuchar aquí</small></button>`).join('')}</div>` : ''}
    <div id="sVers">${htmlVersiculo()}</div>
    <div id="sNf" class="nf-b"></div>
    <div id="sLib" class="nf-b"></div>
    <div id="sPod" class="nf-b"></div>
    ${Y.length ? `${sec('En YouTube Colombia', 'tendencias')}<div class="so-car so-yt">${Y.map(v => `<a class="sy" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener"><span class="sy-img" style="background-image:url('https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg')"><i>▶</i></span><b>${esc(recorta(v.t, 80))}</b></a>`).join('')}</div>` : ''}
    ${X.length ? `${sec('De qué se habla en X', 'Colombia')}<div class="so-x">${X.slice(0, 14).map(x => `<a href="https://x.com/search?q=${encodeURIComponent(x.t)}" target="_blank" rel="noopener"><b>${esc(x.t)}</b>${x.n ? `<small>${esc(fmtN(x.n))}</small>` : ''}</a>`).join('')}</div>` : ''}`;
  el.onclick = e => {
    const v = e.target.closest('.sv'); if (v) { metrica('social_viral'); abrirLector(V[+v.dataset.i], V, +v.dataset.i); return; }
    const g = e.target.closest('.sg'); if (g) { const l = notasTrend(G[+g.dataset.g]); metrica('social_google'); if (l.length) abrirLector(l[0], l, 0); return; }
    const pl = e.target.closest('[data-pl]'); if (pl) { metrica('social_playlist'); const p = (S.playlists || []).find(x => x.id === pl.dataset.pl);
      abrirHoja(p ? p.t : 'Playlist', c => { c.innerHTML = `<iframe class="sp-emb" src="https://open.spotify.com/embed/playlist/${encodeURIComponent(pl.dataset.pl)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe><p class="faint" style="font-size:13px;margin-top:10px">Sin sesión en Spotify se escuchan avances de 30 segundos. <a href="https://open.spotify.com/playlist/${encodeURIComponent(pl.dataset.pl)}" target="_blank" rel="noopener" style="color:var(--a3)">Abrir en Spotify ↗</a></p>`; }); return; }
    const gua = e.target.closest('[data-gua]'); if (gua) { metrica('guar_social:' + gua.dataset.gua); abrirGuardadas(gua.dataset.gua); return; }
    if (clicNetflix(e, S)) return;
    if (clicLibros(e)) return;
    if (clicPodcast(e, S)) return;
    const a = e.target.closest('a'); if (a) metrica(a.classList.contains('sm') ? 'social_musica' : a.classList.contains('sy') ? 'social_yt' : 'social_x');
  };
  pintarNetflix(S); pintarPodcasts(S); pintarLibros();
  $$('.so-car', el).forEach(c => { c._desl = 0; marcarDesliza(c); });
}
setInterval(cargarSocial, 20 * 60e3);

/* ---------- Netflix: sugerencias que cambian ----------
   social.php manda un "pool" de títulos y varias listas (lo más visto, estrenos, en español, por género, joyas).
   "Para hoy" arma cada día una selección nueva sin repetir lo de los días anteriores; los filtros mezclan su lista
   en cada visita (menos "Lo más visto", que va en orden); "Ver otras" trae otra tanda y "Sorpréndeme" propone uno al azar. */
const NF_MOS = 12;
let nfLista = 'hoy';
const nfOrden = {}, nfVistos = new Set();
function nfDatos(S) {
  if (S && S.nf && S.nf.pool && (S.nf.listas || []).length) return S.nf;
  const pool = {}, k = [];   // respaldo: formato anterior (solo lo más visto)
  ((S && S.netflix) || []).forEach(n => { const key = n.k + ':' + n.id; if (!pool[key]) { pool[key] = n; k.push(key); } });
  return k.length ? { pool, listas: [{ id: 'top', n: 'Lo más visto', d: 'lo más visto en Colombia', k }] } : null;
}
const semilla = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
function nfIntercala(ks, n) {   // series y películas alternadas
  const se = ks.filter(k => k.startsWith('tv:')), pe = ks.filter(k => !k.startsWith('tv:')), o = [];
  for (let i = 0; o.length < n && (i < se.length || i < pe.length); i++) { if (se[i]) o.push(se[i]); if (pe[i] && o.length < n) o.push(pe[i]); }
  return o;
}
// Selección del día: la misma durante el día, distinta cada día y sin repetir lo mostrado los 4 días anteriores.
function nfParaHoy(nf) {
  const hoy = ymd(new Date()), reg = store.get('nfDias', {});
  const ya = (reg[hoy] || []).filter(k => nf.pool[k]);
  if (ya.length >= 8) return ya;
  const antes = new Set(Object.keys(reg).filter(d => d !== hoy).flatMap(d => reg[d] || []));
  const todos = shuffle(Object.keys(nf.pool), mulberry32(semilla(hoy)));
  let el = todos.filter(k => !antes.has(k)); if (el.length < NF_MOS) el = el.concat(todos.filter(k => antes.has(k)));
  // primero uno con imagen ancha y buena nota, para la tarjeta grande
  const i0 = el.findIndex(k => nf.pool[k].bg && (nf.pool[k].n || 0) >= 6.5); if (i0 > 0) el.unshift(el.splice(i0, 1)[0]);
  const out = [el[0]].concat(nfIntercala(el.slice(1), NF_MOS - 1)).filter(Boolean);
  const nuevo = {}; Object.keys(reg).filter(d => d < hoy).sort().slice(-4).forEach(d => { nuevo[d] = reg[d]; }); nuevo[hoy] = out; store.set('nfDias', nuevo);
  return out;
}
function nfClaves(nf, id) {
  if (nfOrden[id] && nfOrden[id].every(k => nf.pool[k])) return nfOrden[id];
  const l = nf.listas.find(x => x.id === id);
  return (nfOrden[id] = id === 'hoy' ? nfParaHoy(nf) : !l ? [] : id === 'top' ? l.k.slice(0, 20) : nfIntercala(shuffle(l.k), 20));
}
function nfOtras(nf) {   // otra tanda: lo que no se acaba de mostrar va primero
  const id = nfLista, ahora = new Set(nfClaves(nf, id).slice(0, NF_MOS));
  const base = id === 'hoy' ? Object.keys(nf.pool) : (nf.listas.find(x => x.id === id) || { k: [] }).k;
  const mez = shuffle(base), nuevos = mez.filter(k => !ahora.has(k));
  nfOrden[id] = nfIntercala(nuevos.length >= 6 ? nuevos : mez, 20);
}
const nfNota = n => n.n ? `★ ${String(n.n).replace('.', ',')}` : '';
const nfMeta = n => [n.y, (n.g || [])[0]].filter(Boolean).join(' · ');
function pintarNetflix(S) {
  const el = $('#sNf'); if (!el) return;
  const nf = nfDatos(S); if (!nf) { el.innerHTML = ''; return; }
  if (nfLista !== 'hoy' && !nf.listas.some(l => l.id === nfLista)) nfLista = 'hoy';
  const chips = [{ id: 'hoy', n: 'Para hoy', d: 'una selección distinta cada día' }].concat(nf.listas.length > 1 ? nf.listas : []);
  const act = chips.find(c => c.id === nfLista) || chips[0];
  const ks = nfClaves(nf, nfLista), top = nfLista === 'top';
  let hero = '', resto = ks;
  if (nfLista === 'hoy' && ks.length && nf.pool[ks[0]].bg) {
    const h = nf.pool[ks[0]]; resto = ks.slice(1);
    hero = `<button class="nf-hero" data-nfk="${esc(ks[0])}" style="background-image:${cssUrl(h.bg)}">${marcaPeli(ks[0])}<span class="nf-ht"><em>Para ver hoy · ${esc(h.tipo)}</em><b>${esc(h.t)}</b><small>${esc([nfMeta(h), nfNota(h)].filter(Boolean).join(' · '))}</small>${h.sin ? `<span>${esc(recorta(h.sin, 120))}</span>` : ''}</span></button>`;
  }
  const x0 = (el.querySelector('.nf-chips') || {}).scrollLeft || 0;
  el.innerHTML = `<div class="so-h"><h3>Netflix</h3>${btnMiLista('data-nfmia', 'Mi lista', misPelis.filter(p => !p.visto).length)}</div><p class="so-sub">${esc(cap(act.d || act.n))}</p>
    ${chips.length > 1 ? `<div class="cats nf-chips">${chips.map(c => `<button data-nfl="${esc(c.id)}"${c.id === nfLista ? ' class="on"' : ''}>${esc(c.n)}</button>`).join('')}</div>` : ''}
    ${hero}<div class="so-car so-nf${top ? ' nf-top' : ''}">${resto.slice(0, NF_MOS).map((k, i) => { const n = nf.pool[k]; return `<button class="snf" data-nfk="${esc(k)}" style="--i:${i}"><span class="snf-img"${n.img ? ` style="background-image:${cssUrl(n.img)}"` : ''}>${marcaPeli(k)}${top ? `<span class="nf-r">${i + 1}</span>` : ''}<em>${esc(n.tipo)}</em>${n.n ? `<i>${esc(nfNota(n))}</i>` : ''}</span><b>${esc(n.t)}</b><small>${esc(nfMeta(n))}</small></button>`; }).join('')}</div>
    <div class="nf-acc"><button class="btn pri" data-nfsor>Sorpréndeme</button>${!top && resto.length ? '<button class="btn" data-nfotras>Ver otras ↻</button>' : ''}</div>
    <p class="so-atr">Datos de <a href="https://www.themoviedb.org" target="_blank" rel="noopener">TMDB</a> · disponibilidad de JustWatch. Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB.</p>`;
  const ch = el.querySelector('.nf-chips'); if (ch && x0) ch.scrollLeft = x0;
  const car = el.querySelector('.so-car'); if (car) marcarDesliza(car);
}
function nfFicha(c, s, n, otra) {
  nfVistos.add(n.k + ':' + n.id);
  const h2 = s && s.querySelector('.hoja-top h2'); if (h2) h2.textContent = n.t;
  c.innerHTML = `${n.bg ? `<div class="nf-fbg" style="background-image:${cssUrl(n.bg)}"></div>` : ''}<div class="nf-f">${n.img ? `<img src="${esc(n.img)}" alt="">` : ''}<div><span class="cat" style="--c:#e50914">${esc(n.tipo)}</span><h3>${esc(n.t)}</h3><small>${esc([n.y, (n.g || []).join(', ')].filter(Boolean).join(' · '))}${n.n ? ` · ★ ${esc(String(n.n).replace('.', ','))} en TMDB` : ''}</small></div></div>${n.sin ? `<p>${esc(n.sin)}</p>` : ''}
    <div class="mi-g" data-nfgf></div>
    <div class="pie"><a class="btn pri" href="https://www.netflix.com/search?q=${encodeURIComponent(n.t)}" target="_blank" rel="noopener">Buscar en Netflix ↗</a>${otra ? '<button class="btn" data-nfotra>Otra sugerencia ↻</button>' : ''}<a class="btn" href="https://www.themoviedb.org/${encodeURIComponent(n.k)}/${encodeURIComponent(n.id)}" target="_blank" rel="noopener">Ficha en TMDB</a></div>`;
  const b = c.querySelector('[data-nfotra]'); if (b) b.onclick = () => { metrica('nf_otra'); const m = otra(); if (m) { nfFicha(c, s, m, otra); c.scrollTop = 0; } };
  fichaPeliGuardar(c.querySelector('[data-nfgf]'), n);
}
function nfAlAzar(nf) {   // de la lista elegida (o de todo en "Para hoy"): primero lo no visto y bien calificado
  const l = nf.listas.find(x => x.id === nfLista), base = nfLista !== 'hoy' && l ? l.k : Object.keys(nf.pool);
  const nuevos = base.filter(k => !nfVistos.has(k)), buenos = nuevos.filter(k => (nf.pool[k].n || 0) >= 6.5);
  const de = buenos.length ? buenos : nuevos.length ? nuevos : base;
  return de.length ? nf.pool[de[Math.floor(Math.random() * de.length)]] : null;
}
function clicNetflix(e, S) {
  const nf = nfDatos(S); if (!nf || !e.target.closest('#sNf')) return false;
  if (e.target.closest('[data-nfmia]')) { abrirGuardadas('pelis'); return true; }
  const g = e.target.closest('[data-nfg]');
  if (g) { e.preventDefault(); const n = nf.pool[g.dataset.nfg]; if (n) { alternarPeli(n); metrica('nf_guardar'); } return true; }
  const ch = e.target.closest('[data-nfl]');
  if (ch) { if (ch.dataset.nfl !== nfLista) { nfLista = ch.dataset.nfl; metrica('nf_lista:' + nfLista); pintarNetflix(S); const car = $('#sNf .so-car'); if (car) car.scrollLeft = 0; } return true; }
  if (e.target.closest('[data-nfotras]')) { metrica('nf_otras'); nfOtras(nf); pintarNetflix(S); const car = $('#sNf .so-car'); if (car && car.scrollTo) car.scrollTo({ left: 0, behavior: 'smooth' }); return true; }
  if (e.target.closest('[data-nfsor]')) { metrica('nf_sorprende'); const n = nfAlAzar(nf); if (n) abrirHoja(n.t, (c, s) => nfFicha(c, s, n, () => nfAlAzar(nf))); return true; }
  const b = e.target.closest('[data-nfk]');
  if (b) { const n = nf.pool[b.dataset.nfk]; if (n) { metrica('social_netflix'); abrirHoja(n.t, (c, s) => nfFicha(c, s, n)); } return true; }
  return false;
}

/* ---------- Podcasts: lo que se escucha en Colombia, por categoría ----------
   social.php manda un "pool" de programas y varias listas: lo más escuchado y en tendencia (Spotify Colombia)
   y una por categoría (entrevistas, finanzas, comedia, deportes…), que mezcla Spotify con el ranking de Apple Podcasts.
   Las dos primeras van en orden y numeradas; las demás se mezclan en cada visita y "Ver otros" trae otra tanda.
   La ficha deja escuchar ahí mismo (reproductor de Spotify) o abrir el programa en Spotify, Apple Podcasts o YouTube. */
const POD_MOS = 12, POD_C = '#a855f7';
let podLista = 'top';
const podOrden = {};
function podDatos(S) { const p = S && S.pod; return p && p.pool && (p.listas || []).length ? p : null; }
const podRank = id => id === 'top' || id === 'tend';
function podClaves(p, id) {
  if (podOrden[id] && podOrden[id].every(k => p.pool[k])) return podOrden[id];
  const l = p.listas.find(x => x.id === id); if (!l) return [];
  return (podOrden[id] = podRank(id) ? l.k.slice(0, 20) : shuffle(l.k).slice(0, 20));
}
function podOtros(p) {   // otra tanda: lo que no se acaba de mostrar va primero
  const l = p.listas.find(x => x.id === podLista); if (!l) return;
  const ahora = new Set(podClaves(p, podLista).slice(0, POD_MOS));
  podOrden[podLista] = shuffle(l.k.filter(k => !ahora.has(k))).concat(shuffle([...ahora])).slice(0, 20);
}
const podCat = (p, n) => { const c = (n.c || [])[0], l = c && p.listas.find(x => x.id === c); return l ? l.n : 'Podcast'; };
const podMv = n => n.mv === 'UP' ? '<span class="pod-mv up" title="Sube en el ranking">▲</span>' : n.mv === 'NEW' ? '<span class="pod-mv">Nuevo</span>' : '';
const podTarjeta = (p, k, i, num) => { const n = p.pool[k];
  return `<span class="spod-img"${n.img ? ` style="background-image:${cssUrl(n.img)}"` : ''}>${num ? `<i>${i + 1}</i>${podMv(n)}` : ''}${n.img ? '' : `<em>${esc(recorta(n.t, 40))}</em>`}</span><b>${esc(n.t)}</b><small>${esc(n.a || podCat(p, n))}</small>`; };
function pintarPodcasts(S) {
  const el = $('#sPod'); if (!el) return;
  const p = podDatos(S); if (!p) { el.innerHTML = ''; return; }
  if (!p.listas.some(l => l.id === podLista)) podLista = p.listas[0].id;
  const act = p.listas.find(l => l.id === podLista), ks = podClaves(p, podLista), num = podRank(podLista);
  const x0 = (el.querySelector('.pod-chips') || {}).scrollLeft || 0;
  el.innerHTML = `<div class="so-h"><h3>Podcasts</h3><span>${esc(cap(act.d || act.n))}</span></div>
    ${p.listas.length > 1 ? `<div class="cats pod-chips">${p.listas.map(c => `<button data-podl="${esc(c.id)}"${c.id === podLista ? ' class="on"' : ''}>${esc(c.n)}</button>`).join('')}</div>` : ''}
    <div class="so-car so-pod">${ks.slice(0, POD_MOS).map((k, i) => `<button class="spod" data-podk="${esc(k)}">${podTarjeta(p, k, i, num)}</button>`).join('')}</div>
    ${!num && act.k.length > POD_MOS ? '<div class="nf-acc"><button class="btn" data-podotros>Ver otros ↻</button></div>' : ''}
    <p class="so-atr">Según los rankings públicos de Spotify y Apple Podcasts en Colombia. Se actualiza varias veces al día.</p>`;
  const ch = el.querySelector('.pod-chips'); if (ch && x0) ch.scrollLeft = x0;
  const car = el.querySelector('.so-car'); if (car) marcarDesliza(car);
}
function podFicha(c, s, n, p) {
  const h2 = s && s.querySelector('.hoja-top h2'); if (h2) h2.textContent = n.t;
  const q = encodeURIComponent(n.t);
  const sp = n.sp ? `https://open.spotify.com/show/${encodeURIComponent(n.sp)}` : `https://open.spotify.com/search/${q}/podcasts`;
  c.innerHTML = `<div class="nf-f">${n.img ? `<img src="${esc(n.img)}" alt="">` : ''}<div><span class="cat" style="--c:${POD_C}">${esc(p ? podCat(p, n) : 'Podcast')}</span><h3>${esc(n.t)}</h3>${n.a ? `<small>${esc(n.a)}</small>` : ''}</div></div>${n.d ? `<p>${esc(n.d)}</p>` : ''}
    ${n.sp ? `<iframe class="sp-emb pod-emb" src="https://open.spotify.com/embed/show/${encodeURIComponent(n.sp)}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>` : ''}
    <div class="pie"><a class="btn pri" href="${esc(sp)}" target="_blank" rel="noopener">${n.sp ? 'Abrir en Spotify' : 'Buscar en Spotify'} ↗</a>${n.ap ? `<a class="btn" href="https://podcasts.apple.com/co/podcast/id${encodeURIComponent(n.ap)}" target="_blank" rel="noopener">Apple Podcasts ↗</a>` : ''}<a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(n.t + ' podcast')}" target="_blank" rel="noopener">Buscar en YouTube ↗</a></div>`;
}
function abrirPodcast(p, k, ev) { const n = p.pool[k]; if (!n) return; metrica(ev || 'social_podcast'); abrirHoja(n.t, (c, s) => podFicha(c, s, n, p)); }
function clicPodcast(e, S) {
  const p = podDatos(S); if (!p || !e.target.closest('#sPod')) return false;
  const ch = e.target.closest('[data-podl]');
  if (ch) { if (ch.dataset.podl !== podLista) { podLista = ch.dataset.podl; metrica('pod_lista:' + podLista); pintarPodcasts(S); const car = $('#sPod .so-car'); if (car) car.scrollLeft = 0; } return true; }
  if (e.target.closest('[data-podotros]')) { metrica('pod_otros'); podOtros(p); pintarPodcasts(S); const car = $('#sPod .so-car'); if (car && car.scrollTo) car.scrollTo({ left: 0, behavior: 'smooth' }); return true; }
  const b = e.target.closest('[data-podk]'); if (b) { abrirPodcast(p, b.dataset.podk); return true; }
  return false;
}


/* ---------- Versículo del día (Reina-Valera 1960; se lee completo en YouVersion) ---------- */
let versiculo = null;
// v104: el versículo es del día de Colombia. Si lo guardado es de otro día, se pide de nuevo (y la fecha en la dirección evita copias viejas en el camino).
const hoyVers = () => ymd(hoyCO());
async function cargarVersiculo() {
  const hoy = hoyVers(), c = store.get('c:versiculo', null);
  if (c && c.d && c.d.fecha !== hoy) store.set('c:versiculo', { t: 0, d: c.d });
  try { const v = await datos('versiculo', 'versiculo.php?d=' + hoy, 120); if (v && v.texto) versiculo = v; } catch (e) { fallo(e); } pintarVersiculo();
}
const textoVers = t => String(t || '').trim().replace(/[,;:]+$/, '…');
function htmlVersiculo() {
  const v = versiculo; if (!v) return '';
  const dia = v.fecha ? fCorta(deYmd(v.fecha)) : '';
  return `<div class="cardx vd"><div class="vd-fondo" style="background-image:url('${imgVersiculo()}')"></div><div class="lbl"><span>Versículo del día${dia ? ` · ${esc(dia)}` : ''}</span><span class="faint">${esc(v.version)}</span></div>
    <blockquote>${esc(textoVers(v.texto))}</blockquote><div class="vd-ref">${esc(v.ref)}</div>
    <div class="vd-acc"><a class="btn" href="${esc(v.yv)}" target="_blank" rel="noopener">Leer en YouVersion ↗</a><button class="btn pri" data-vimg>Compartir imagen</button></div></div>`;
}
function pintarVersiculo() { $$('#sVers, [data-vers]').forEach(el => { el.innerHTML = htmlVersiculo(); }); }   // v104: también la tarjeta del scroll del inicio   // v97: también en Social
// Imagen propia del versículo (fondo generado, nada copiado de otras apps): se ve en la tarjeta y se comparte como foto.
const PALETAS_V = [['#0f3b46', '#1f8a70', '#f2c14e'], ['#1b1f3b', '#5b4b8a', '#f39c6b'], ['#0b2545', '#13315c', '#8da9c4'], ['#2d1e2f', '#a23b72', '#f18f01'], ['#102a43', '#1d6f72', '#c6e2a7'], ['#3a1c32', '#7b3f61', '#f7c59f'], ['#0d1b2a', '#415a77', '#e0e1dd']];
let _vimg = null;
function lienzoVersiculo(w, h, conTexto) {
  const v = versiculo, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const n = diaN(hoy0()), [a, b, l] = PALETAS_V[n % PALETAS_V.length], rnd = mulberry32(n * 31 + 7);
  const fondo = g.createLinearGradient(0, 0, w, h); fondo.addColorStop(0, a); fondo.addColorStop(1, b); g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  // luz suave, como amanecer
  const sol = g.createRadialGradient(w * (.25 + rnd() * .5), h * (.18 + rnd() * .2), 0, w * .5, h * .25, w * .9);
  sol.addColorStop(0, l + 'cc'); sol.addColorStop(.35, l + '33'); sol.addColorStop(1, l + '00'); g.fillStyle = sol; g.fillRect(0, 0, w, h);
  // montañas en capas
  for (let k = 0; k < 3; k++) {
    g.beginPath(); const base = h * (.62 + k * .12); g.moveTo(0, h); g.lineTo(0, base);
    for (let x = 0; x <= w; x += w / 8) g.lineTo(x, base - (rnd() * .12 + .02) * h * (1 - k * .25));
    g.lineTo(w, h); g.closePath(); g.fillStyle = `rgba(0,0,0,${.18 + k * .14})`; g.fill();
  }
  if (!conTexto) return c;
  const pad = w * .09, maxW = w - pad * 2; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = w * .02;
  let fs = w * .062; const lineas = t => { g.font = `500 ${fs}px Georgia, 'Times New Roman', serif`; const out = []; let cur = ''; for (const p of t.split(' ')) { const pr = cur ? cur + ' ' + p : p; if (g.measureText(pr).width > maxW && cur) { out.push(cur); cur = p; } else cur = pr; } if (cur) out.push(cur); return out; };
  const tv = textoVers(v.texto); let L = lineas('“' + tv + '”'); while (L.length * fs * 1.4 > h * .52 && fs > w * .035) { fs *= .92; L = lineas('“' + tv + '”'); }
  const alto = L.length * fs * 1.4, y0 = h * .44 - alto / 2;
  L.forEach((t, i) => g.fillText(t, w / 2, y0 + (i + 1) * fs * 1.4 - fs * .35));
  g.font = `700 ${w * .038}px system-ui, sans-serif`; g.fillStyle = l; g.fillText(v.ref.toUpperCase(), w / 2, y0 + alto + w * .08);
  g.font = `400 ${w * .026}px system-ui, sans-serif`; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('Reina-Valera 1960', w / 2, y0 + alto + w * .125);
  g.shadowBlur = 0; g.font = `600 ${w * .03}px Georgia, serif`; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('Hoy.  ·  ' + location.host, w / 2, h - w * .06);
  return c;
}
function imgVersiculo() { if (!_vimg || _vimg.n !== diaN(hoy0())) _vimg = { n: diaN(hoy0()), u: lienzoVersiculo(600, 340, false).toDataURL('image/jpeg', .8) }; return _vimg.u; }
async function compartirVersiculo() {
  if (!versiculo) return; metrica('versiculo_imagen');
  const c = lienzoVersiculo(1080, 1350, true), blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  const archivo = new File([blob], `versiculo-${ymd(hoy0())}.jpg`, { type: 'image/jpeg' });
  compartirTodo({ titulo: 'Versículo del día', texto: `«${textoVers(versiculo.texto)}» ${versiculo.ref} (RVR1960)`, archivo, origen: 'versiculo' });
}
document.addEventListener('click', e => { if (e.target.closest('[data-vimg]')) compartirVersiculo(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-vcomp]'); if (!b || !versiculo) return; compartirTodo({ origen: 'versiculo_texto', texto: `«${textoVers(versiculo.texto)}» ${versiculo.ref} (RVR1960)`, url: location.origin }); });

/* ---------- Encabezado: "Hoy." y la hora llevan a la pestaña Hoy ---------- */
// "Hoy." es el botón de inicio (como en cualquier app); la fecha y la hora abren "Tu día"
const irInicio = () => { irTab('p-noticias'); reiniciarSeccion('p-noticias'); };
const irTuDia = () => { metrica('tu_dia'); irTab('p-hoy'); };
[['.top .marca', irInicio, 'Ir al inicio'], ['#tHora', irTuDia, 'Tu día: clima, efemérides y festivos']].forEach(([q, fn, lab]) => { const el = $(q); if (!el) return;
  el.setAttribute('role', 'button'); el.setAttribute('aria-label', lab); el.title = lab; el.tabIndex = 0; el.style.cursor = 'pointer';
  el.onclick = fn; el.onkeydown = e => { if (e.key === 'Enter') fn(); }; });

/* ---------- Chips con más opciones: degradado en el borde y un empujoncito la primera vez ---------- */
function marcarDesliza(el) {
  if (!el || el._desl) return; el._desl = 1;
  const upd = () => { const max = el.scrollWidth - el.clientWidth; el.classList.toggle('f-izq', el.scrollLeft > 4); el.classList.toggle('f-der', el.scrollLeft < max - 4); };
  el.addEventListener('scroll', upd, { passive: true }); new ResizeObserver(upd).observe(el); upd();
  const k = 'nudge:' + (el.id || el.className);
  const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect();
    if (sessionStorage.getItem(k) || el.scrollWidth - el.clientWidth < 30 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try { sessionStorage.setItem(k, 1); } catch (e) { fallo(e); }
    setTimeout(() => { if (el.scrollLeft > 4) return; el.scrollTo({ left: 56, behavior: 'smooth' }); setTimeout(() => el.scrollTo({ left: 0, behavior: 'smooth' }), 650); }, 900); });
  io.observe(el);
}
new MutationObserver(() => $$('.cats').forEach(marcarDesliza)).observe($('#bloques'), { childList: true, subtree: true });
$$('.cats').forEach(marcarDesliza);

