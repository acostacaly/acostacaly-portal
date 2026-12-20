/* =========================================================
   v141 · FICHA DEL PARTIDO (fútbol)
   Tocar cualquier partido abre su ficha: goles con autor, asistencia y minuto, tarjetas, cambios,
   estadísticas, alineaciones, estadio, árbitro y los últimos enfrentamientos.
   Fuente: el resumen público de ESPN (gratis, sin clave). Igual que el resto de Deportes, cada teléfono
   lo pide directo (ESPN bloqueó al servidor), así que la carga se reparte entre los usuarios y no hay
   un servidor propio que se sature. La ficha queda en memoria: terminado no se vuelve a pedir; en vivo,
   cada 45 segundos solo mientras la ficha esté abierta.
   Algunas ligas (por ejemplo la Copa Colombia) no traen alineaciones ni estadísticas en ESPN: ahí la
   ficha muestra goles, expulsiones, estadio y enfrentamientos, y lo dice.
   ========================================================= */
const fichaCache = new Map();
function buscaPartido(id) {
  if (depDatos) for (const l in depDatos.ligas) for (const p of depDatos.ligas[l]) if (String(p.id) === String(id)) return { p, l };
  return null;
}
const FP_STATS = [['possessionPct', 'Posesión', '%'], ['totalShots', 'Remates'], ['shotsOnTarget', 'Remates al arco'], ['wonCorners', 'Tiros de esquina'],
  ['foulsCommitted', 'Faltas'], ['offsides', 'Fueras de lugar'], ['yellowCards', 'Amarillas'], ['redCards', 'Rojas'], ['saves', 'Atajadas'], ['accuratePasses', 'Pases completos']];
