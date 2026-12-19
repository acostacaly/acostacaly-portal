
/* =========================================================
   LIGA (v42+): apodo, reto por enlace, rival del reto y ranking del día.
   Habla con /liga.php. Sin registro: solo un apodo y, si la persona quiere, su ciudad.
   ========================================================= */
const LIGA_URL = '/liga.php';
const JNOM = { bloques: 'Bloques', sudoku: 'Sudoku', acueducto: 'Acueducto', fruteria: 'Frutería', palabra: 'Enredo' };
const JEMO = { bloques: '🧱', sudoku: '🧩', acueducto: '💧', fruteria: '🍓', palabra: '🧶' };
let JOP = null;   // opciones del próximo juego que se abre (un reto que llegó por enlace)
const tomarOp = () => { const o = JOP; JOP = null; return o; };
const semAzar = () => 1 + Math.floor(Math.random() * 2e9);
const ligaYo = () => store.get('ligaYo', null);

let LIGA_RTT = 0;   // lo que tarda (promedio) en ir y volver una consulta a la liga
let LIGA_SRV = 0;   // de ese tiempo, lo que tarda el servidor en responder (cabecera X-Liga-Ms); el resto es red y CDN
async function ligaApi(a, d = {}) {
  const y = ligaYo(), cuerpo = { a, ...d }; if (y) { cuerpo.id = y.id; cuerpo.token = y.token; }
  let r, j = {};
  const t0 = performance.now();
  // Sin respuesta en 15 s se corta: así nada se queda "registrando" para siempre (v117).
  const ctl = window.AbortController ? new AbortController() : null, corte = ctl && setTimeout(() => ctl.abort(), 15000);
  try { r = await fetch(LIGA_URL + '?a=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo), cache: 'no-store', signal: ctl ? ctl.signal : undefined }); LIGA_RTT = LIGA_RTT ? LIGA_RTT * .6 + (performance.now() - t0) * .4 : performance.now() - t0; const sv = r.headers ? parseFloat(r.headers.get('X-Liga-Ms')) : NaN; if (sv >= 0) LIGA_SRV = LIGA_SRV ? LIGA_SRV * .6 + sv * .4 : sv; }
  catch (x) { const e = new Error(x && x.name === 'AbortError' ? 'La liga tardó demasiado en responder.' : 'Sin conexión. Inténtalo de nuevo en un momento.'); e.code = 0; throw e; }
  finally { if (corte) clearTimeout(corte); }
  try { j = await r.json(); } catch (e) { fallo(e); }
  if (!r.ok || j.error) {
    if (r.status === 401 && y) store.set('ligaYo', null);   // el apodo de este teléfono ya no existe en el servidor
    const e = new Error(j.error || 'El servidor no respondió. Inténtalo de nuevo.'); e.code = r.status; throw e;
  }
  return j;
}

/* ---------- Partida en línea: ficha de inicio, curva para el rival y envío del resultado ---------- */
// Lo que está en camino vive fuera del objeto de la partida, porque ese objeto se guarda en el teléfono.
const LG_PIDE = new WeakSet(), LG_ENVIA = new WeakMap();
function ligaFicha(lg) {
  if (!lg || lg.tk || LG_PIDE.has(lg) || lg.x) return;
  LG_PIDE.add(lg);
  ligaApi('inicio', { juego: lg.j, semilla: lg.s }).then(r => { lg.tk = r.tk; }).catch(() => {}).finally(() => LG_PIDE.delete(lg));
}
// Una partida nueva. modo: 'dia' (cuenta para el ranking de hoy), 'libre' o 'reto'.
function ligaNueva(j, modo, s, n, op) {
  const lg = { j, m: modo, s, n: n || '', t0: Date.now(), c: [], v: -1 };
  if (op && op.reto) { lg.r = op.reto; lg.rv = op.rival; if (modo !== 'dia') lg.m = 'reto'; }
  ligaFicha(lg); return lg;
}
// Partida guardada que se retoma: si no traía datos de la liga (de antes de la v42), no cuenta.
function ligaSigue(S, j, modo, s, n, op) {
  if (!S.lg) { S.lg = ligaNueva(j, modo, s, n, null); if ((S.t || 0) > 0 || S.mov || S.pz) S.lg.x = 1; }
  if (op && op.reto && !S.ok && !S.lg.r) { S.lg.r = op.reto; S.lg.rv = op.rival; }
  if (S.ok) S.lg.f = 1;
  ligaFicha(S.lg); return S.lg;
}
const ligaReloj = lg => lg.reloj ? lg.reloj() : (Date.now() - lg.t0) / 1000;
// Guarda cómo avanza la partida (para que otra persona pueda correr contra ella) y mueve la barra del rival.
function ligaMarca(lg, v) {
  if (!lg || v === lg.v) return;
  lg.v = v; lg.c.push([Math.round(ligaReloj(lg) * 10) / 10, v]);
  if (lg.c.length > 360) lg.c = lg.c.filter((_, i) => i % 2 === 0 || i === lg.c.length - 1);
  if (lg.pintaRival) lg.pintaRival();
}

/* ---------- Barra del rival: cómo iba la otra persona en el mismo punto de la partida ---------- */
const PROG = {
  bloques: (v, tot) => `${nf(v, 0)} pts`,
  sudoku: (v, tot) => `${v} de ${tot} casillas`,
  acueducto: (v, tot) => `${v} de ${tot} casas`,
  fruteria: (v, tot) => `${v} de ${tot} jugos`,
  palabra: (v, tot) => `${v} de ${tot} palabras`,
};
function valorEn(curva, t) { let v = 0; for (const [ti, vi] of curva || []) { if (ti > t) break; v = vi; } return v; }
// Duelo con fantasma: en las partidas del día, otra persona que ya jugó hoy corre contigo (su partida grabada).
const LG_FA = new WeakSet();
function ligaFantasma(lg, cont, total) {
  if (!lg || !cont || lg.m !== 'dia' || lg.r || lg.x || lg.f || lg.nf || (lg.env && lg.env.dia) || LG_FA.has(lg)) return;
  LG_FA.add(lg);
  ligaApi('fantasma', { j: lg.j }).then(r => {
    const f = r && r.fantasma;
    if (!f || lg.rv || lg.f || (lg.env && lg.env.dia) || !cont.isConnected || cont.querySelector('.lg-rv')) return;
    lg.rv = { ...f, fa: 1 }; metrica('liga:fantasma:' + lg.j); ligaRival(lg, cont, total);
  }).catch(() => {});
}
function ligaRival(lg, cont, total) {
  if (!lg || !cont) return;
  if (!lg.rv) { ligaFantasma(lg, cont, total); return; }
  if (lg.rv.fa && (lg.f || lg.nf)) return;
  const rv = lg.rv, cv = Array.isArray(rv.curva) ? rv.curva : [], fin = cv.length ? cv[cv.length - 1][0] : 0;
  const caja = document.createElement('div'); caja.className = 'lg-rv' + (rv.fa ? ' fa' : '');
  const cab = cont.querySelector('.j-cab'); if (cab) cab.after(caja); else cont.prepend(caja);
  const quien = rv.fa ? `👻 Corres contra <b>${esc(rv.apodo)}</b>${rv.ciudad ? ` <small>${esc(rv.ciudad)}</small>` : ''}` : `⚔️ Reto de <b>${esc(rv.apodo)}</b>`;
  const quitar = rv.fa ? '<button class="lg-rv-x" data-nf aria-label="Jugar sin fantasma" title="Jugar sin fantasma">✕</button>' : '';
  const conQuitar = () => { const b = caja.querySelector('[data-nf]'); if (b) b.onclick = () => { lg.nf = 1; caja.remove(); }; };
  if (lg.j === 'palabra' && (rv.info || {}).intentos) {   // partida de la Palabra vieja (antes del Enredo)
    const i = rv.info;
    caja.innerHTML = `<div class="lg-rv-t"><span>${quien}</span><span>${i.ok ? `la adivinó en ${plural(i.intentos, 'intento')}` : 'no la adivinó'}${i.t ? ' · ' + fmtT(i.t) : ''}</span>${quitar}</div>`;
    conQuitar(); return;
  }
  caja.innerHTML = `<div class="lg-rv-t"><span>${quien}</span><span class="lg-rv-m">${ligaMeta(lg.j, rv)}</span>${quitar}</div>
    <div class="lg-rv-l"><span>${esc(rv.apodo)}</span><div class="lg-rv-b el"><i></i></div><em data-el></em></div>
    <div class="lg-rv-l"><span>Tú</span><div class="lg-rv-b tu"><i></i></div><em data-tu></em></div>`;
  const bE = caja.querySelector('.el i'), bT = caja.querySelector('.tu i'), tE = caja.querySelector('[data-el]'), tT = caja.querySelector('[data-tu]');
  const pinta = () => {
    if (!caja.isConnected) { clearInterval(iv); lg.pintaRival = null; return; }
    const t = ligaReloj(lg), ve = valorEn(cv, t), vt = Math.max(0, lg.v);
    const tot = lg.j === 'bloques' ? Math.max(rv.valor || 0, vt, 1) : total;
    bE.style.width = Math.min(100, ve / tot * 100) + '%'; bT.style.width = Math.min(100, vt / tot * 100) + '%';
    tE.textContent = lg.j === 'bloques' ? (t >= fin && fin ? `${nf(rv.valor, 0)} final` : PROG.bloques(ve)) : t >= fin && fin ? `¡listo en ${fmtT(Math.round(fin))}!` : PROG[lg.j](ve, tot);
    tT.textContent = PROG[lg.j](vt, tot);
    caja.classList.toggle('gana', vt > ve); caja.classList.toggle('pierde', vt < ve);
  };
  const iv = setInterval(pinta, 700); lg.pintaRival = pinta; pinta(); conQuitar();
}
// La marca que hay que superar, en palabras.
function ligaMeta(j, f) {
  const i = f.info || {};
  if (j === 'bloques') return `a superar: ${nf(i.pts ?? f.valor, 0)} pts`;
  return `a superar: ${fmtT(i.t || 0)}${ligaCastigo(j, i)}`;
}
function ligaCastigo(j, i) {
  const p = [];
  if (j === 'sudoku' && (i.err || i.pistas)) p.push(plural((i.err || 0) + (i.pistas || 0), 'fallo'));
  if ((j === 'acueducto' || j === 'palabra') && i.pistas) p.push(plural(i.pistas, 'pista'));
  if (j === 'fruteria') { if (i.desh) p.push(plural(i.desh, 'deshecha')); if (i.can) p.push('canasta'); }
  return p.length ? ' · ' + p.join(' · ') : '';
}
function ligaRes(j, i, v) {
  i = i || {};
  if (j === 'bloques') return `${nf(i.pts ?? v, 0)} pts`;
  if (j === 'palabra' && i.intentos) return `${i.ok ? i.intentos + '/6' : 'X/6'}${i.t ? ' · ' + fmtT(i.t) : ''}`;
  return fmtT(i.t || 0) + ligaCastigo(j, i);
}

/* ---------- Apodo (y ciudad opcional) ---------- */
async function ligaCiudades() {
  const c = store.get('ligaCiudades', null); if (c && c.length) return c;
  try { const r = await ligaApi('ciudades'); store.set('ligaCiudades', r.ciudades); return r.ciudades; } catch { return ['Otra ciudad']; }
}
function ligaApodo(motivo) {
  return new Promise(listo => {
    const y = ligaYo(), ov = document.createElement('div'); ov.className = 'lg-modal';
    ov.innerHTML = `<form class="lg-modal-c" novalidate><div class="lg-modal-ic">🎮</div><h3>${y ? 'Tu apodo' : 'Elige tu apodo'}</h3><p class="faint">${motivo || 'Así te verán en los retos y en el ranking.'}</p>
      <label>Apodo<input name="ap" maxlength="16" autocomplete="nickname" autocapitalize="words" placeholder="Ej: La Profe de Caucasia" value="${esc(y ? y.apodo : '')}" required></label>
      <label>Ciudad <span class="faint">(opcional, para el ranking de tu ciudad)</span><select name="ci"><option value="">Prefiero no decir</option></select></label>
      <p class="lg-err" hidden></p><p class="lg-priv">Solo guardamos el apodo y la ciudad que elijas. Nada de correos, teléfonos ni contraseñas.</p>
      <div class="acc2"><button class="btn pri" type="submit">${y ? 'Guardar' : 'Listo, a jugar'}</button><button class="btn" type="button" data-no>Ahora no</button></div></form>`;
    document.body.appendChild(ov);
    const fm = ov.querySelector('form'), sel = fm.querySelector('[name=ci]'), err = ov.querySelector('.lg-err'), inp = fm.querySelector('[name=ap]');
    ligaCiudades().then(cs => { sel.innerHTML += cs.map(c => `<option${y && y.ciudad === c ? ' selected' : ''}>${esc(c)}</option>`).join(''); });
    setTimeout(() => inp.focus(), 60);
    const cerrar = v => { ov.remove(); listo(v); };
    ov.querySelector('[data-no]').onclick = () => cerrar(null);
    ov.addEventListener('click', e => { if (e.target === ov) cerrar(null); });
    fm.onsubmit = async e => {
      e.preventDefault(); err.hidden = true;
      const ap = inp.value.trim().replace(/\s+/g, ' ');
      if (ap.length < 3) { err.textContent = 'El apodo debe tener al menos 3 letras.'; err.hidden = false; return; }
      const b = fm.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Guardando…';
      try {
        const r = await ligaApi('apodo', { apodo: ap, ciudad: sel.value });
        store.set('ligaYo', { id: r.id, token: r.token || (y && y.token), apodo: r.apodo, ciudad: r.ciudad });
        metrica('liga:apodo'); toast(`¡Hola, ${r.apodo}!`); cerrar(ligaYo());
      } catch (x) { err.textContent = x.message; err.hidden = false; b.disabled = false; b.textContent = y ? 'Guardar' : 'Listo, a jugar'; }
    };
  });
}
const conApodo = async motivo => ligaYo() || await ligaApodo(motivo);

/* ---------- Enviar el resultado (una sola vez por partida) ---------- */
function ligaEnviar(lg, info, modo) {
  modo = modo || lg.m;
  lg.env = lg.env || {};
  if (lg.env[modo]) return Promise.resolve(lg.env[modo]);
  const enCamino = LG_ENVIA.get(lg) || {}; LG_ENVIA.set(lg, enCamino);
  if (enCamino[modo]) return enCamino[modo];
  if (!lg.tk) return Promise.reject(new Error('Esta partida empezó sin conexión, así que no entra a la liga.'));
  const d = { juego: lg.j, modo, semilla: lg.s, nivel: lg.n, tk: lg.tk, info, curva: lg.c };
  if (modo === 'reto') d.reto = lg.r;
  return enCamino[modo] = ligaApi('resultado', d).then(r => { lg.env[modo] = r; delete enCamino[modo]; return r; }, e => { delete enCamino[modo]; throw e; });
}
async function ligaRetar(lg, info) {
  const y = await conApodo('Elige un apodo para que tu amigo sepa a quién le está ganando.'); if (!y) return;
  try {
    const r = lg.env && (lg.env.dia || lg.env.reto || lg.env.libre) || await ligaEnviar(lg, info, lg.m);
    const { codigo } = await ligaApi('retar', { partida: r.partida });
    const nom = JNOM[lg.j] + (lg.n && lg.j !== 'bloques' ? ` (${{ facil: 'fácil', medio: 'medio', dificil: 'difícil' }[lg.n] || lg.n})` : '');
    const marca = lg.j === 'bloques' ? `hice ${nf(info.pts, 0)} puntos` : lg.j === 'palabra' ? `armé las 5 palabras en ${fmtT(info.t)}${info.pistas ? ` con ${plural(info.pistas, 'pista')}` : ' sin pistas'}` : `lo resolví en ${fmtT(info.t)}`;
    metrica('liga:retar:' + lg.j);
    compartir(`${JEMO[lg.j]} Te reto en ${nom} de Hoy.: ${marca}. Mismo tablero para los dos. ¿Me ganas?\n${location.origin}/juegos/?reto=${codigo}`);
  } catch (e) { toast(e.message); }
}

/* ---------- La caja de la liga en el resumen de fin de partida ---------- */
function ligaFin(card, o) {
  const { lg, info } = o || {}; if (!card || !lg) return;
  lg.f = 1; if (lg.pintaRival) lg.pintaRival();
  let box = card.querySelector('.lg-fin'); if (!box) { box = document.createElement('div'); box.className = 'lg-fin'; const a = card.querySelector('.acc2'); if (a) a.before(box); else card.appendChild(box); }
  if (lg.x) { if (lg.m === 'dia') box.innerHTML = '<p class="faint">Esta partida empezó antes de que existiera la liga. La próxima ya cuenta para el ranking.</p>'; else box.remove(); return; }
  const I = { trofeo: '🏆', retar: '⚔️', fantasma: '👻', ...(o.ic || {}) };   // un juego puede pasar sus propios íconos
  const retar = `<button class="btn lg-retar" data-retar>${I.retar} Retar a un amigo</button>`;
  const conectar = () => { const b = box.querySelector('[data-retar]'); if (b) b.onclick = () => ligaRetar(lg, info); };
  const yo = ligaYo();
  // Partida libre: no se publica nada hasta que la persona decide retar a alguien.
  if (lg.m === 'libre') { if (!lg.tk) { box.remove(); return; } box.innerHTML = `<p class="lg-cta">Reta a alguien con este mismo tablero y mira quién gana.</p>${retar}`; conectar(); return; }
  const rv = lg.r && lg.rv ? lg.rv : null;
  if (!yo) {
    box.innerHTML = `<p class="lg-cta">${rv ? `Guarda tu resultado en el reto de <b>${esc(rv.apodo)}</b>.` : '¿Cómo te fue frente a Colombia? Entra al ranking de hoy con un apodo.'}</p><button class="btn pri" data-ap>${rv ? 'Guardar mi resultado' : 'Entrar al ranking'}</button>`;
    box.querySelector('[data-ap]').onclick = async () => { if (await ligaApodo()) ligaFin(card, o); };
    return;
  }
  box.innerHTML = '<p class="faint lg-carga"><i class="lg-gira" aria-hidden="true"></i>Registrando tu resultado…</p>';
  const pend = [];
  if (lg.m === 'dia') pend.push(ligaEnviar(lg, info, 'dia'));
  if (lg.r) pend.push(ligaEnviar(lg, info, 'reto').then(() => ligaApi('reto', { c: lg.r })));
  Promise.all(pend).then(rs => {
    if (!box.isConnected) return;
    let h = '';
    if (lg.m === 'dia') { const r = rs[0];
      h += `<div class="lg-pos"><span>${I.trofeo}</span><div><b>Puesto ${r.pos} de ${r.total}</b> hoy en Colombia${r.posC ? `<br><small>${r.posC} de ${r.totalC} en ${esc(yo.ciudad)}</small>` : ''}${lg.j === 'bloques' && !r.nuevo && !r.mejoro ? '<br><small>En el ranking queda tu mejor partida de hoy.</small>' : ''}</div></div>`; }
      if (lg.rv && lg.rv.fa && !lg.nf) { const menor = lg.j !== 'bloques', a = lg.rv.valor, b = rs[0].valor, gane = menor ? b < a : b > a;
        h += `<p class="lg-fa">${I.fantasma} ${b === a ? `Empataste con el fantasma de <b>${esc(lg.rv.apodo)}</b>` : gane ? `Le ganaste al fantasma de <b>${esc(lg.rv.apodo)}</b>` : `El fantasma de <b>${esc(lg.rv.apodo)}</b> te ganó esta vez`}.</p>`; }
    if (lg.r) h += ligaTablaReto(rs[rs.length - 1], yo);
    if (lg.m === 'dia') h += `<button class="btn lg-verrk" data-rk>${I.trofeo} Ver el ranking de hoy</button>`;
    box.innerHTML = h + retar; conectar();
    const rk = box.querySelector('[data-rk]'); if (rk) rk.onclick = () => ligaRanking(lg.j);
    if (lg.r) { const t = box.querySelector('.lg-tab .yo'); if (t) brinco(t, 1.06, 320); }
  }).catch(e => { if (box.isConnected) {
    box.innerHTML = `<p class="faint">No entró a la liga: ${esc(e.message)}</p>${e.code === 0 || e.code >= 500 || e.code === 429 ? '<button class="btn" data-otra>Intentar de nuevo</button>' : ''}`;
    const b = box.querySelector('[data-otra]'); if (b) b.onclick = () => ligaFin(card, o);
    if (lg.tk) { box.insertAdjacentHTML('beforeend', retar); conectar(); } } });
}
function ligaTablaReto(R, yo) {
  const t = R.tabla || [], i = t.findIndex(f => f.jid === yo.id), a = R.autor;
  let titular = '';
  if (a.jid === yo.id) titular = t.length > 1 ? `${plural(t.length - 1, 'persona')} aceptaron tu reto` : 'Nadie ha aceptado tu reto todavía';
  else if (i >= 0) { const mio = t[i], gane = R.menor ? mio.valor < a.valor : mio.valor > a.valor, igual = mio.valor === a.valor;
    titular = igual ? `Empataste con ${esc(a.apodo)}` : gane ? `¡Le ganaste a ${esc(a.apodo)}!` : `${esc(a.apodo)} te ganó esta vez`; }
  const filas = t.slice(0, 6).map((f, k) => `<li class="${f.jid === yo.id ? 'yo' : ''}"><span>${k + 1}</span><b>${esc(f.apodo)}</b><em>${ligaRes(R.juego, f.info, f.valor)}</em></li>`).join('');
  const extra = i >= 6 ? `<li class="yo"><span>${i + 1}</span><b>${esc(t[i].apodo)}</b><em>${ligaRes(R.juego, t[i].info, t[i].valor)}</em></li>` : '';
  return `<div class="lg-reto"><b>${titular}</b><ol class="lg-tab">${filas}${extra}</ol></div>`;
}

/* ---------- En la portada de juegos: tu apodo y cómo retar ---------- */
function ligaPortada() {
  const y = ligaYo();
  setTimeout(ligaPortadaCuenta, 0);
  if (y) setTimeout(ligaPremios, 400);
  return `<div class="cardx lg-port"><div class="lg-port-t"><span>⚔️</span><div><b>${y ? esc(y.apodo) + ligaMed(store.get('ligaMeds', null)) : 'Juega contra tus amigos'}</b><small>${y ? (y.ciudad ? esc(y.ciudad) + ' · ' : '') + 'al terminar una partida, toca «Retar a un amigo»' : 'Elige un apodo, entra al ranking de hoy y reta a quien quieras por WhatsApp'}</small></div>
    <button class="btn${y ? '' : ' pri'}" data-lg-ap>${y ? 'Cambiar' : 'Elegir apodo'}</button></div>
    <button class="lg-port-rk" data-lg-rk><span>🏆</span><div><b>Ranking de hoy</b><small class="lg-port-n">Colombia${y && y.ciudad ? ' y ' + esc(y.ciudad) : ''}, juego por juego</small></div><i aria-hidden="true">›</i></button>
    <button class="lg-port-rk" data-lg-sem><span>🏅</span><div><b>Torneo de la semana</b><small class="lg-port-s">Cada juego del día suma puntos · cierra el domingo</small></div><i aria-hidden="true">›</i></button></div>`;
}
// Cuántas personas jugaron hoy (se pinta después, sin frenar la portada).
let LG_RES = null;
async function ligaPortadaCuenta() {
  const el = document.querySelector('.lg-port-n'); if (!el) return;
  try {
    if (!LG_RES || Date.now() - LG_RES.t > 60000) LG_RES = { t: Date.now(), r: await ligaApi('resumen') };
    const jug = LG_RES.r.jugaron || {}, n = Object.values(jug).reduce((a, b) => a + b, 0);
    if (n && el.isConnected) el.textContent = `${plural(n, 'partida')} del día en Colombia hasta ahora`;
    // En cada tarjeta del día: cuánta gente ya lo jugó hoy.
    document.querySelectorAll('[data-jn]').forEach(g => { const k = jug[g.dataset.jn]; if (k) g.textContent = `👥 ${k} ${k === 1 ? 'lo jugó' : 'lo jugaron'} hoy`; });
  } catch (e) { fallo(e); }
  const es = document.querySelector('.lg-port-s'); if (!es) return;
  try {
    const W = await ligaApi('semana'); if (!es.isConnected) return;
    es.textContent = W.yo ? `Vas de ${W.yo.pos} con ${nf(W.yo.puntos, 0)} puntos · cierra en ${ligaQueda(W.quedan)}` : `${W.total ? plural(W.total, 'persona') + ' compitiendo' : 'Arranca tú'} · cierra en ${ligaQueda(W.quedan)}`;
  } catch (e) { fallo(e); }
}
const ligaQueda = s => { const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600); return d ? `${plural(d, 'día')}${h ? ' y ' + h + ' h' : ''}` : h ? `${h} h` : `${Math.max(1, Math.round(s / 60))} min`; };
const LG_PREMIO = { oro: ['🥇', 'oro'], plata: ['🥈', 'plata'], bronce: ['🥉', 'bronce'] };
// Premios del torneo: se avisan una vez y se cobran como XP.
let LG_PREMIOS_VISTO = false;
async function ligaPremios() {
  if (LG_PREMIOS_VISTO || !ligaYo()) return; LG_PREMIOS_VISTO = true;
  let P; try { P = await ligaApi('premios'); } catch { return; }
  store.set('ligaMeds', P.medallas && Object.keys(P.medallas).length ? P.medallas : null);
  const p = (P.pendientes || [])[0]; if (!p) return;
  const [ico, nom] = LG_PREMIO[p.medalla] || ['🏅', p.medalla];
  const ov = document.createElement('div'); ov.className = 'lg-modal';
  ov.innerHTML = `<div class="lg-modal-c lg-premio"><div class="lg-premio-ic">${ico}</div><h3>¡Puesto ${p.puesto} en el torneo de la semana!</h3>
    <p>Hiciste ${nf(p.puntos, 0)} puntos en la semana del ${ligaFechaCorta(p.semana)}. Ganaste la medalla de ${nom} y ${nf(p.xp, 0)} XP.</p>
    <div class="acc2"><button class="btn pri" data-si>Cobrar ${nf(p.xp, 0)} XP</button></div></div>`;
  document.body.appendChild(ov);
  const b = ov.querySelector('[data-si]');
  b.onclick = async () => {
    b.disabled = true;
    try { const r = await ligaApi('cobrar', { semana: p.semana }); if (r.xp) { sumarXP(r.xp, 'torneo'); confeti(); sonar('sube'); } metrica('liga:premio:' + p.medalla); }
    catch (e) { toast(e.message); b.disabled = false; return; }
    ov.remove(); if (P.pendientes.length > 1) { LG_PREMIOS_VISTO = false; ligaPremios(); } else if (typeof pintarJuegos === 'function' && document.querySelector('.lg-port')) pintarJuegos();
  };
}
const ligaFechaCorta = f => { const [a, m, d] = f.split('-').map(Number); return `${d} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m - 1]}`; };

/* ---------- Ranking del día: por juego, en Colombia o en la ciudad de la persona ---------- */
const LG_RK = ['sudoku', 'palabra', 'acueducto', 'fruteria', 'bloques'];
function ligaMed(m) {
  if (!m) return '';
  return ['oro', 'plata', 'bronce'].filter(k => m[k]).map(k => `<i class="lg-md" title="${m[k]} ${k}">${{ oro: '🥇', plata: '🥈', bronce: '🥉' }[k]}${m[k] > 1 ? m[k] : ''}</i>`).join('');
}
function ligaJugarDia(j) {
  const n = nJuego();
  if (j === 'bloques') hojaJuego('Bloques', 'bloques', jBloques);
  else if (j === 'sudoku') hojaJuego(`Sudoku del día #${n}`, 'sudoku', () => jSudoku(true));
  else if (j === 'palabra') hojaJuego(`Enredo del día #${n}`, 'palabra', () => jPalabra(true));
  else if (j === 'acueducto') hojaJuego(`Acueducto del día #${n}`, 'acueducto', () => jAcueducto(true));
  else if (j === 'fruteria') hojaJuego(`Frutería del día #${n}`, 'fruteria', () => jFruteria(true));
}
function ligaRanking(j, ciudad, vista) {
  let semana = vista === 'semana';
  j = LG_RK.includes(j) ? j : store.get('ligaRkJ', 'sudoku');
  const y = ligaYo(); ciudad = ciudad && y && y.ciudad ? y.ciudad : '';
  const ov = document.createElement('div'); ov.className = 'lg-modal';
  ov.innerHTML = `<div class="lg-modal-c lg-rk" role="dialog" aria-label="Ranking"><div class="lg-rk-h"><div class="lg-seg lg-vis" data-vis><button data-v="hoy">🏆 Hoy</button><button data-v="semana">🏅 Semana</button></div><button class="lg-x" data-no aria-label="Cerrar">✕</button></div>
    <div class="lg-chips" data-js>${LG_RK.map(k => `<button data-j="${k}">${JEMO[k]} ${JNOM[k]}</button>`).join('')}</div>
    <div class="lg-seg" data-al><button data-c="">Colombia</button><button data-c="1">${y && y.ciudad ? esc(y.ciudad) : 'Mi ciudad'}</button></div>
    <div class="lg-rk-b"></div></div>`;
  document.body.appendChild(ov);
  const cuerpo = ov.querySelector('.lg-rk-b');
  const cerrar = () => ov.remove();
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-no]')) cerrar(); });
  let pide = 0;
  const pinta = async () => {
    ov.querySelectorAll('[data-vis] button').forEach(b => b.classList.toggle('on', (b.dataset.v === 'semana') === semana));
    ov.querySelector('[data-js]').hidden = semana;
    ov.querySelectorAll('[data-js] button').forEach(b => b.classList.toggle('on', b.dataset.j === j));
    const enCiudad = !!ciudad || ov.dataset.quiere === '1'; ov.querySelectorAll('[data-al] button').forEach(b => b.classList.toggle('on', !!b.dataset.c === enCiudad));
    const yo = ligaYo();
    if (ciudad === '' && ov.dataset.quiere === '1' && !(yo && yo.ciudad)) {
      cuerpo.innerHTML = `<p class="lg-vacio">Elige tu ciudad para ver cómo vas frente a tus vecinos.</p><button class="btn pri" data-ci>Elegir mi ciudad</button>`;
      cuerpo.querySelector('[data-ci]').onclick = async () => { const n = await ligaApodo('Elige tu ciudad para ver el ranking de tu ciudad.'); if (n && n.ciudad) { ov.dataset.quiere = ''; ciudad = n.ciudad; ov.querySelector('[data-al] [data-c="1"]').textContent = n.ciudad; pinta(); } };
      return;
    }
    const k = ++pide; cuerpo.innerHTML = '<p class="faint lg-carga">Cargando…</p>';
    if (semana) return pintaSemana(k, yo);
    let R; try { R = await ligaApi('ranking', { j, ciudad }); } catch (e) { if (k === pide) cuerpo.innerHTML = `<p class="lg-vacio">${esc(e.message)}</p>`; return; }
    if (k !== pide || !ov.isConnected) return;
    const lugar = ciudad ? `en ${esc(ciudad)}` : 'en Colombia';
    const jugar = `<button class="btn pri" data-jugar>${JEMO[j]} Jugar ${JNOM[j]} de hoy</button>`;
    if (!R.total) { cuerpo.innerHTML = `<p class="lg-vacio">Nadie ha jugado ${JNOM[j]} hoy ${lugar}. Puedes estrenar el ranking.</p>${jugar}`; }
    else {
      const top = R.top || [], miJ = yo && yo.id, i = top.findIndex(f => f.jid === miJ);
      const fila = (f, n) => `<li class="${f.jid === miJ ? 'yo' : ''}${n <= 3 ? ' p' + n : ''}"><span>${n <= 3 ? ['🥇', '🥈', '🥉'][n - 1] : n}</span><b>${esc(f.apodo)}${ligaMed(f.med)}${!ciudad && f.ciudad ? `<small>${esc(f.ciudad)}</small>` : ''}</b><em>${ligaRes(j, f.info, f.valor)}</em></li>`;
      let h = `<p class="lg-rk-t">${plural(R.total, 'persona')} ${R.total === 1 ? 'jugó' : 'jugaron'} hoy ${lugar}</p><ol class="lg-tab lg-rk-l">${top.map((f, n) => fila(f, n + 1)).join('')}`;
      if (R.yo && i < 0) h += `<li class="lg-sep">…</li>` + fila({ jid: miJ, apodo: yo.apodo, ciudad: yo.ciudad, info: R.yo.info, valor: R.yo.valor }, R.yo.pos);
      h += '</ol>';
      if (R.yo) h += `<p class="lg-rk-yo">Vas de <b>${R.yo.pos}</b> de ${R.total} ${lugar}.</p>`;
      else h += `<p class="lg-rk-yo">${yo ? 'Todavía no has jugado este hoy.' : 'Juega con un apodo para aparecer aquí.'}</p>${jugar}`;
      cuerpo.innerHTML = h;
    }
    const b = cuerpo.querySelector('[data-jugar]'); if (b) b.onclick = () => { cerrar(); ligaJugarDia(j); };
  };
  const pintaSemana = async (k, yo) => {
    let W; try { W = await ligaApi('semana', { ciudad }); } catch (e) { if (k === pide) cuerpo.innerHTML = `<p class="lg-vacio">${esc(e.message)}</p>`; return; }
    if (k !== pide || !ov.isConnected) return;
    const lugar = ciudad ? `en ${esc(ciudad)}` : 'en Colombia', miJ = yo && yo.id, top = W.top || [];
    const fila = (f, n) => `<li class="${f.jid === miJ ? 'yo' : ''}${n <= 3 ? ' p' + n : ''}"><span>${n <= 3 ? ['🥇', '🥈', '🥉'][n - 1] : n}</span><b>${esc(f.apodo)}${ligaMed(f.med)}${!ciudad && f.ciudad ? `<small>${esc(f.ciudad)}</small>` : ''}</b><em>${nf(f.puntos, 0)} pts</em></li>`;
    let h = `<p class="lg-rk-t">Cierra en ${ligaQueda(W.quedan)} · ${W.total ? plural(W.total, 'persona') + ' ' + lugar : 'nadie ha sumado todavía'}</p>`;
    if (top.length) { h += `<ol class="lg-tab lg-rk-l">${top.map((f, n) => fila(f, n + 1)).join('')}`;
      if (W.yo && W.yo.pos > top.length) h += `<li class="lg-sep">…</li>` + fila({ jid: miJ, apodo: yo.apodo, ciudad: yo.ciudad, puntos: W.yo.puntos }, W.yo.pos);
      h += '</ol>'; }
    h += W.yo ? `<p class="lg-rk-yo">Vas de <b>${W.yo.pos}</b> con ${nf(W.yo.puntos, 0)} puntos en ${plural(W.yo.partidas, 'partida')}.</p>` : `<p class="lg-rk-yo">${yo ? 'Juega cualquier juego del día para entrar al torneo.' : 'Elige un apodo y juega los juegos del día para entrar.'}</p>`;
    h += `<div class="lg-reglas"><b>Cómo funciona</b><p>Cada juego del día suma de 10 a 50 puntos según tu puesto. El torneo va de domingo a sábado. Al cierre, los 10 primeros de Colombia ganan medalla y XP: 1.º oro y 500 XP, 2.º y 3.º plata y 300 XP, 4.º a 10.º bronce y 150 XP.</p></div>`;
    if (W.anterior && W.anterior.length) h += `<div class="lg-reglas"><b>Ganadores de la semana pasada</b><p>${W.anterior.map(g => `${(LG_PREMIO[g.medalla] || ['🏅'])[0]} ${esc(g.apodo)}${g.ciudad ? ` (${esc(g.ciudad)})` : ''}`).join(' · ')}</p></div>`;
    cuerpo.innerHTML = h;
  };
  ov.querySelector('[data-vis]').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; semana = b.dataset.v === 'semana'; pinta(); };
  ov.querySelector('[data-js]').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; j = b.dataset.j; store.set('ligaRkJ', j); pinta(); };
  ov.querySelector('[data-al]').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const yo = ligaYo(); if (b.dataset.c && !(yo && yo.ciudad)) { ciudad = ''; ov.dataset.quiere = '1'; } else { ov.dataset.quiere = ''; ciudad = b.dataset.c && yo ? yo.ciudad : ''; } pinta(); };
  metrica('liga:ranking' + (semana ? ':semana' : '')); pinta();
}

/* ---------- Abrir un reto que llegó por enlace (/juegos/?reto=CODIGO) ---------- */
async function ligaAbrirReto(c) {
  toast('Cargando el reto…');
  let R; try { R = await ligaApi('reto', { c }); } catch (e) { toast(e.message); return; }
  metrica('liga:abrir_reto:' + R.juego);
  const f = ymd(hoy0()), semD = { sudoku: semillaJ() * 7 + 3, acueducto: semillaJ() * 13 + 5, fruteria: semillaJ() * 7 + 3, palabra: semillaJ() * 13 + 1 }[R.juego];
  const hist = { sudoku: 'sudHist', acueducto: 'acuHist', fruteria: 'frHist', palabra: 'palHist' }[R.juego];
  const op = { modo: 'reto', reto: R.codigo, semilla: R.semilla, nivel: R.nivel || 'medio', rival: R.autor };
  // Si el reto es el tablero de hoy y todavía no lo has jugado, se juega como tu partida del día (cuenta para los dos).
  const delDia = semD && R.semilla === semD && R.nivel === (R.juego === 'palabra' ? '' : 'medio');
  const yaDia = delDia && (h => h && (R.juego !== 'palabra' || h.v === 2))(store.get(hist, {})[f]);
  if (R.juego === 'palabra' && yaDia) { toast('Ese reto es el Enredo de hoy y ya lo jugaste'); hojaJuego(`Enredo del día #${nJuego()}`, 'palabra', () => jPalabra(true)); return; }
  const titulo = `Reto de ${R.autor.apodo}`;
  JOP = op;
  if (R.juego === 'bloques') hojaJuego(titulo, 'bloques', jBloques);
  else if (R.juego === 'sudoku') hojaJuego(delDia && !yaDia ? `Sudoku del día #${nJuego()}` : titulo, 'sudoku', () => jSudoku(delDia && !yaDia, op.nivel));
  else if (R.juego === 'acueducto') hojaJuego(delDia && !yaDia ? `Acueducto del día #${nJuego()}` : titulo, 'acueducto', () => jAcueducto(delDia && !yaDia, op.nivel));
  else if (R.juego === 'fruteria') hojaJuego(delDia && !yaDia ? `Frutería del día #${nJuego()}` : titulo, 'fruteria', () => jFruteria(delDia && !yaDia, op.nivel));
  else if (R.juego === 'palabra') hojaJuego(delDia ? `Enredo del día #${nJuego()}` : titulo, 'palabra', () => jPalabra(delDia));
}
/* ---------- Fase 5: Conecta 4 en vivo, uno contra uno ----------
   El servidor guarda la sala y valida cada jugada; el teléfono solo pinta lo que el servidor dice.
   Tus fichas siempre se ven verdes y las del rival rojas, sin importar quién creó la sala. */