// "45'+2'" → 45.02 (para ordenar); minutos sin número van al final
const minNum = m => { const x = /(\d+)(?:\D+(\d+))?/.exec(m || ''); return x ? +x[1] + (x[2] ? +x[2] / 100 : 0) : 999; };
const minEs = m => String(m || '').replace(/'/g, '′');
function compactaFicha(j, p) {
  const h = ((j.header || {}).competitions || [])[0] || {}, comp = h.competitors || [];
  const casa = comp.find(c => c.homeAway === 'home') || {}, fuera = comp.find(c => c.homeAway === 'away') || {};
  const idL = String(p.loc.tid || casa.id || ''), idV = String(p.vis.tid || fuera.id || '');
  const lado = id => String(id) === idL ? 'l' : String(id) === idV ? 'v' : '';
  const nom = a => (a || {}).shortName || (a || {}).displayName || '';
  const ev = [], ya = new Set(), pon = e => { const k = e.k + e.l + e.m + (e.k === 'c' ? e.j : ''); if (!e.j || ya.has(k)) return; ya.add(k); ev.push(e); };
  for (const d of h.details || []) {
    const l = lado((d.team || {}).id); if (!l || d.shootout) continue;
    const ps = (d.participants || []).map(x => nom(x.athlete)), m = minEs((d.clock || {}).displayValue);
    if (d.scoringPlay) pon({ k: 'g', m, j: ps[0] || '', a: d.ownGoal || d.penaltyKick ? '' : ps[1] || '', l, x: d.ownGoal ? 'ag' : d.penaltyKick ? 'pen' : '' });
    else if (d.redCard) pon({ k: 'r', m, j: ps[0] || '', l });
    else if (d.yellowCard) pon({ k: 'a', m, j: ps[0] || '', l });
  }
  // Alineaciones; de cada jugador salen también sus amarillas, rojas y cambios con el minuto
  const al = {};
  for (const r of j.rosters || []) {
    const l = lado((r.team || {}).id) || (r.homeAway === 'home' ? 'l' : r.homeAway === 'away' ? 'v' : ''); if (!l || !(r.roster || []).length) continue;
    const jug = r.roster.map(x => ({ n: nom(x.athlete), nu: x.jersey || '', po: (x.position || {}).abbreviation || '', ti: !!x.starter, en: !!x.subbedIn, sa: !!x.subbedOut }));
    al[l] = { f: r.formation || '', ti: jug.filter(x => x.ti), su: jug.filter(x => !x.ti && x.en) };
    for (const x of r.roster) for (const pl of x.plays || []) {
      const m = minEs((pl.clock || {}).displayValue), n = nom(x.athlete);
      if (pl.yellowCard) pon({ k: 'a', m, j: n, l });
      if (pl.redCard) pon({ k: 'r', m, j: n, l });
      if (pl.substitution && x.subbedIn) pon({ k: 'c', m, j: n, s: nom((x.subbedInFor || {}).athlete), l });
    }
  }
  // keyEvents: completa tarjetas (y goles) en las ligas que no traen alineaciones
  for (const k of j.keyEvents || []) {
    const t = ((k.type || {}).type || '').toLowerCase(), l = lado((k.team || {}).id); if (!l || k.shootout) continue;
    const n = nom(((k.participants || [])[0] || {}).athlete), m = minEs((k.clock || {}).displayValue);
    if (k.scoringPlay) pon({ k: 'g', m, j: n, a: '', l, x: /own/.test(t) ? 'ag' : /penalty/.test(t) ? 'pen' : '' });
    else if (/red-card/.test(t)) pon({ k: 'r', m, j: n, l });
    else if (/yellow-card/.test(t)) pon({ k: 'a', m, j: n, l });
  }
  ev.sort((a, b) => minNum(a.m) - minNum(b.m));
  // Estadísticas por equipo
  const st = {};
  for (const t of (j.boxscore || {}).teams || []) {
    const l = lado((t.team || {}).id) || (t.homeAway === 'home' ? 'l' : t.homeAway === 'away' ? 'v' : ''); if (!l || !(t.statistics || []).length) continue;
    st[l] = Object.fromEntries((t.statistics || []).map(x => [x.name, x.displayValue]));
  }
  const gi = j.gameInfo || {}, ven = gi.venue || {}, addr = ven.address || {};
  const arb = ((gi.officials || []).find(o => /referee|árbitro/i.test(((o.position || {}).displayName || ''))) || (gi.officials || [])[0] || {}).displayName || '';
  // Últimos enfrentamientos (hasta 5)
  const h2h = [];
  for (const g of [...(j.headToHeadGames || []), ...(j.seasonseries || [])]) for (const e of g.events || []) {
    if (String(e.id) === String(p.id)) continue;   // la serie trae también este mismo partido
    const cs = e.competitors || [], a = cs.find(c => c.homeAway === 'home'), b = cs.find(c => c.homeAway === 'away');
    if (a && b && a.team && b.team) { if (!h2h.some(x => x.id === e.id)) h2h.push({ id: e.id, f: e.date || e.gameDate || '', a: a.team.displayName || '', ga: a.score ?? '', b: b.team.displayName || '', gb: b.score ?? '', c: e.competitionName || '' }); }
    else if (e.homeTeamScore !== undefined) {   // otra forma en que ESPN lo manda (lastFiveGames)
      if (!h2h.some(x => x.id === e.id)) h2h.push({ id: e.id, f: e.gameDate || '', a: '', ga: e.homeTeamScore, b: '', gb: e.awayTeamScore, c: e.competitionName || '' });
    }
  }
  // Forma de cada uno (últimos 5) antes del partido
  const forma = {};
  for (const g of j.lastFiveGames || []) { const l = lado((g.team || {}).id); if (l) forma[l] = (g.events || []).map(e => ({ W: 'G', L: 'P', D: 'E' })[e.gameResult] || '').filter(Boolean).slice(-5); }
  // Estado fresco del encabezado (sirve en vivo)
  const ty = ((h.status || {}).type) || {}, sc = c => c && c.score !== undefined && c.score !== '' ? (typeof c.score === 'object' ? c.score.displayValue : c.score) : null;
  return { ev, al, st, sede: ven.fullName || p.sede || '', ciudad: addr.city || '', publico: +gi.attendance || 0, arb, h2h: h2h.filter(x => x.a).sort((x, y) => String(y.f).localeCompare(String(x.f))).slice(0, 5), forma,
    est: ty.state || '', min: (h.status || {}).displayClock || '', gL: sc(casa), gV: sc(fuera), t: Date.now() };
}
async function cargarFicha(p, slug, forzar) {
  const c = fichaCache.get(p.id), vida = p.st === 'post' ? 6 * 36e5 : p.st === 'in' ? 40e3 : 10 * 60e3;
  if (c && !forzar && Date.now() - c.t < vida) return c;
  const j = await getJSON(`${ESPN}/site/v2/sports/soccer/${slug}/summary?event=${encodeURIComponent(p.id)}`, 15000);
  const f = compactaFicha(j, p); fichaCache.set(p.id, f);
  if (fichaCache.size > 40) fichaCache.delete(fichaCache.keys().next().value);
  return f;
}
function htmlFicha(p, l, f) {
  const d = defPartido(p), pe = d.pe, vivo = (f && f.est ? f.est : p.st) === 'in', post = (f && f.est ? f.est : p.st) === 'post';
  const gL = f && f.gL !== null && f.gL !== undefined ? f.gL : p.loc.g, gV = f && f.gV !== null && f.gV !== undefined ? f.gV : p.vis.g;
  const liga = p.comp || nomLiga(l) || '';
  const est = vivo ? `<span class="vivo">EN VIVO</span> <b>${esc((f && f.min) || p.min || '')}</b>` : post ? `Final${d.pen ? ' · penales' : d.aet ? ' · tiempo extra' : ''}` : `${esc(cap(etiquetaDia(p.f)))} · ${esc(horaCorta(p.f))}`;
  const eqH = (t, lado) => `<div class="fp-eq">${t.logo ? `<img src="${esc(t.logo)}" alt="" onerror="this.style.visibility='hidden'">` : '<i></i>'}<b>${esc(t.full || t.n)}</b>${f && f.forma && f.forma[lado] && f.forma[lado].length && !post && !vivo ? `<span class="me-forma">${f.forma[lado].map(r => `<i class="r${r}">${r}</i>`).join('')}</span>` : ''}</div>`;
  let h = `<div class="fp-top${vivo ? ' en-vivo' : ''}"><div class="fp-liga">${esc(liga)}${post || vivo ? ` · ${esc(cap(fechaCorta(p.f)))}` : ''}</div>
    <div class="fp-mar">${eqH(p.loc, 'l')}<div class="fp-res">${post || vivo ? `<span>${esc(gL ?? '–')}</span><em>–</em><span>${esc(gV ?? '–')}</span>` : '<em class="fp-vs">vs.</em>'}</div>${eqH(p.vis, 'v')}</div>
    <div class="fp-est">${est}</div>
    ${pe ? `<div class="fp-pen">Penales: ${esc(p.loc.n)} ${pe.l} – ${pe.v} ${esc(p.vis.n)}</div>` : ''}
    ${p.nota ? `<div class="fp-nota">${esc([p.loc, p.vis].reduce((t, e) => e.ab ? t.replace(new RegExp('\\b' + e.ab + '\\b', 'g'), e.n) : t, notaEs(p.nota)))}</div>` : ''}</div>`;
  if (!f) return h + '<span class="skel" style="height:160px;margin-top:14px"></span>';
  if (f.err) return h + `<p class="err" style="text-align:center;padding:18px 6px">No se pudo cargar el detalle del partido. Revisa tu conexión.</p><div class="pie"><button class="btn" data-fp-otra>Intentar de nuevo</button></div>`;
  // Lo que pasó: goles, tarjetas y cambios, en orden de minuto
  const ICF = { g: '⚽', a: '<i class="fp-tj am"></i>', r: '<i class="fp-tj ro"></i>', c: '⇄' };
  const linea = e => {
    const txt = e.k === 'g' ? `<b>${esc(e.j)}</b>${e.x === 'pen' ? ' <small>(penal)</small>' : e.x === 'ag' ? ' <small>(en contra)</small>' : ''}${e.a ? `<small>asistencia de ${esc(e.a)}</small>` : ''}`
      : e.k === 'c' ? `<span>Entra <b>${esc(e.j)}</b></span>${e.s ? `<small>sale ${esc(e.s)}</small>` : ''}` : `<span>${esc(e.j)}</span>${e.k === 'r' ? '<small>expulsado</small>' : e.k === 'a' ? '<small>amarilla</small>' : ''}`;
    return `<div class="fp-ev ${e.l === 'l' ? 'izq' : 'der'} k-${e.k}"><span class="fp-m">${esc(e.m)}</span><span class="fp-ic">${ICF[e.k]}</span><span class="fp-tx">${txt}</span></div>`;
  };
  if (f.ev.length) h += `<div class="sec-t">Lo que pasó</div><div class="fp-evs">${f.ev.map(linea).join('')}</div>`;
  else if (post || vivo) h += `<div class="sec-t">Lo que pasó</div><p class="faint fp-vacio">${+gL || +gV ? 'ESPN no publicó quién hizo los goles en esta competición.' : 'Sin goles ni expulsiones.'}</p>`;
  // Estadísticas en barras (la del local a la izquierda)
  if (f.st.l && f.st.v) {
    const filas = FP_STATS.filter(([k]) => f.st.l[k] !== undefined && f.st.v[k] !== undefined).map(([k, n, u]) => {
      const a = parseFloat(f.st.l[k]) || 0, b = parseFloat(f.st.v[k]) || 0, tot = a + b || 1;
      return `<div class="fp-st"><div class="fp-st-h"><b>${esc(f.st.l[k])}${u || ''}</b><span>${n}</span><b>${esc(f.st.v[k])}${u || ''}</b></div><div class="fp-bar"><i style="width:${(a / tot * 100).toFixed(1)}%"></i><i style="width:${(b / tot * 100).toFixed(1)}%"></i></div></div>`;
    }).join('');
    if (filas) h += `<div class="sec-t">Estadísticas</div><div class="fp-sts">${filas}</div>`;
  }
  // Alineaciones
  if (f.al.l || f.al.v) {
    const col = (t, a) => !a ? '<div></div>' : `<div class="fp-al"><div class="fp-al-h">${esc(t.n)}${a.f ? ` <small>${esc(a.f)}</small>` : ''}</div>${a.ti.map(x => `<div class="fp-j"><i>${esc(x.nu)}</i><span>${esc(x.n)}</span>${x.sa ? '<small class="fp-sale" title="Salió">⇄</small>' : ''}</div>`).join('')}${a.su.length ? `<div class="fp-al-s">Entraron</div>${a.su.map(x => `<div class="fp-j su"><i>${esc(x.nu)}</i><span>${esc(x.n)}</span></div>`).join('')}` : ''}</div>`;
    h += `<div class="sec-t">Alineaciones</div><div class="fp-als">${col(p.loc, f.al.l)}${col(p.vis, f.al.v)}</div>`;
  }
  // Datos
  const datos = [[f.sede ? 'Estadio' : '', [f.sede, f.ciudad].filter(Boolean).join(', ')], [f.arb ? 'Árbitro' : '', f.arb], [f.publico ? 'Público' : '', f.publico ? nf(f.publico, 0) + ' personas' : '']].filter(([k, v]) => k && v);
  if (datos.length) h += `<div class="sec-t">Datos del partido</div><div class="fp-datos">${datos.map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
  if (f.h2h.length) h += `<div class="sec-t">Últimos enfrentamientos</div><div class="fp-h2h">${f.h2h.map(x => `<div><small>${x.f ? esc(fCorta(new Date(x.f))) : ''}${x.c ? ' · ' + esc(x.c.replace(/^\d{4}(-\d{2})?\s+/, '')) : ''}</small><span>${esc(x.a)} <b>${esc(x.ga)} – ${esc(x.gb)}</b> ${esc(x.b)}</span></div>`).join('')}</div>`;
  if (!f.al.l && !f.al.v && !(f.st.l && f.st.v) && (post || vivo)) h += '<p class="leyenda-c">Para esta competición ESPN no publica alineaciones ni estadísticas. Se muestran los goles, las expulsiones y los datos que sí trae.</p>';
  h += `<p class="leyenda-c">Datos de ESPN${vivo ? ' · se actualiza solo cada 45 segundos' : ''}.</p>`;
  return h;
}
function abrirPartido(id) {
  const x = buscaPartido(id); if (!x) return;
  const { p, l } = x, slug = p.lg || (l !== 'seleccion' ? l : '');
  metrica('ficha_partido:' + (p.st || ''));
  abrirHoja(`${p.loc.n} vs. ${p.vis.n}`, (c, hoja) => {
    let f = slug ? fichaCache.get(p.id) || null : { ev: p.ev || [], al: {}, st: {}, h2h: [], forma: {}, sede: p.sede || '' }, reloj = 0;
    const pinta = () => { const y = buscaPartido(id) || x; c.innerHTML = htmlFicha(y.p, y.l, f); };
    const pedir = forzar => { if (!slug) return; const y = buscaPartido(id) || x;
      cargarFicha(y.p, slug, forzar).then(r => { f = r; }).catch(() => { if (!f || f.err) f = { err: 1 }; }).finally(() => { if (hoja.isConnected) pinta(); }); };
    pinta(); pedir(false);
    c.addEventListener('click', e => { if (e.target.closest('[data-fp-otra]')) { f = null; pinta(); pedir(true); } });
    if (p.st === 'in' || (p.st === 'pre' && new Date(p.f) - Date.now() < 30 * 60e3)) reloj = setInterval(() => {
      if (!hoja.isConnected) { clearInterval(reloj); return; }
      if (!document.hidden) pedir(true);
    }, 45e3);
  });
}
// Un toque en cualquier partido de fútbol (Deportes, Mi equipo, buscador, inicio) abre su ficha.
// Va en la fase de captura para ganarle al toque de la tarjeta del inicio, que lleva a Deportes.
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('.pt[data-pt]'); if (!t) return;
  e.stopPropagation(); e.preventDefault();
  try { abrirPartido(t.dataset.pt); } catch (er) { fallo(er); }
}, true);
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const t = e.target.closest && e.target.closest('.pt[data-pt]'); if (!t || t !== e.target) return;
  e.preventDefault(); try { abrirPartido(t.dataset.pt); } catch (er) { fallo(er); }
});