function ligaC4Menu() {
  const s = store.get('c4Vivo', { g: 0, p: 0, e: 0, j: 0 });
  return `<div class="lg-c4m"><div class="lg-c4m-t">⚡ En vivo contra otra persona</div>
    <div class="lg-c4m-b"><button class="btn pri" data-lv="buscar">Buscar rival</button><button class="btn" data-lv="invitar">Invitar a un amigo</button></div>
    ${ligaCodForm()}
    <small>${s.j ? `En vivo: ${plural(s.g, 'victoria')}, ${plural(s.p, 'derrota')}${s.e ? `, ${plural(s.e, 'empate')}` : ''}` : 'Juegan los dos al mismo tiempo, con 45 segundos por jugada.'}</small></div>`;
}
/* ---------- Piezas comunes de los duelos en vivo (Conecta 4 y ajedrez) ---------- */
// Entrar con el código que te dictó tu amigo (4 letras o números).
function ligaCodForm() { return `<form class="lg-cod" data-cod autocomplete="off"><input name="c" maxlength="7" placeholder="¿Te pasaron un código?" autocapitalize="characters" spellcheck="false" aria-label="Código de la partida"><button class="btn">Entrar</button></form>`; }
function ligaCodLeer(f) { const i = f.querySelector('input'), c = (i.value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length < 4) { toast('Escribe el código de 4 letras que te pasaron'); i.focus(); return ''; } return c; }
// Cada cuánto preguntar al servidor: seguido cuando le toca al rival (ahí llega su jugada), más despacio en tu turno.
// v130: 0,8 s / 2,5 s / 2 s esperando (antes 0,45 / 1,5 / 1,2) y 5 s con la app en segundo plano: casi la mitad de consultas,
// para que el hosting compartido aguante cientos de jugadores sin afectar el resto del portal. La jugada del rival llega
// como mucho 0,8 s después; el servidor da por ido a quien no consulta en 25 s (40 s en ajedrez), así que 5 s es seguro.
function duPausa(V, mio) { return document.hidden ? 5000 : !V || V.estado === 'espera' ? 2000 : mio ? 2500 : 800; }
// v130: al volver a la app, el duelo abierto pregunta de inmediato (en segundo plano espera 5 s entre consultas).
let duDespierta = null;
document.addEventListener('visibilitychange', () => { if (!document.hidden && duDespierta) try { duDespierta(); } catch (e) { fallo(e); } });
function duCodigo(c) { return `<div class="du-cod" aria-label="Código ${esc(c)}">${[...c].map(x => `<span>${esc(x)}</span>`).join('')}</div>`; }
function duAvatar(apodo, cls) { const a = (apodo || '?').trim(); return `<span class="du-av ${cls || ''}">${esc([...a][0] ? [...a][0].toUpperCase() : '?')}</span>`; }
// Anillo de cuenta regresiva (el que juega ve cuánto le queda de un vistazo).
function duAnillo() { return `<span class="du-k" id="duK"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" class="b"/><circle cx="32" cy="32" r="28" class="f"/></svg><b></b><small></small></span>`; }
function duAnilloPinta(k, frac, txt, sub) { if (!k) return; const f = k.querySelector('.f'); if (f) f.style.strokeDashoffset = (175.93 * (1 - Math.max(0, Math.min(1, frac)))).toFixed(1); k.querySelector('b').textContent = txt; k.querySelector('small').textContent = sub || ''; }
// "Tu turno" grande sobre el tablero, un instante.
function duFlash(cont, txt, cls) { if (!cont) return; const d = document.createElement('div'); d.className = 'du-flash ' + (cls || ''); d.textContent = txt; cont.appendChild(d); setTimeout(() => d.remove(), QUIETO ? 700 : 1000); }
// Señal de la conexión: lo que tarda en ir y volver cada consulta.
// Los milisegundos solo se ven con ?debug en la dirección: al jugador no le sirven y confunden.
const DU_DEBUG = /[?&]debug\b/.test(location.search);
function duRed(el) { if (!el || !LIGA_RTT || !DU_DEBUG) return; const ms = Math.round(LIGA_RTT), n = ms < 250 ? 3 : ms < 600 ? 2 : 1; el.className = 'du-red r' + n; const sv = LIGA_SRV ? Math.round(LIGA_SRV) : null; el.innerHTML = `<i></i><i></i><i></i><span>${ms} ms</span>${sv === null ? '' : `<small>servidor ${sv} ms</small>`}`; el.title = (n === 3 ? 'Conexión rápida' : n === 2 ? 'Conexión normal' : 'Conexión lenta') + (sv === null ? '' : `: ${ms} ms ida y vuelta, ${sv} ms en el servidor y ${Math.max(0, ms - sv)} ms en la red`); }
let LG_DU = 0;
async function ligaDuelo(modo, cod) {
  const y = await conApodo('Elige un apodo para que tu rival sepa contra quién juega.'); if (!y || !J) return;
  limpiar(); limpiar = () => {};
  const R = J, turnoN = ++LG_DU, C = 7, $d = s => R.querySelector(s);
  let c = '', rev = null, gen = 0, V = null, tm = 0, tq = 0, vivo = true, mando = false, cerrado = false, q0 = 0, qv = 0, ultVista = -1, sigVisto = '', vuelo = false, eraMio = null, ultTic = 0;
  const activo = () => vivo && turnoN === LG_DU && R.isConnected;
  const alVolver = () => { if (!document.hidden && activo() && c && !vuelo && V && V.estado !== 'fin') { clearTimeout(tm); ciclo(); } };
  const parar = () => { vivo = false; clearTimeout(tm); clearInterval(tq); document.removeEventListener('visibilitychange', alVolver); };
  document.addEventListener('visibilitychange', alVolver);
  limpiar = () => { if (c && V && V.estado !== 'fin') ligaApi('rendirse', { c }).catch(() => {}); parar(); };
  const nom = () => V && V.rival ? esc(V.rival.apodo) : 'tu rival';
  const marco = () => {
    R.innerHTML = `<div class="c4 lg-du du-c4">${cabecera('c4')}
      <div class="du-vs"><div class="du-p yo" id="duPy">${duAvatar(y.apodo, 'p1')}<span class="du-n"><b>${esc(y.apodo)}</b><small>Tú</small></span></div>
        ${duAnillo()}
        <div class="du-p el" id="duPr"><span class="du-n"><b id="duR">…</b><small id="duRc"></small></span><span id="duRa">${duAvatar('?', 'p2')}</span></div></div>
      <div class="c4-msg du-msg" id="c4M">Conectando…</div>
      <div class="du-tab" id="duT"><div class="c4-t" id="c4T">${Array(42).fill(0).map((_, i) => `<i data-c="${i % C}" data-r="${Math.floor(i / C)}"></i>`).join('')}</div></div>
      <div class="lg-du-e" id="duE" hidden></div>
      <div class="du-pie"><span class="du-red" id="duNet"></span></div>
      <div class="c4-acc" id="c4A"></div></div>`;
    conectarCabecera('c4');
    $d('#c4T').onclick = e => { const b = e.target.closest('[data-c]'); if (b) jugar(+b.dataset.c); };
    const marca = e => { const b = e.target.closest && e.target.closest('[data-c]'), k = b && miTurno() ? +b.dataset.c : -1; [...$d('#c4T').children].forEach((el, i) => el.classList.toggle('mira', i % C === k)); };
    $d('#c4T').addEventListener('pointermove', marca); $d('#c4T').addEventListener('pointerleave', () => [...$d('#c4T').children].forEach(el => el.classList.remove('mira')));
  };
  const miTurno = () => V && V.estado === 'juego' && V.turno === V.soy && !mando;
  const mio = v => v === V.soy ? 1 : v ? 2 : 0;
  const acc = html => { const a = $d('#c4A'); if (a) a.innerHTML = html; };
  const espera = txt => { const e = $d('#duE'), t = $d('#duT'); if (!e) return; e.hidden = !txt; e.innerHTML = txt || ''; t.hidden = !!txt; $d('.du-vs').classList.toggle('esp', !!txt); };
  const pintaT = linea => { const cs = [...$d('#c4T').children];
    cs.forEach((el, i) => { el.className = (mio(V.tablero[i]) ? 'p' + mio(V.tablero[i]) : '') + (linea && linea.includes(i) ? ' gan' : ''); });
    if (V.ultima >= 0 && V.tablero[V.ultima] && V.ultima !== ultVista) { const el = cs[V.ultima]; el.style.setProperty('--d', Math.floor(V.ultima / C) + 1); void el.offsetWidth; el.classList.add('cae');
      if (ultVista >= 0 || V.movidas === 1) setTimeout(() => { sonar('pon', mio(V.tablero[V.ultima]) === 1 ? 1 : 0); vibrar(8); }, QUIETO ? 0 : 335); ultVista = V.ultima; } };
  const reloj = () => { const q = Math.max(0, qv - (Date.now() - q0) / 1000), m = $d('#c4M'), k = $d('#duK'); if (!k || !V) return;
    const juego = V.estado === 'juego', mt = juego && V.turno === V.soy, s = Math.ceil(q);
    k.classList.toggle('mio', mt); k.classList.toggle('el', juego && !mt); k.classList.toggle('poco', juego && q <= 10); k.classList.toggle('off', !juego);
    duAnilloPinta(k, juego ? q / 45 : 0, juego ? String(s) : '', juego ? 'seg' : '');
    $d('#duPy').classList.toggle('va', mt); $d('#duPr').classList.toggle('va', juego && !mt);
    if (mt && s <= 5 && s > 0 && s !== ultTic) { ultTic = s; sonar('tic'); vibrar(6); }
    if (m && juego) m.textContent = mt ? (q <= 10 ? '¡Rápido, se acaba tu tiempo!' : 'Tu turno: toca una columna') : mando ? 'Enviando…' : `Turno de ${V.rival ? V.rival.apodo : 'tu rival'}`; };
  // El turno cambia: se avisa grande cuando te toca a ti.
  const turnoCambio = () => { const mt = V.estado === 'juego' && V.turno === V.soy; if (eraMio !== null && mt && !eraMio) { duFlash($d('#duT'), 'Tu turno', 'mio'); vibrar([12, 30, 12]); } eraMio = mt; ultTic = 0; };
  const aplicar = v => {
    if (!activo()) return; const antes = V; V = v; c = v.codigo;
    const r = $d('#duR'); if (r) { r.textContent = v.rival ? v.rival.apodo : '…'; $d('#duRc').textContent = v.rival ? v.rival.ciudad || 'Rival' : ''; $d('#duRa').innerHTML = duAvatar(v.rival ? v.rival.apodo : '?', 'p2'); }
    if (v.estado === 'espera') {
      const enlace = `${location.origin}/juegos/?duelo=${v.codigo}`;
      espera(v.publica ? `<div class="lg-busca"><span class="lg-rad"></span><b>Buscando rival…</b><small>Si nadie aparece en un rato, invita a un amigo con un enlace.</small></div>`
        : rev ? `<div class="lg-busca"><span class="lg-rad"></span><b>Esperando a que ${esc(rev.apodo)} acepte la revancha</b><small>Si no la acepta en unos minutos, la sala se cierra sola.</small></div>`
        : `<div class="lg-busca"><span class="lg-rad"></span><b>Esperando a que tu amigo entre</b>${duCodigo(v.codigo)}<small>Díctale este código para que lo escriba en Conecta 4 en vivo, o compártele el enlace. Sirve 10 minutos.</small></div>`);
      const m = $d('#c4M'); if (m) m.textContent = 'Conecta 4 en vivo';
      acc(rev ? `<button class="btn" data-du="cancelar">Cancelar</button>` : v.publica ? `<button class="btn" data-du="cancelar">Cancelar</button><button class="btn" data-du="invitar">Invitar a un amigo</button>`
        : `<button class="btn pri" data-du="compartir">Compartir enlace</button><button class="btn" data-du="cancelar">Cancelar</button>`);
      R.querySelector('#c4A').dataset.url = enlace; return;
    }
    espera('');
    if (!antes || antes.estado === 'espera') { ultVista = -1; eraMio = null; if (v.estado === 'juego') { sonar('inicio'); vibrar([10, 40, 14]); metrica('liga:duelo:empieza');
      duFlash($d('#duT'), v.turno === v.soy ? '¡Empiezas tú!' : `Empieza ${v.rival.apodo}`, v.turno === v.soy ? 'mio' : 'el'); } }
    if (v.estado === 'juego') { q0 = Date.now(); qv = v.quedan ?? 45; pintaT(); turnoCambio(); reloj(); acc(`<button class="btn" data-du="rendirse">Abandonar</button>`);
      $d('#c4T').classList.toggle('lg-du-mio', v.turno === v.soy); $d('.du-c4').classList.toggle('du-mia', v.turno === v.soy); tensoJ.fijar(v.tablero.filter(Boolean).length / 42 * 1.1); return; }
    if (v.estado === 'fin') terminar(antes);
  };
  const terminar = antes => {
    const v = V, primera = !cerrado; cerrado = true; clearInterval(tq); reloj(); $d('#c4T').classList.remove('lg-du-mio'); $d('.du-c4').classList.remove('du-mia');
    $d('#duPy').classList.remove('va'); $d('#duPr').classList.remove('va');
    if (v.motivo === 'nadie') { espera(`<div class="lg-busca"><b>${v.publica ? 'Nadie apareció esta vez' : 'Tu amigo no alcanzó a entrar'}</b><small>Puedes intentarlo de nuevo o jugar contra la máquina.</small></div>`);
      $d('#c4M').textContent = 'Sala cerrada'; acc(`<button class="btn pri" data-du="buscar">Buscar rival</button><button class="btn" data-du="menu">Volver</button>`); return; }
    pintaT(v.linea);
    const res = v.ganador === 0 ? 'e' : v.ganador === v.soy ? 'g' : 'p', n = v.rival ? v.rival.apodo : 'Tu rival';
    const txt = { linea: res === 'g' ? '¡Ganaste!' : `Ganó ${n}`, empate: 'Empate, se llenó el tablero',
      tiempo: res === 'g' ? `A ${n} se le acabó el tiempo. ¡Ganaste!` : 'Se te acabó el tiempo',
      salio: res === 'g' ? `${n} se desconectó. Ganaste` : 'Se perdió tu conexión y la partida se cerró',
      rindio: res === 'g' ? `${n} abandonó. Ganaste` : 'Abandonaste la partida' }[v.motivo] || 'Partida terminada';
    $d('#c4M').textContent = txt;
    const k = $d('#duK'); if (k) { k.className = 'du-k fin ' + res; duAnilloPinta(k, 1, res === 'g' ? '🏆' : res === 'e' ? '🤝' : '💥', ''); }
    if (primera) {
      const st = store.get('c4Vivo', { g: 0, p: 0, e: 0, j: 0 }); st.j++; st[res]++; store.set('c4Vivo', st);
      metrica('liga:duelo:' + res); sumarXP({ g: 60, e: 25, p: 10 }[res], 'c4 en vivo'); tensoJ.calma();
      const cs = [...$d('#c4T').children];
      if (v.linea) setTimeout(() => v.linea.forEach((i, k) => setTimeout(() => chispasEn(cs[i], res === 'g' ? ['#34e0b4', '#9cf5dc', '#fff'] : ['#ff4757', '#ffb0b8'], 7), k * 70)), 380);
      if (res === 'g') { setTimeout(() => flotarEn($d('#c4T'), elogio(), 'grande'), 420); sonar('gana'); } else if (res === 'p') { setTimeout(() => sacudir($d('#c4T'), 7), 380); sonar('pierde'); } else sonar('ok');
      const m = $d('#c4M'); m.insertAdjacentHTML('afterend', `<div class="lg-du-xp">+${{ g: 60, e: 25, p: 10 }[res]} XP</div>`);
    }
    botonesFin();
    if (primera) { const sondea = async k => { if (!activo() || k > 40 || V.sig) return; try { const w = await ligaApi('estado', { c }); if (!activo()) return; V = w; if (w.sig) return botonesFin(); } catch (e) { fallo(e); } tm = setTimeout(() => sondea(k + 1), 2500); };
      tm = setTimeout(() => sondea(0), 2500); }
  };
  const botonesFin = () => {
    if (V.sig && V.sig !== sigVisto) { sigVisto = V.sig; sonar('alerta'); vibrar([30, 60, 30]); }
    acc(V.sig ? `<button class="btn pri" data-du="aceptar">${esc(V.rival ? V.rival.apodo : 'Tu rival')} pide revancha</button><button class="btn" data-du="menu">Salir</button>`
      : `<button class="btn pri" data-du="revancha">Revancha</button><button class="btn" data-du="buscar">Otro rival</button><button class="btn" data-du="menu">Salir</button>`);
  };
  // Consulta liviana: si nada cambió, el servidor responde corto y solo se ajusta el reloj.
  duDespierta = () => { if (activo() && !vuelo && V && V.estado !== 'fin') { clearTimeout(tm); tm = setTimeout(ciclo, 50); } };
  const ciclo = async () => {
    if (!activo() || !c || (V && V.estado === 'fin') || vuelo) return;
    vuelo = true; clearTimeout(tm);
    try { const g0 = gen, w = await ligaApi('estado', { c, n: V && V.n || '' }); duRed($d('#duNet'));
      if (!mando && g0 === gen && activo()) { if (w.igual) { if (V) { V = { ...V, turno: w.turno, n: w.n }; if (w.quedan != null) { q0 = Date.now(); qv = w.quedan; } reloj(); } } else aplicar(w); } }
    catch (e) { if (e.code === 404 || e.code === 403) { vuelo = false; toast(e.message); return jC4Menu(); } }
    vuelo = false;
    if (activo() && V && V.estado !== 'fin') tm = setTimeout(ciclo, duPausa(V, miTurno()));
  };
  const entrar = async (accion, d = {}) => {
    clearTimeout(tm); V = null; cerrado = false; ultVista = -1; marco(); espera(`<div class="lg-busca"><span class="lg-rad"></span><b>${accion === 'buscar' ? 'Buscando rival…' : 'Conectando…'}</b></div>`); acc('');
    try {
      let k = d.c; if (!k) k = (await ligaApi(accion, d)).codigo;
      c = k; aplicar(await ligaApi('unirse', { c: k })); duRed($d('#duNet'));
      if (accion === 'sala') ligaInvitar(c);
      clearInterval(tq); tq = setInterval(() => activo() ? reloj() : clearInterval(tq), 250);
      tm = setTimeout(ciclo, duPausa(V, miTurno()));
    } catch (e) {
      if (!activo()) return;
      espera(`<div class="lg-busca"><b>${esc(e.code === 409 ? 'Esa partida ya empezó o terminó.' : e.code === 404 ? 'No encontramos una partida con ese código.' : e.message)}</b><small>Revisa el código, busca otro rival o juega contra la máquina.</small></div>`);
      acc(`<button class="btn pri" data-du="buscar">Buscar rival</button><button class="btn" data-du="menu">Volver</button>`);
    }
  };
  const jugar = async col => {
    if (!miTurno()) { if (V && V.estado === 'juego') { sacudir($d('#c4T'), 3); sonar('mal'); } return; }
    let r = -1; for (let f = 5; f >= 0; f--) if (!V.tablero[f * C + col]) { r = f; break; }
    if (r < 0) { sacudir($d('#c4T').children[col], 4); sonar('mal'); return; }
    mando = true; gen++; clearTimeout(tm); const prev = V; V = { ...V, tablero: V.tablero.slice(), ultima: r * C + col, turno: 3 - V.soy, movidas: V.movidas + 1 }; V.tablero[r * C + col] = V.soy;
    eraMio = false; q0 = Date.now(); qv = 45; pintaT(); reloj(); $d('#c4T').classList.remove('lg-du-mio'); $d('.du-c4').classList.remove('du-mia');
    try { const w = await ligaApi('mover', { c, col }); mando = false; aplicar(w); duRed($d('#duNet')); }
    catch (e) { mando = false; V = prev; ultVista = prev.ultima; eraMio = true; if (activo()) { pintaT(); reloj(); toast(e.message); } }
    if (activo() && V && V.estado !== 'fin' && !vuelo) { clearTimeout(tm); tm = setTimeout(ciclo, duPausa(V, miTurno())); }
  };
  R.onclick = async e => {
    const b = e.target.closest('[data-du]'); if (!b || !activo()) return; const k = b.dataset.du;
    if (k === 'compartir') ligaInvitar(c);
    else if (k === 'cancelar' || k === 'menu') { if (c && V && V.estado !== 'fin') ligaApi('rendirse', { c }).catch(() => {}); parar(); limpiar = () => {}; jC4Menu(); }
    else if (k === 'rendirse') { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Toca otra vez para abandonar'; b.classList.add('lg-du-ojo'); setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Abandonar'; b.classList.remove('lg-du-ojo'); } }, 3000); return; } try { aplicar(await ligaApi('rendirse', { c })); } catch (er) { toast(er.message); } }
    else if (k === 'invitar') { rev = null; if (c && V && V.estado === 'espera') ligaApi('rendirse', { c }).catch(() => {}); entrar('sala'); }
    else if (k === 'buscar') { rev = null; entrar('buscar'); }
    else if (k === 'aceptar') { rev = null; entrar('unirse', { c: V.sig }); }
    else if (k === 'revancha') { b.disabled = true; try { const { codigo } = await ligaApi('revancha', { c }); rev = V.rival; entrar('unirse', { c: codigo }); } catch (er) { b.disabled = false; toast(er.message); } }
  };
  marco();
  if (modo === 'unir') entrar('unirse', { c: cod }); else entrar(modo === 'invitar' ? 'sala' : 'buscar');
}
function ligaInvitar(c) {
  metrica('liga:duelo:invitar');
  compartir(`🟢 Te reto a Conecta 4 en vivo en Hoy. Entra y jugamos ya, cada uno desde su teléfono.\n${location.origin}/juegos/?duelo=${c}`);
}
// El enlace se lee una sola vez y se quita de la barra de direcciones, para que recargar no lo vuelva a abrir.
(() => {
  const q = new URLSearchParams(location.search), lee = k => (q.get(k) || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 8);
  const c = lee('reto'), du = lee('duelo'), aj = lee('ajedrez');
  if (!c && !du && !aj) return;
  q.delete('reto'); q.delete('duelo'); q.delete('ajedrez'); history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
  if (c) setTimeout(() => ligaAbrirReto(c), 350);
  else if (aj) setTimeout(() => abrirAjedrez(() => ajDuelo('unir', aj), 'Ajedrez en vivo'), 350);
  else setTimeout(() => hojaJuego('Conecta 4 en vivo', 'c4', () => ligaDuelo('unir', du)), 350);
})();

/* Estilos de la liga */
(() => { if (document.getElementById('lgCss')) return; const st = document.createElement('style'); st.id = 'lgCss'; st.textContent = `
.j-fin{overflow-y:auto;place-items:safe center}
.lg-fin{margin:14px 0 2px;padding:12px;border:1px solid var(--line);border-radius:16px;background:color-mix(in srgb,var(--accent) 6%,transparent);text-align:left;display:grid;gap:10px}
.lg-fin p{margin:0;font-size:13.5px;line-height:1.4}.lg-fin .btn{justify-self:stretch}
.lg-cta{color:var(--muted)}.lg-cta b{color:var(--text,inherit)}
.lg-carga{display:flex;align-items:center;gap:9px}.lg-gira{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid color-mix(in srgb,var(--text) 18%,transparent);border-top-color:var(--accent,#4cc3ff);animation:lgGira .8s linear infinite}@keyframes lgGira{to{transform:rotate(360deg)}}
.lg-pos{display:flex;gap:10px;align-items:center;font-size:14px;line-height:1.35}.lg-pos>span{font-size:26px}.lg-pos small{color:var(--muted)}
.lg-reto>b{display:block;font-size:15px;margin-bottom:6px}
.lg-tab{list-style:none;margin:0;padding:0;display:grid;gap:3px}
.lg-tab li{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;font-size:13.5px}
.lg-tab li span{font-family:var(--mono);color:var(--muted);font-size:12px}.lg-tab li em{font-style:normal;font-family:var(--mono);font-size:12.5px;color:var(--muted)}
.lg-tab li b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
.lg-tab li.yo{background:color-mix(in srgb,var(--accent) 16%,transparent)}.lg-tab li.yo em{color:inherit}
.lg-rv{margin:2px 0 10px;padding:9px 11px;border:1px solid var(--line);border-radius:14px;background:var(--card);display:grid;gap:5px;font-size:12.5px}
.lg-rv-t{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.lg-rv-t span:last-child{color:var(--muted)}
.lg-rv-l{display:grid;grid-template-columns:minmax(40px,84px) 1fr minmax(70px,auto);gap:8px;align-items:center}
.lg-rv-l>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--muted)}.lg-rv-l em{font-style:normal;font-family:var(--mono);font-size:11.5px;text-align:right}
.lg-rv-b{height:7px;border-radius:9px;background:color-mix(in srgb,var(--line) 70%,transparent);overflow:hidden}
.lg-rv-b i{display:block;height:100%;width:0;border-radius:9px;transition:width .5s ease}.lg-rv-b.el i{background:#ff7ac6}.lg-rv-b.tu i{background:var(--accent)}
.lg-rv.gana{border-color:color-mix(in srgb,var(--accent) 55%,var(--line))}.lg-rv.pierde{border-color:color-mix(in srgb,#ff7ac6 55%,var(--line))}
.lg-rv-t{align-items:center}.lg-rv-t>span+span{color:var(--muted)}.lg-rv-t small{color:var(--muted);font-weight:400}.lg-rv.fa{border-style:dashed}.lg-rv.fa .lg-rv-b.el i{background:color-mix(in srgb,var(--muted) 70%,#b9a7ff)}
.lg-rv-x{all:unset;cursor:pointer;width:22px;height:22px;display:grid;place-items:center;border-radius:50%;color:var(--muted);font-size:11px;background:var(--card2,var(--bg))}
.lg-fa{font-size:13.5px!important}
.lg-port{padding:12px 14px}.lg-port-t{display:flex;gap:10px;align-items:center}.lg-port-t>span{font-size:24px}.lg-port-t>div{flex:1;min-width:0;display:grid;gap:2px}
.lg-port-t small{color:var(--muted);font-size:12.5px;line-height:1.35}.lg-port-t .btn{flex:none}
.lg-modal{position:fixed;inset:0;z-index:400;display:grid;place-items:safe center;overflow-y:auto;padding:16px;background:color-mix(in srgb,var(--bg) 78%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:rotaIn .25s ease}
.lg-modal-c{width:100%;max-width:380px;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px 20px;display:grid;gap:12px;box-shadow:0 20px 50px -20px rgba(0,0,0,.6)}
.lg-modal-c h3{margin:0;font-size:22px}.lg-modal-c p{margin:0;font-size:14px}.lg-modal-ic{font-size:34px}
.lg-modal-c label{display:grid;gap:6px;font-size:13px;font-weight:600}
.lg-modal-c input,.lg-modal-c select{font:inherit;font-size:16px;font-weight:400;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:inherit;width:100%;box-sizing:border-box}
.lg-err{color:#ff4d6d}.lg-priv{color:var(--faint,var(--muted));font-size:12px!important}
.lg-modal-c .acc2{display:flex;gap:8px;flex-wrap:wrap}.lg-modal-c .acc2 .btn{flex:1}
.lg-port-rk{all:unset;cursor:pointer;box-sizing:border-box;width:100%;margin-top:10px;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--accent) 9%,var(--card2,transparent));display:flex;gap:10px;align-items:center}
.lg-port-rk>span{font-size:22px}.lg-port-rk>div{flex:1;min-width:0;display:grid;gap:1px}.lg-port-rk small{color:var(--muted);font-size:12.5px}.lg-port-rk>i{font-style:normal;font-size:22px;color:var(--muted)}
.lg-port-rk:focus-visible{outline:2px solid var(--accent)}
.lg-rk{max-width:440px;gap:10px;padding:18px 16px}.lg-rk-h{display:flex;align-items:center;justify-content:space-between}
.lg-x{all:unset;cursor:pointer;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:var(--card2,var(--bg));color:var(--muted)}
.lg-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px}.lg-chips::-webkit-scrollbar{display:none}
.lg-chips button,.lg-seg button{all:unset;cursor:pointer;white-space:nowrap;font-size:13px;font-weight:600;padding:7px 11px;border-radius:999px;border:1px solid var(--line);color:var(--muted)}
.lg-chips button.on{background:var(--accent);border-color:var(--accent);color:var(--bg)}
.lg-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:3px;border-radius:12px;background:var(--card2,var(--bg))}
.lg-seg button{border:0;border-radius:9px;text-align:center;overflow:hidden;text-overflow:ellipsis}.lg-seg button.on{background:var(--card);color:inherit;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.lg-rk-b{display:grid;gap:10px;min-height:120px;align-content:start}.lg-rk-t{color:var(--muted);font-size:12.5px!important}
.lg-rk-l li{grid-template-columns:28px 1fr auto}.lg-rk-l li b{display:flex;align-items:baseline;gap:6px;min-width:0}.lg-rk-l li b small{font-weight:400;color:var(--faint,var(--muted));font-size:11.5px;overflow:hidden;text-overflow:ellipsis}
.lg-rk-l li.p1,.lg-rk-l li.p2,.lg-rk-l li.p3{background:color-mix(in srgb,var(--card2,var(--bg)) 70%,transparent)}.lg-rk-l li.yo{background:color-mix(in srgb,var(--accent) 16%,transparent)}
.lg-rk-l li span{text-align:center}.lg-sep{display:block!important;text-align:center;color:var(--muted);padding:0!important}
.lg-md{font-style:normal;font-size:11px;font-weight:700}
.lg-vacio{color:var(--muted);text-align:center;padding:14px 4px}.lg-rk-yo{font-size:13.5px!important;text-align:center}
.lg-verrk{justify-self:stretch}
.lg-chips[hidden]{display:none}.lg-vis{flex:1;margin-right:10px}.lg-vis button{font-size:14px}
.lg-reglas{font-size:12.5px;color:var(--muted);border-top:1px solid var(--line);padding-top:10px}.lg-reglas b{display:block;color:var(--text,inherit);font-size:13px;margin-bottom:3px}.lg-reglas p{margin:0;font-size:12.5px!important;line-height:1.45}
.lg-port-rk+.lg-port-rk{margin-top:6px}
.lg-premio{text-align:center}.lg-premio-ic{font-size:64px;line-height:1;animation:jfIc .7s cubic-bezier(.34,1.56,.64,1) backwards}
.lg-c4m{margin-top:16px;padding:12px;border:1px solid var(--line);border-radius:16px;background:color-mix(in srgb,#34e0b4 7%,transparent);display:grid;gap:8px;text-align:center}
.lg-c4m-t{font-weight:700;font-size:14px}.lg-c4m-b{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.lg-c4m small{color:var(--muted);font-size:12px}
.lg-cod{display:flex;gap:6px;width:100%;max-width:320px;justify-self:center}.lg-cod input{flex:1;min-width:0;font:inherit;font-size:15px;padding:9px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:inherit;text-transform:uppercase;letter-spacing:.12em}.lg-cod input::placeholder{text-transform:none;letter-spacing:0}.lg-cod .btn{flex:none}
.du-vs{width:min(100%,420px);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;margin:2px 0 4px}.du-vs.esp .du-k{visibility:hidden}
.du-p{display:flex;align-items:center;gap:8px;min-width:0;padding:6px 8px;border-radius:16px;border:1px solid transparent;transition:background .3s,border-color .3s,box-shadow .3s,opacity .3s;opacity:.62}
.du-p.el{justify-content:flex-end;text-align:right}.du-p.va{opacity:1}
.du-p.yo.va{background:color-mix(in srgb,#34e0b4 13%,transparent);border-color:color-mix(in srgb,#34e0b4 55%,transparent);box-shadow:0 0 22px -6px rgba(52,224,180,.7)}
.du-p.el.va{background:color-mix(in srgb,#ff4757 12%,transparent);border-color:color-mix(in srgb,#ff4757 50%,transparent);box-shadow:0 0 22px -6px rgba(255,71,87,.65)}
.du-n{display:grid;min-width:0;line-height:1.15}.du-n b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.du-n small{font-size:11px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.du-av{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:15px;color:#062a20;background:linear-gradient(150deg,#7af0cf,#1fb88f)}
.du-av.p2,.du-av.n{color:#fff;background:linear-gradient(150deg,#ff8a95,#d92b3c)}.du-av.b{color:#111;background:linear-gradient(150deg,#fff,#cfcfc6)}.du-av.n{background:linear-gradient(150deg,#555,#161616)}
.du-k{position:relative;width:64px;height:64px;display:grid;place-items:center;align-content:center;flex:none}
.du-k svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.du-k circle{fill:none;stroke-width:5;stroke-linecap:round}.du-k .b{stroke:var(--line)}.du-k .f{stroke:var(--muted);stroke-dasharray:175.93;stroke-dashoffset:0;transition:stroke-dashoffset .25s linear,stroke .3s}
.du-k.mio .f{stroke:#34e0b4}.du-k.el .f{stroke:#ff4757}.du-k.poco .f{stroke:#ffb020}.du-k.mio.poco{animation:duLat .5s ease-in-out infinite alternate}
.du-k b{position:relative;font:800 22px/1 var(--mono,monospace);font-variant-numeric:tabular-nums}.du-k small{position:relative;font-size:9px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin-top:1px}
.du-k.off b{font-size:13px;color:var(--muted)}.du-k.fin b{font-size:26px}.du-k.fin.g .f{stroke:#34e0b4}.du-k.fin.p .f{stroke:#ff4757}
@keyframes duLat{from{transform:scale(1)}to{transform:scale(1.08)}}
.du-msg{margin:4px 0 8px;font-weight:700;min-height:1.3em}
.du-tab{position:relative;width:100%;display:grid;justify-items:center}.du-tab[hidden]{display:none}
.du-c4 .c4-t{transition:box-shadow .4s,transform .4s}.du-c4.du-mia .c4-t{box-shadow:0 0 0 3px rgba(52,224,180,.55),0 0 34px -4px rgba(52,224,180,.55),0 14px 30px -12px rgba(19,35,90,.9)}
.du-flash{position:absolute;left:50%;top:42%;z-index:30;pointer-events:none;padding:10px 22px;border-radius:999px;font-weight:900;font-size:22px;letter-spacing:.02em;white-space:nowrap;color:#04261c;background:#34e0b4;box-shadow:0 10px 30px -8px rgba(0,0,0,.6);animation:duFlash 1s cubic-bezier(.34,1.56,.64,1) forwards}
.du-flash.el{background:#ff4757;color:#fff}
@keyframes duFlash{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}30%{transform:translate(-50%,-50%) scale(1)}78%{opacity:1}100%{opacity:0;transform:translate(-50%,-62%) scale(.98)}}
.du-pie{display:flex;justify-content:center;margin:6px 0 2px}.du-pie:has(.du-red:empty){display:none}
.du-red{display:inline-flex;align-items:flex-end;gap:2px;font-size:11px;color:var(--muted)}.du-red i{width:4px;border-radius:2px;background:var(--line)}.du-red i:nth-child(1){height:5px}.du-red i:nth-child(2){height:8px}.du-red i:nth-child(3){height:11px}
.du-red span{margin-left:5px;font-variant-numeric:tabular-nums}.du-red small{margin-left:6px;opacity:.65;font-variant-numeric:tabular-nums}.du-red.r3 i{background:#34e0b4}.du-red.r2 i:nth-child(-n+2){background:#ffb020}.du-red.r1 i:nth-child(1){background:#ff4757}
.du-cod{display:flex;gap:8px;justify-content:center;margin:4px 0}.du-cod span{width:46px;height:56px;display:grid;place-items:center;border-radius:12px;font:800 28px/1 var(--mono,monospace);background:var(--card);border:1px solid var(--line);box-shadow:inset 0 -3px 0 color-mix(in srgb,#34e0b4 60%,transparent)}
.lg-du .c4-t:not(.lg-du-mio){cursor:default}.lg-du .c4-t[hidden]{display:none}
.lg-du-e{width:min(100%,400px);min-height:220px;display:grid;place-items:center}.lg-du-e[hidden]{display:none}
.lg-busca{display:grid;gap:8px;justify-items:center;text-align:center}.lg-busca b{font-size:16px}.lg-busca small{color:var(--muted);font-size:12.5px;max-width:280px;line-height:1.4}
.lg-busca code{font-size:20px;letter-spacing:.2em;padding:4px 12px;border:1px dashed var(--line);border-radius:10px}
.lg-rad{width:54px;height:54px;border-radius:50%;background:#34e0b4;opacity:.85;animation:lgRad 1.4s ease-out infinite}
@keyframes lgRad{0%{box-shadow:0 0 0 0 rgba(52,224,180,.55);transform:scale(.85)}70%{box-shadow:0 0 0 22px rgba(52,224,180,0);transform:scale(1)}100%{box-shadow:0 0 0 0 rgba(52,224,180,0);transform:scale(.85)}}
.lg-du-xp{font-weight:800;color:#34e0b4;font-size:13px;margin:-2px 0 6px}
.lg-du .c4-acc{flex-wrap:wrap;justify-content:center}.lg-du-ojo{border-color:#ff4757!important;color:#ff4757!important}
@media (prefers-reduced-motion:reduce){.lg-rad,.du-k.mio.poco{animation:none}.du-flash{animation-duration:.01s}}
`; document.head.appendChild(st); })();
