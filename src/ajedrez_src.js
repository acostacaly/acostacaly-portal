/* =========================================================
   AJEDREZ: contra la máquina (Stockfish en el teléfono) y en vivo contra otra persona (liga.php valida cada jugada).
   Este archivo se carga solo cuando alguien abre el ajedrez. Antes de este código va chess.js (AJ_CHESS) y el
   dibujo de las piezas (AJ_PIEZAS); los arma src/build.py en /ajedrez/ajedrez.js.
   ========================================================= */
const AJ_NOM = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
const AJ_NOM_M = { p: 'Peón', n: 'Caballo', b: 'Alfil', r: 'Torre', q: 'Dama', k: 'Rey' };
const AJ_REGLA = {
  p: 'El peón avanza recto una casilla (dos en su primera jugada) y solo captura en diagonal, hacia adelante.',
  n: 'El caballo salta en forma de L: dos casillas en una dirección y una al lado. Puede saltar sobre otras piezas.',
  b: 'El alfil se mueve en diagonal, todas las casillas que quiera, sin saltar piezas.',
  r: 'La torre se mueve en línea recta, a lo largo o a lo ancho, sin saltar piezas.',
  q: 'La dama se mueve en línea recta o en diagonal, todas las casillas que quiera. Es la pieza más fuerte.',
  k: 'El rey se mueve una sola casilla en cualquier dirección y nunca puede quedar atacado.',
};
const AJ_VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const AJ_NIV = { facil: ['Fácil', 'bronce', 20], medio: ['Medio', 'plata', 40], dificil: ['Difícil', 'oro', 80] };
const AJ_RITMOS = { '5+0': ['5 min', 'Rápida'], '10+0': ['10 min', 'Normal'], '15+10': ['15 min + 10 s', 'Con calma'] };
const AJ_LETRA = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };   // notación en español: Rey, Dama, Torre, Alfil, Caballo
const ajSan = s => s.replace(/[KQRBN]/g, x => AJ_LETRA[x]);
const ajMsDe = ms => { const s = Math.ceil(ms / 1000); return s >= 60 ? `${Math.floor(s / 60)}:${pad(s % 60)}` : ms < 10000 ? (ms / 1000).toFixed(1) : `0:${pad(s)}`; };

/* ---------- Tablero: dibujo, toques, arrastre, coronación y explicación de jugadas no válidas ---------- */
function ajTablero(cont, { alMover, puedeMover, ayudas = () => true, alAviso = () => {} }) {
  if (!document.getElementById('ajSprite')) document.body.insertAdjacentHTML('beforeend', `<svg id="ajSprite" style="display:none" aria-hidden="true"><defs>${AJ_PIEZAS}</defs></svg>`);
  const el = document.createElement('div'); el.className = 'aj-t'; cont.appendChild(el);
  const F = 'abcdefgh';
  let ch = new AJ_CHESS(), lado = 'w', sel = null, dests = [], ult = null, pista = null, fantasma = null, arr = null, anim = null, bloqueo = false;
  const casillaDe = i => lado === 'w' ? F[i % 8] + (8 - Math.floor(i / 8)) : F[7 - i % 8] + (1 + Math.floor(i / 8));
  const pieza = p => `<svg viewBox="0 0 40 40" class="aj-p"><use href="#aj-${p.color}${p.type}"/></svg>`;
  const celda = s => el.querySelector(`[data-s="${s}"]`);
  const reyEnJaque = () => { if (!ch.inCheck()) return null; for (const f of ch.board()) for (const p of f) if (p && p.type === 'k' && p.color === ch.turn()) return p.square; return null; };
  function pintar() {
    const jq = reyEnJaque(); let h = '';
    for (let i = 0; i < 64; i++) {
      const s = casillaDe(i), p = ch.get(s), cl = ((s.charCodeAt(0) + +s[1]) % 2) ? 'cl' : 'os';
      const marcas = [cl, ult && ult.includes(s) ? 'ult' : '', sel === s ? 'sel' : '', jq === s ? 'jq' : '', pista && pista.includes(s) ? 'pis' : '',
        dests.includes(s) ? (p || (ch.get(sel) && ch.get(sel).type === 'p' && s[0] !== sel[0]) ? 'cap' : 'dst') : ''].filter(Boolean).join(' ');
      h += `<div class="aj-c ${marcas}" data-s="${s}">${i % 8 === 0 ? `<em class="aj-r">${s[1]}</em>` : ''}${i >= 56 ? `<em class="aj-f">${s[0]}</em>` : ''}${p ? pieza(p) : ''}</div>`;
    }
    el.innerHTML = h;
  }
  // La pieza que se movió entra deslizándose desde su casilla de origen.
  function deslizar(de, a) {
    if (QUIETO || !de || !a) return; const cd = celda(de), ca = celda(a); if (!cd || !ca) return; const p = ca.querySelector('.aj-p'); if (!p || !p.animate) return;
    const r1 = cd.getBoundingClientRect(), r2 = ca.getBoundingClientRect();
    p.animate([{ transform: `translate(${r1.left - r2.left}px,${r1.top - r2.top}px)` }, { transform: 'none' }], { duration: 190, easing: 'cubic-bezier(.2,.7,.3,1)' });
  }
  function elegir(s) {
    sel = s; dests = s ? ch.moves({ square: s, verbose: true }).map(m => m.to) : []; pintar();
    if (s && ayudas()) { const p = ch.get(s); alAviso(`<b>${AJ_NOM_M[p.type]}.</b> ${AJ_REGLA[p.type]}${dests.length ? '' : ' Ahora no tiene jugadas posibles.'}`, 'info'); }
  }
  // Por qué no se puede: rey en jaque, pieza clavada, enroque no permitido o la pieza no se mueve así.
  function porQue(de, a) {
    const p = ch.get(de); if (!p) return '';
    let pseudo = []; try { pseudo = ch._moves({ legal: false, square: de }).map(m => m.to); } catch {}
    const aIdx = s => (8 - +s[1]) * 16 + (s.charCodeAt(0) - 97); const libre = pseudo.some(t => t === aIdx(a));
    if (p.type === 'k' && de[1] === a[1] && Math.abs(de.charCodeAt(0) - a.charCodeAt(0)) === 2)
      return 'No puedes enrocar ahora. Para enrocar, ni el rey ni esa torre deben haberse movido, no puede haber piezas entre ellos, y el rey no puede estar en jaque ni pasar por una casilla atacada.';
    if (libre) return ch.inCheck() ? 'Tu rey está en jaque y esa jugada no lo salva. Mueve el rey, tapa el ataque o captura la pieza que ataca.' : `Esa jugada dejaría a tu rey en jaque, así que no se permite. Ese ${AJ_NOM[p.type]} está protegiendo a tu rey.`;
    const q = ch.get(a); if (q && q.color === p.color) return '';
    if (ch.inCheck() && ch.moves({ square: de }).length === 0) return `Tu rey está en jaque: primero tienes que salvarlo. Ese ${AJ_NOM[p.type]} no puede ayudar.`;
    return AJ_REGLA[p.type];
  }
  function intentar(de, a, prom) {
    const ms = ch.moves({ square: de, verbose: true }).filter(m => m.to === a);
    if (!ms.length) return false;
    if (ms.length > 1 && !prom) { coronar(de, a); return true; }
    const m = ms.find(x => !prom || x.promotion === prom) || ms[0];
    sel = null; dests = []; alMover(m.from + m.to + (m.promotion || '')); return true;
  }
  function coronar(de, a) {
    const c = ch.turn(), ov = document.createElement('div'); ov.className = 'aj-cor';
    ov.innerHTML = `<div><b>¿En qué pieza se convierte tu peón?</b><span>${['q', 'r', 'b', 'n'].map(t => `<button data-t="${t}" aria-label="${AJ_NOM[t]}">${pieza({ color: c, type: t })}<small>${AJ_NOM_M[t]}</small></button>`).join('')}</span><button class="btn" data-t="">Cancelar</button></div>`;
    cont.appendChild(ov); bloqueo = true;
    ov.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; ov.remove(); bloqueo = false; if (b.dataset.t) intentar(de, a, b.dataset.t); else elegir(null); };
  }
  const mio = s => { const p = ch.get(s); return p && p.color === ch.turn() && puedeMover(); };
  const bajo = (x, y) => { const e = document.elementFromPoint(x, y); const c = e && e.closest && e.closest('.aj-c'); return c && el.contains(c) ? c.dataset.s : null; };
  el.addEventListener('pointerdown', e => {
    if (bloqueo || e.button > 0) return; const s = bajo(e.clientX, e.clientY); if (!s) return;
    if (sel && dests.includes(s) && puedeMover()) { e.preventDefault(); intentar(sel, s); return; }
    if (mio(s)) {
      e.preventDefault(); const ya = sel === s; if (!ya) elegir(s);
      arr = { s, x: e.clientX, y: e.clientY, ya, id: e.pointerId, mov: false }; try { el.setPointerCapture(e.pointerId); } catch {}
      return;
    }
    if (sel) { const m = porQue(sel, s); if (m) { alAviso(m, 'mal'); sonar('mal'); sacudir(celda(sel), 4); } elegir(null); }
    else { const p = ch.get(s); if (p && puedeMover() && p.color !== ch.turn()) alAviso('Esa pieza es de tu rival. Toca una de las tuyas.', 'info'); else if (!puedeMover() && p) alAviso('Espera tu turno.', 'info'); }
  });
  el.addEventListener('pointermove', e => {
    if (!arr || e.pointerId !== arr.id) return;
    if (!arr.mov && Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 7) return;
    if (!arr.mov) { arr.mov = true; const c = celda(arr.s), p = c && c.querySelector('.aj-p'); if (!p) return; const r = c.getBoundingClientRect();
      fantasma = p.cloneNode(true); fantasma.classList.add('aj-fan'); fantasma.style.width = fantasma.style.height = r.width * 1.25 + 'px'; document.body.appendChild(fantasma); p.style.opacity = '.25'; }
    if (fantasma) { const w = parseFloat(fantasma.style.width); fantasma.style.transform = `translate(${e.clientX - w / 2}px,${e.clientY - w * .8}px)`; }
    const s = bajo(e.clientX, e.clientY); el.querySelectorAll('.aj-c.sobre').forEach(c => c.classList.remove('sobre')); if (s && dests.includes(s)) celda(s).classList.add('sobre');
  });
  const soltar = e => {
    if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null;
    if (fantasma) { fantasma.remove(); fantasma = null; }
    if (a.mov) { const s = bajo(e.clientX, e.clientY); if (s && s !== a.s && dests.includes(s)) { anim = 'arrastre'; intentar(a.s, s); return; }
      if (s && s !== a.s) { const m = porQue(a.s, s); if (m) { alAviso(m, 'mal'); sonar('mal'); } } pintar(); return; }
    if (a.ya) elegir(null);
  };
  el.addEventListener('pointerup', soltar); el.addEventListener('pointercancel', e => { if (arr && e.pointerId === arr.id) { arr = null; if (fantasma) { fantasma.remove(); fantasma = null; } pintar(); } });
  return {
    el, ch: () => ch,
    // Pone una posición (por FEN o por la lista de jugadas) y anima la última jugada si es nueva.
    poner(jugadas, { animar = true, fen0 } = {}) {
      const n = fen0 ? new AJ_CHESS(fen0) : new AJ_CHESS(); for (const u of jugadas) n.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      const h = n.history({ verbose: true }), u = h[h.length - 1], nueva = !!u && (h.length !== ch.history().length || ch.fen() !== n.fen());
      ch = n; ult = u ? [u.from, u.to] : null; if (nueva) pista = null;
      if (sel && !(ch.get(sel) && ch.get(sel).color === ch.turn())) { sel = null; dests = []; } else if (sel) dests = ch.moves({ square: sel, verbose: true }).map(m => m.to);
      pintar(); if (nueva && animar && anim !== 'arrastre') deslizar(u.from, u.to); anim = null;
      return u;
    },
    lado(c) { lado = c; pintar(); }, pista(p) { pista = p; pintar(); }, soltarSel() { sel = null; dests = []; pintar(); },
  };
}

/* ---------- La máquina: Stockfish 10 en un Worker. Si no carga (sin señal la primera vez), juega un rival sencillo. ---------- */
const ajMotor = (() => {
  // v133: viejas = respuestas de búsquedas que ya se cancelaron. Si llegaban tarde, se tomaban como la jugada de la
  // búsqueda nueva (una jugada de otra posición) y la partida se quedaba en «Piensa la máquina».
  let w = null, listo = null, esperando = null, roto = false, viejas = 0;
  const enviar = t => w && w.postMessage(t);
  function iniciar() {
    if (listo) return listo;
    listo = new Promise(ok => {
      try {
        w = new Worker(typeof WebAssembly === 'object' ? `/ajedrez/stockfish.js?v=${VER}#/ajedrez/stockfish.wasm?v=${VER}` : `/ajedrez/stockfish.asm.js?v=${VER}`);
        const t = setTimeout(() => { roto = true; ok(false); }, 15000);
        w.onmessage = e => { const l = String(e.data || '');
          if (l === 'uciok') enviar('isready'); else if (l === 'readyok' && !w._ok) { w._ok = 1; clearTimeout(t); ok(true); }
          else if (l.startsWith('bestmove')) { if (viejas > 0) { viejas--; return; } if (esperando) { const f = esperando; esperando = null; f(l.split(' ')[1]); } } };
        w.onerror = () => { roto = true; clearTimeout(t); ok(false); if (esperando) { const f = esperando; esperando = null; f(null); } };
        enviar('uci');
      } catch { roto = true; ok(false); }
    });
    return listo;
  }
  // Rival sencillo de reserva: prefiere capturas buenas y no regalar piezas.
  function sencillo(fen) {
    const c = new AJ_CHESS(fen), ms = c.moves({ verbose: true }); let mejor = null, mv = -1e9;
    for (const m of ms) { let v = Math.random() * .6 + (m.captured ? AJ_VALOR[m.captured] * 1.2 : 0) + (m.promotion ? 8 : 0);
      c.move(m); if (c.isCheckmate()) v += 100; if (c.moves({ verbose: true }).some(r => r.to === m.to)) v -= AJ_VALOR[m.piece] * .9; c.undo(); if (v > mv) { mv = v; mejor = m; } }
    return mejor ? mejor.from + mejor.to + (mejor.promotion || '') : null;
  }
  return {
    iniciar, roto: () => roto,
    async jugada(fen, { skill = 20, depth, movetime }) {
      if (!(await iniciar())) return sencillo(fen);
      if (esperando) { const f = esperando; esperando = null; viejas++; enviar('stop'); f(null); }
      return new Promise(ok => {
        esperando = ok; enviar('ucinewgame'); enviar(`setoption name Skill Level value ${skill}`); enviar(`position fen ${fen}`);
        enviar('go' + (depth ? ` depth ${depth}` : '') + (movetime ? ` movetime ${movetime}` : ''));
        setTimeout(() => { if (esperando === ok) enviar('stop'); }, (movetime || 3000) + 4000);
      }).then(m => { if (!m || m === '(none)') return sencillo(fen);
        try { const c = new AJ_CHESS(fen); return c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }) ? m : sencillo(fen); } catch { return sencillo(fen); } });
    },
    parar() { if (esperando) enviar('stop'); },
  };
})();
// Fácil: mucha imprecisión a propósito; Medio: juega bien pero se equivoca; Difícil: Stockfish completo.
const AJ_FUERZA = { facil: { skill: 0, depth: 1, azar: .3 }, medio: { skill: 6, depth: 6, movetime: 700, azar: 0 }, dificil: { skill: 20, movetime: 1500, azar: 0 } };

/* ---------- Piezas capturadas y ventaja de material ---------- */
function ajMaterial(ch) {
  const ini = { p: 8, n: 2, b: 2, r: 2, q: 1 }, hay = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  for (const f of ch.board()) for (const p of f) if (p && p.type !== 'k') hay[p.color][p.type]++;
  const comidas = c => { const o = []; for (const t of ['q', 'r', 'b', 'n', 'p']) for (let k = 0; k < Math.max(0, ini[t] - hay[c][t]); k++) o.push(t); return o; };
  const pts = c => Object.entries(hay[c]).reduce((s, [t, n]) => s + AJ_VALOR[t] * n, 0);
  return { w: comidas('b'), b: comidas('w'), dif: pts('w') - pts('b') };   // w: lo que capturaron las blancas
}
function ajFilaJugador(c, ch) {
  const m = ajMaterial(ch), lista = m[c], ventaja = c === 'w' ? m.dif : -m.dif, otro = c === 'w' ? 'b' : 'w';
  return `${lista.map(t => `<svg viewBox="0 0 40 40"><use href="#aj-${otro}${t}"/></svg>`).join('')}${ventaja > 0 ? `<b>+${ventaja}</b>` : ''}`;
}
function ajLista(ch) {
  const h = ch.history(); let s = '';
  for (let i = 0; i < h.length; i += 2) s += `<span><i>${i / 2 + 1}.</i> ${ajSan(h[i])}${h[i + 1] ? ' ' + ajSan(h[i + 1]) : ''}</span>`;
  return s || '<span class="faint">Aquí aparecen las jugadas</span>';
}
// Cómo terminó, en palabras simples.
function ajFinTexto(motivo, gane, nomRival) {
  const r = nomRival || 'Tu rival';
  return {
    mate: gane ? '¡Jaque mate! Ganaste' : `Jaque mate. Ganó ${r}`,
    ahogado: 'Tablas por ahogado: el que debía mover no tenía jugadas y su rey no estaba en jaque',
    material: 'Tablas: ya no quedan piezas suficientes para dar jaque mate',
    repeticion: 'Tablas: la misma posición se repitió tres veces',
    '50': 'Tablas: pasaron 50 jugadas sin capturas ni movimientos de peón',
    acuerdo: 'Tablas de mutuo acuerdo',
    rindio: gane ? `${r} abandonó. Ganaste` : 'Abandonaste la partida',
    tiempo: gane ? `A ${r} se le acabó el tiempo. Ganaste` : 'Se te acabó el tiempo',
    tiempo_tablas: 'Se acabó un reloj, pero el otro no tenía piezas para dar mate: tablas',
    salio: gane ? `${r} se desconectó. Ganaste` : 'Se perdió tu conexión y la partida se cerró',
    salio_tablas: 'Alguien se desconectó, pero no quedaban piezas para dar mate: tablas',
    anulada: 'Partida anulada: terminó antes de que cada uno hiciera su primera jugada. No cuenta para nadie',
  }[motivo] || 'Partida terminada';
}
const ajFinChess = ch => ch.isCheckmate() ? 'mate' : ch.isStalemate() ? 'ahogado' : ch.isInsufficientMaterial() ? 'material' : ch.isThreefoldRepetition() ? 'repeticion' : ch.isDrawByFiftyMoves() ? '50' : null;
function ajSonido(u, ch) { if (!u) return; if (ch.inCheck()) { sonar('alerta'); vibrar([20, 40, 20]); } else if (u.captured) { sonar('ok'); vibrar(14); } else { sonar('pon', u.color === 'w' ? 1 : 0); vibrar(8); } }

/* ---------- Menú ---------- */
function jAjedrezMenu() {
  limpiar(); limpiar = () => {};
  const st = store.get('ajStats', { g: 0, p: 0, e: 0, j: 0 }), sv = store.get('ajVivo', { g: 0, p: 0, e: 0, j: 0 }), guardada = store.get('ajPartida', null);
  const color = store.get('ajColor', 'w'), ritmo = store.get('ajRitmo', '10+0');
  J.innerHTML = `<div class="j-intro aj-menu">${cabecera('ajedrez')}${arte('ajedrez')}<div class="tag">Ajedrez</div><h3>El juego de reyes, desde tu teléfono</h3>
    <p>Contra la máquina, a tu ritmo, o en vivo contra otra persona con reloj.</p>
    ${guardada ? `<button class="btn pri aj-sigue" data-aj="seguir">Continuar partida · ${AJ_NIV[guardada.nivel][0]}<small>${plural(Math.ceil(guardada.jugadas.length / 2), 'jugada')}</small></button>` : ''}
    <div class="aj-bloque"><div class="aj-bt">🤖 Contra la máquina</div>
      <div class="aj-chips" data-grupo="color">${[['w', 'Blancas'], ['b', 'Negras'], ['x', 'Al azar']].map(([k, t]) => `<button class="${k === color ? 'on' : ''}" data-v="${k}">${t}</button>`).join('')}</div>
      <div class="sd-niv">${Object.entries(AJ_NIV).map(([k, v]) => `<button class="btn" data-n="${k}">${v[0]}<small style="display:block;font-size:11px;opacity:.8">medalla ${MEDALLA[v[1]][0].toLowerCase()}</small></button>`).join('')}</div>
      <small class="faint">${st.j ? `Marcador: Tú ${st.g} – ${st.p} Máquina · tablas ${st.e}` : 'Las blancas mueven primero. Si nunca has jugado, empieza en Fácil.'}</small></div>
    <div class="aj-bloque lg-c4m"><div class="lg-c4m-t">⚡ En vivo contra otra persona</div>
      <div class="aj-chips" data-grupo="ritmo">${Object.entries(AJ_RITMOS).map(([k, v]) => `<button class="${k === ritmo ? 'on' : ''}" data-v="${k}">${v[0]}</button>`).join('')}</div>
      <div class="lg-c4m-b"><button class="btn pri" data-aj="buscar">Buscar rival</button><button class="btn" data-aj="invitar">Invitar a un amigo</button></div>
      ${ligaCodForm()}
      <small>${sv.j ? `En vivo: ${plural(sv.g, 'victoria')}, ${plural(sv.p, 'derrota')}${sv.e ? `, ${plural(sv.e, 'tablas', 'tablas')}` : ''}` : 'Cada uno juega desde su teléfono, con reloj. El servidor revisa cada jugada.'}</small></div>
    <button class="btn aj-aprende" data-aj="aprende">¿Primera vez? Aprende lo básico</button></div>`;
  conectarCabecera('ajedrez');
  J.querySelector('.aj-menu').onclick = e => {
    const ch = e.target.closest('.aj-chips button'); if (ch) { const g = ch.parentNode.dataset.grupo; ch.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === ch)); store.set(g === 'color' ? 'ajColor' : 'ajRitmo', ch.dataset.v); sonar('tic'); return; }
    const n = e.target.closest('[data-n]'); if (n) { const c = store.get('ajColor', 'w'); jAjedrez(n.dataset.n, c === 'x' ? (Math.random() < .5 ? 'w' : 'b') : c); return; }
    const b = e.target.closest('[data-aj]'); if (!b) return; const k = b.dataset.aj;
    if (k === 'seguir') jAjedrez(guardada.nivel, guardada.color, guardada);
    else if (k === 'aprende') ayuda('ajedrez');
    else ajDuelo(k, null, store.get('ajRitmo', '10+0'));
  };
  J.querySelector('.aj-menu [data-cod]').onsubmit = e => { e.preventDefault(); const c = ligaCodLeer(e.target); if (c) ajDuelo('unir', c); };
}

/* ---------- Partida contra la máquina ---------- */
function jAjedrez(nivel, color, previa) {
  limpiar(); limpiar = () => {};
  let jugadas = previa ? previa.jugadas.slice() : [], pistas = previa ? previa.pistas || 0 : 0, deshechas = previa ? previa.deshechas || 0 : 0, fin = false, piensa = false, vivo = true, ronda = 0;
  const yo = color, el = yo === 'w' ? 'b' : 'w', NIV = AJ_NIV[nivel];
  J.innerHTML = `<div class="aj">${cabecera('ajedrez', `<button class="j-ic aj-ay${store.get('ajAyudas', true) ? ' on' : ''}" data-ayudas aria-label="Ayudas">💡</button>`)}
    <div class="aj-j aj-arr"><span class="aj-nom">🤖 Máquina · ${NIV[0]}</span><span class="aj-cap" id="ajCa"></span></div>
    <div id="ajT"></div>
    <div class="aj-j"><span class="aj-nom">Tú</span><span class="aj-cap" id="ajCb"></span></div>
    <div class="c4-msg aj-msg" id="ajM"></div><div class="aj-av" id="ajAv" hidden></div>
    <div class="aj-ls" id="ajL"></div>
    <div class="c4-acc aj-acc"><button class="btn" data-ac="pista">Pista</button><button class="btn" data-ac="deshacer">Deshacer</button><button class="btn" data-ac="rendirse">Rendirse</button></div></div>`;
  conectarCabecera('ajedrez');
  const R = J, aviso = (html, tipo) => { const a = R.querySelector('#ajAv'); if (!a) return; a.hidden = !html; a.className = 'aj-av ' + (tipo || ''); a.innerHTML = html || ''; };
  const T = ajTablero(R.querySelector('#ajT'), { alMover: u => mover(u), puedeMover: () => !fin && !piensa && T.ch().turn() === yo, ayudas: () => store.get('ajAyudas', true), alAviso: aviso });
  T.lado(yo);
  const msg = t => { const m = R.querySelector('#ajM'); if (m) { m.textContent = t; m.classList.toggle('piensa', piensa); } };
  const guardar = () => store.set('ajPartida', fin || !jugadas.length ? null : { nivel, color, jugadas, pistas, deshechas });
  const pintarExtras = () => { const ch = T.ch(); R.querySelector('#ajCa').innerHTML = ajFilaJugador(el, ch); R.querySelector('#ajCb').innerHTML = ajFilaJugador(yo, ch);
    const l = R.querySelector('#ajL'); l.innerHTML = ajLista(ch); l.scrollLeft = l.scrollWidth; };
  const estado = () => { const ch = T.ch(); if (fin) return; if (piensa) msg('Piensa la máquina'); else if (ch.inCheck()) { msg('¡Jaque! Salva a tu rey'); if (store.get('ajAyudas', true)) aviso('Tu rey está atacado. Puedes moverlo, poner una pieza en medio o capturar a la pieza que ataca.', 'mal'); } else msg('Tu turno'); };
  function terminar(motivo, ganador) {
    fin = true; store.set('ajPartida', null); T.soltarSel(); const ch = T.ch();
    const res = ganador === '=' ? 'e' : ganador === yo ? 'g' : 'p';
    msg(ajFinTexto(motivo, res === 'g', 'La máquina').replace(`Ganó La máquina`, 'Ganó la máquina')); aviso('');
    const st = store.get('ajStats', { g: 0, p: 0, e: 0, j: 0 }); st.j++; st[res]++; st.r = res === 'g' ? (st.r || 0) + 1 : 0; store.set('ajStats', st);
    evento('ajedrez', { res, niv: nivel }); metrica('juego:ajedrez_' + nivel + '_' + res);
    const xp = sumarXP(res === 'g' ? NIV[2] : res === 'e' ? Math.round(NIV[2] / 3) : 5);
    if (res === 'g') { setTimeout(() => flotarEn(T.el, elogio(), 'grande'), 300); } else if (res === 'p') { sonar('pierde'); setTimeout(() => sacudir(T.el, 6), 200); } else sonar('ok');
    tensoJ.calma();
    const nivs = Object.keys(AJ_NIV), sube = nivs[nivs.indexOf(nivel) + 1], ayudasTxt = [pistas ? plural(pistas, 'pista') : '', deshechas ? plural(deshechas, 'jugada deshecha', 'jugadas deshechas') : ''].filter(Boolean).join(' y ');
    setTimeout(() => vivo && finJuego({ id: 'ajedrez', titulo: `Nivel ${NIV[0].toLowerCase()} · marcador total`, valor: `${st.g} – ${st.p}`, perdio: res === 'p',
      veredicto: res === 'g' ? '¡Le ganaste a la máquina!' : res === 'p' ? 'La máquina ganó esta' : '¡Tablas!', detalle: ajFinTexto(motivo, res === 'g', 'la máquina') + (ayudasTxt ? ` · con ${ayudasTxt}` : ''),
      stats: [['♟', Math.ceil(ch.history().length / 2), 'jugadas'], ['🔥', st.r, st.r === 1 ? 'victoria seguida' : 'victorias seguidas'], ['🎮', st.j, st.j === 1 ? 'partida' : 'partidas']],
      reto: res === 'g' ? (sube ? `Sube a ${AJ_NIV[sube][0].toLowerCase()} y gana la medalla de ${MEDALLA[AJ_NIV[sube][1]][0].toLowerCase()}` : 'Ahora prueba en vivo contra otra persona') : `Revancha: gánale en ${NIV[0].toLowerCase()}`,
      medalla: res === 'g' ? NIV[1] : null, xp, acciones: [['Revancha', () => jAjedrez(nivel, color === 'w' ? 'b' : 'w')], ['Cambiar nivel', () => jAjedrezMenu()], ['Ver tablero', ov => ov.remove()]] }), 1400);
  }
  function revisar() { const ch = T.ch(), m = ajFinChess(ch); if (m) { terminar(m, m === 'mate' ? (ch.turn() === 'w' ? 'b' : 'w') : '='); return true; } return false; }
  async function turnoMaquina() {
    piensa = true; estado(); const r = ++ronda, t0 = Date.now(), f = AJ_FUERZA[nivel], ch = T.ch();
    let u = await ajMotor.jugada(ch.fen(), f);
    if (f.azar && Math.random() < f.azar) { const ms = ch.moves({ verbose: true }); const m = ms[Math.floor(Math.random() * ms.length)]; u = m.from + m.to + (m.promotion || ''); }
    await new Promise(ok => setTimeout(ok, Math.max(0, 550 - (Date.now() - t0))));
    if (!vivo || r !== ronda || fin) return;
    if (!u || !(() => { try { const c = new AJ_CHESS(ch.fen()); return !!c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { return false; } })()) {
      const ms = ch.moves({ verbose: true }); if (!ms.length) { piensa = false; revisar(); return; } const m = ms[Math.floor(Math.random() * ms.length)]; u = m.from + m.to + (m.promotion || ''); }
    piensa = false; jugadas.push(u); const mv = T.poner(jugadas); ajSonido(mv, T.ch()); pintarExtras(); guardar();
    if (!revisar()) estado();
  }
  function mover(u) {
    if (fin || piensa) return; aviso(''); T.pista(null); jugadas.push(u); const mv = T.poner(jugadas); ajSonido(mv, T.ch()); pintarExtras(); guardar();
    tensoJ.fijar(Math.min(1, T.ch().history().length / 90));
    if (!revisar()) turnoMaquina();
  }
  R.querySelector('.aj-acc').onclick = async e => {
    const b = e.target.closest('[data-ac]'); if (!b || fin) return; const k = b.dataset.ac;
    if (k === 'pista') { if (piensa || T.ch().turn() !== yo) return; b.disabled = true; msg('Buscando una buena jugada'); const u = await ajMotor.jugada(T.ch().fen(), { skill: 20, depth: 12, movetime: 900 }); b.disabled = false; if (!vivo || fin || !u) return;
      pistas++; guardar(); const p = T.ch().get(u.slice(0, 2)); T.pista([u.slice(0, 2), u.slice(2, 4)]); estado(); aviso(`💡 Prueba mover ${p ? 'tu ' + AJ_NOM[p.type] : 'la pieza'} de <b>${u.slice(0, 2)}</b> a <b>${u.slice(2, 4)}</b> (marcado en azul).`, 'info'); }
    else if (k === 'deshacer') { if (!jugadas.length) return; ronda++; ajMotor.parar(); piensa = false;
      do { jugadas.pop(); } while (jugadas.length && (jugadas.length % 2 === 0 ? 'w' : 'b') !== yo);
      deshechas++; T.poner(jugadas, { animar: false }); pintarExtras(); guardar(); aviso(''); sonar('tic'); estado(); if (T.ch().turn() !== yo) turnoMaquina(); }
    else if (k === 'rendirse') { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Toca otra vez'; b.classList.add('lg-du-ojo'); setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Rendirse'; b.classList.remove('lg-du-ojo'); } }, 3000); return; }
      ronda++; ajMotor.parar(); piensa = false; terminar('rindio', el); }
  };
  R.querySelector('[data-ayudas]').onclick = e => { const on = !store.get('ajAyudas', true); store.set('ajAyudas', on); e.currentTarget.classList.toggle('on', on); toast(on ? 'Ayudas activadas: te explico cada pieza y cada jugada no válida' : 'Ayudas desactivadas'); if (!on) aviso(''); };
  limpiar = () => { vivo = false; ronda++; ajMotor.parar(); };
  T.poner(jugadas, { animar: false }); pintarExtras(); entrada(T.el);
  ajMotor.iniciar();
  if (!revisar()) { if (T.ch().turn() !== yo) turnoMaquina(); else { estado(); if (!jugadas.length) aviso(yo === 'w' ? 'Juegas con las <b>blancas</b> y empiezas tú. Toca una pieza para ver a dónde puede ir.' : 'Juegas con las <b>negras</b>. La máquina empieza.', 'info'); } }
}

/* ---------- En vivo contra otra persona ---------- */
let AJ_DU = 0;
async function ajDuelo(modo, cod, ritmo = '10+0') {
  const y = await conApodo('Elige un apodo para que tu rival sepa contra quién juega.'); if (!y || !J) return;
  limpiar(); limpiar = () => {};
  const R = J, turnoN = ++AJ_DU, $d = s => R.querySelector(s);
  let c = '', V = null, T = null, tm = 0, tq = 0, vivo = true, mando = false, cerrado = false, q0 = 0, rev = null, sigVisto = '', pocoAvisado = false, tablasVistas = '', vuelo = false, eraMio = null;
  const activo = () => vivo && turnoN === AJ_DU && R.isConnected;
  // Al volver a la app (otra pestaña, una llamada) se pregunta de una vez, sin esperar la próxima consulta.
  const alVolver = () => { if (!document.hidden && activo() && c && !vuelo && V && V.estado !== 'fin') { clearTimeout(tm); ciclo(); } };
  const parar = () => { vivo = false; clearTimeout(tm); clearInterval(tq); document.removeEventListener('visibilitychange', alVolver); };
  document.addEventListener('visibilitychange', alVolver);
  limpiar = () => { if (c && V && V.estado !== 'fin') ligaApi('aj_rendirse', { c }).catch(() => {}); parar(); };
  const nomR = () => V && V.rival ? V.rival.apodo : 'Tu rival';
  const aviso = (html, tipo) => { const a = $d('#ajAv'); if (!a) return; a.hidden = !html; a.className = 'aj-av ' + (tipo || ''); a.innerHTML = html || ''; };
  const marco = () => {
    R.innerHTML = `<div class="aj lg-du">${cabecera('ajedrez', `<button class="j-ic aj-ay${store.get('ajAyudas', true) ? ' on' : ''}" data-ayudas aria-label="Ayudas">💡</button>`)}
      <div class="aj-j aj-arr du-aj" id="ajJr"><span id="ajAr">${duAvatar('?', 'n')}</span><span class="aj-nom" id="ajNr">…</span><span class="aj-cap" id="ajCa"></span><span class="aj-rel" id="ajRr">–</span><i class="du-ba"><i id="ajBr"></i></i></div>
      <div class="du-tab" id="duT"><div id="ajT"></div></div><div class="lg-du-e" id="duE" hidden></div>
      <div class="aj-j du-aj" id="ajJy"><span id="ajAy">${duAvatar(y.apodo, 'b')}</span><span class="aj-nom">${esc(y.apodo)}</span><span class="aj-cap" id="ajCb"></span><span class="aj-rel" id="ajRy">–</span><i class="du-ba"><i id="ajBy"></i></i></div>
      <div class="c4-msg aj-msg du-msg" id="ajM">Conectando…</div><div class="aj-av" id="ajAv" hidden></div>
      <div class="aj-ls" id="ajL"></div><div class="du-pie"><span class="du-red" id="duNet"></span></div><div class="c4-acc aj-acc" id="ajA"></div></div>`;
    conectarCabecera('ajedrez');
    T = ajTablero($d('#ajT'), { alMover: u => jugar(u), puedeMover: () => miTurno(), ayudas: () => store.get('ajAyudas', true), alAviso: aviso });
    $d('[data-ayudas]').onclick = e => { const on = !store.get('ajAyudas', true); store.set('ajAyudas', on); e.currentTarget.classList.toggle('on', on); if (!on) aviso(''); };
  };
  const miTurno = () => V && V.estado === 'juego' && V.turno === V.soy && !mando;
  const acc = html => { const a = $d('#ajA'); if (a) a.innerHTML = html; };
  const espera = txt => { const e = $d('#duE'), t = $d('#ajT'); if (!e) return; e.hidden = !txt; e.innerHTML = txt || ''; t.hidden = !!txt; R.querySelectorAll('.aj-j,.aj-ls').forEach(x => x.hidden = !!txt); };
  const msg = t => { const m = $d('#ajM'); if (m) m.textContent = t; };
  // Relojes: el servidor manda cuánto le queda a cada uno; aquí solo se descuenta el tiempo del que está pensando.
  const reloj = () => {
    if (!V || !$d('#ajRy')) return; const pasa = V.corre ? Date.now() - q0 : 0, yo = V.soy || 'w', el = yo === 'w' ? 'b' : 'w';
    const q = k => Math.max(0, (k === 'w' ? V.rb : V.rn) - (V.turno === k ? pasa : 0));
    const ry = $d('#ajRy'), rr = $d('#ajRr'), mio = q(yo), base = (parseInt(V.ritmo, 10) || 10) * 60000, juego = V.estado === 'juego';
    ry.textContent = ajMsDe(mio); rr.textContent = ajMsDe(q(el));
    ry.classList.toggle('va', juego && V.turno === yo && V.corre); rr.classList.toggle('va', juego && V.turno === el && V.corre);
    ry.classList.toggle('poco', mio < 20000 && juego);
    $d('#ajJy').classList.toggle('va', juego && V.turno === yo); $d('#ajJr').classList.toggle('va', juego && V.turno === el);
    $d('#ajBy').style.width = Math.min(100, mio / base * 100) + '%'; $d('#ajBr').style.width = Math.min(100, q(el) / base * 100) + '%';
    $d('#ajJy').classList.toggle('poco', mio < 20000 && juego);
    if (V.estado === 'juego' && V.turno === yo && V.corre && mio < 20000 && !pocoAvisado) { pocoAvisado = true; sonar('alerta'); vibrar([30, 60, 30]); }
    if (V.estado === 'juego' && V.primera != null) { const s = Math.max(0, V.primera - Math.floor((Date.now() - q0) / 1000)); msg(miTurno() ? `Tu primera jugada · te quedan ${s} s` : `Esperando la primera jugada de ${nomR()} · ${s} s`); }
    else if (V.estado === 'juego') msg(mando ? 'Enviando…' : miTurno() ? (T.ch().inCheck() ? '¡Jaque! Salva a tu rey' : 'Tu turno') : `Turno de ${nomR()}`);
  };
  const pintarExtras = () => { const ch = T.ch(), yo = V.soy || 'w'; $d('#ajCa').innerHTML = ajFilaJugador(yo === 'w' ? 'b' : 'w', ch); $d('#ajCb').innerHTML = ajFilaJugador(yo, ch);
    const l = $d('#ajL'); l.innerHTML = ajLista(ch); l.scrollLeft = l.scrollWidth; };
  const botonesJuego = () => {
    if (V.tablas && V.tablas !== V.soy) {
      if (tablasVistas !== V.codigo + V.n) { tablasVistas = V.codigo + V.n; sonar('alerta'); vibrar([20, 40, 20]); }
      aviso(`<b>${esc(nomR())} te ofrece tablas</b> (terminar empatados). Si juegas sin aceptar, la oferta se rechaza.`, 'info');
      acc(`<button class="btn pri" data-du="aceptar_tablas">Aceptar tablas</button><button class="btn" data-du="rechazar_tablas">No, seguir</button>`); return;
    }
    acc(`${V.tablas === V.soy ? '<button class="btn" disabled>Tablas ofrecidas</button>' : '<button class="btn" data-du="tablas">Ofrecer tablas</button>'}<button class="btn" data-du="rendirse">Abandonar</button>`);
  };
  const aplicar = v => {
    if (!activo()) return;
    if (v.igual) { V = { ...V, ...v }; delete V.igual; q0 = Date.now(); reloj(); return; }
    const antes = V; V = v; c = v.codigo; q0 = Date.now();
    $d('#ajNr').innerHTML = v.rival ? `${esc(v.rival.apodo)}${v.rival.ciudad ? ` <small>${esc(v.rival.ciudad)}</small>` : ''}` : '…';
    $d('#ajAr').innerHTML = duAvatar(v.rival ? v.rival.apodo : '?', (v.soy || 'w') === 'w' ? 'n' : 'b'); $d('#ajAy').innerHTML = duAvatar(y.apodo, (v.soy || 'w') === 'w' ? 'b' : 'n');
    if (v.estado === 'espera') {
      const enlace = `${location.origin}/juegos/?ajedrez=${v.codigo}`, rt = AJ_RITMOS[v.ritmo] ? AJ_RITMOS[v.ritmo][0] : v.ritmo;
      espera(v.publica ? `<div class="lg-busca"><span class="lg-rad"></span><b>Buscando rival · ${esc(rt)}</b><small>Si nadie aparece en un rato, invita a un amigo con un enlace o juega contra la máquina.</small></div>`
        : rev ? `<div class="lg-busca"><span class="lg-rad"></span><b>Esperando a que ${esc(rev.apodo)} acepte la revancha</b><small>Ahora cambian los colores. Si no la acepta en unos minutos, la sala se cierra sola.</small></div>`
        : `<div class="lg-busca"><span class="lg-rad"></span><b>Esperando a que tu amigo entre · ${esc(rt)}</b>${duCodigo(v.codigo)}<small>Díctale este código para que lo escriba en Ajedrez en vivo, o compártele el enlace. Sirve 10 minutos; si sales de esta pantalla, la sala se cierra.</small></div>`);
      msg('Ajedrez en vivo');
      acc(rev || v.publica ? `<button class="btn" data-du="cancelar">Cancelar</button>${v.publica ? '<button class="btn" data-du="invitar">Invitar a un amigo</button>' : ''}`
        : `<button class="btn pri" data-du="compartir">Compartir enlace</button><button class="btn" data-du="cancelar">Cancelar</button>`);
      $d('#ajA').dataset.url = enlace; return;
    }
    espera('');
    if (!antes || antes.estado === 'espera' || antes.codigo !== v.codigo) {
      T.lado(v.soy || 'w'); pocoAvisado = false; eraMio = null;
      if (v.estado === 'juego') { sonar('inicio'); vibrar([10, 40, 14]); metrica('liga:ajedrez:empieza'); duFlash($d('#duT'), v.soy === 'w' ? '¡Empiezas tú!' : `Empieza ${nomR()}`, v.soy === 'w' ? 'mio' : 'el');
        aviso(v.soy === 'w' ? `Juegas con las <b>blancas</b>: empiezas tú. Tienes 30 segundos para la primera jugada.` : `Juegas con las <b>negras</b>: empieza ${esc(nomR())}.`, 'info'); }
    }
    if (v.estado === 'juego') { const mt = v.turno === v.soy; if (eraMio === false && mt && !mando) { duFlash($d('#duT'), 'Tu turno', 'mio'); vibrar([12, 30, 12]); } eraMio = mt; }
    const mv = T.poner(v.jugadas); if (mv && antes && antes.jugadas && antes.jugadas.length < v.jugadas.length && mv.color !== v.soy) { ajSonido(mv, T.ch()); aviso(''); }
    pintarExtras(); reloj();
    if (v.estado === 'juego') { botonesJuego(); if (miTurno() && T.ch().inCheck() && store.get('ajAyudas', true) && !(v.tablas && v.tablas !== v.soy)) aviso('Tu rey está atacado. Puedes moverlo, poner una pieza en medio o capturar a la pieza que ataca.', 'mal');
      tensoJ.fijar(Math.min(1, v.jugadas.length / 90)); return; }
    if (v.estado === 'fin') terminar();
  };
  const terminar = () => {
    const v = V, primera = !cerrado; cerrado = true; T.soltarSel(); aviso('');
    if (v.motivo === 'nadie') { espera(`<div class="lg-busca"><b>${v.publica ? 'Nadie apareció esta vez' : 'Tu amigo no alcanzó a entrar'}</b><small>Puedes intentarlo de nuevo o jugar contra la máquina.</small></div>`);
      msg('Sala cerrada'); acc(`<button class="btn pri" data-du="buscar">Buscar rival</button><button class="btn" data-du="menu">Volver</button>`); return; }
    const res = v.ganador === 'x' ? 'x' : v.ganador === '=' ? 'e' : v.ganador === v.soy ? 'g' : 'p';
    msg(ajFinTexto(v.motivo, res === 'g', nomR()));
    if (primera && res !== 'x') {
      const st = store.get('ajVivo', { g: 0, p: 0, e: 0, j: 0 }); st.j++; st[res]++; store.set('ajVivo', st);
      const xp = { g: 80, e: 30, p: 10 }[res]; metrica('liga:ajedrez:' + res); sumarXP(xp, 'ajedrez en vivo'); tensoJ.calma();
      if (res === 'g') { setTimeout(() => flotarEn(T.el, elogio(), 'grande'), 300); sonar('gana'); confeti(J, 60); } else if (res === 'p') { setTimeout(() => sacudir(T.el, 6), 300); sonar('pierde'); } else sonar('ok');
      $d('#ajM').insertAdjacentHTML('afterend', `<div class="lg-du-xp">+${xp} XP</div>`);
    }
    botonesFin();
    if (primera) { const sondea = async k => { if (!activo() || k > 40 || V.sig) return; try { const w = await ligaApi('aj_estado', { c }); if (!activo()) return; V = w; if (w.sig) return botonesFin(); } catch {} tm = setTimeout(() => sondea(k + 1), 2500); };
      tm = setTimeout(() => sondea(0), 2500); }
  };
  const botonesFin = () => {
    if (V.sig && V.sig !== sigVisto) { sigVisto = V.sig; sonar('alerta'); vibrar([30, 60, 30]); }
    acc(V.sig ? `<button class="btn pri" data-du="aceptar">${esc(nomR())} pide revancha</button><button class="btn" data-du="menu">Salir</button>`
      : `${V.ganador !== 'x' ? '<button class="btn pri" data-du="revancha">Revancha</button>' : ''}<button class="btn${V.ganador === 'x' ? ' pri' : ''}" data-du="buscar">Otro rival</button><button class="btn" data-du="menu">Salir</button>`);
  };
  // Consulta al servidor: seguido cuando juega el rival, más despacio en tu turno (ahí solo cambian las tablas o el reloj).
  duDespierta = () => { if (activo() && !vuelo && V && V.estado !== 'fin') { clearTimeout(tm); tm = setTimeout(ciclo, 50); } };   // v130
  const ciclo = async () => {
    if (!activo() || !c || (V && V.estado === 'fin') || vuelo) return;
    vuelo = true; clearTimeout(tm);
    try { const w = await ligaApi('aj_estado', { c, n: V ? V.n : 0 }); duRed($d('#duNet')); if (!mando) aplicar(w); }
    catch (e) { if (e.code === 404 || e.code === 403) { vuelo = false; toast(e.message); return jAjedrezMenu(); } }
    vuelo = false;
    if (activo() && V && V.estado !== 'fin') tm = setTimeout(ciclo, duPausa(V, miTurno()));
  };
  const entrar = async (accion, d = {}) => {
    clearTimeout(tm); V = null; cerrado = false; marco(); espera(`<div class="lg-busca"><span class="lg-rad"></span><b>${accion === 'aj_buscar' ? 'Buscando rival…' : 'Conectando…'}</b></div>`); acc('');
    try {
      let k = d.c; if (!k) k = (await ligaApi(accion, d)).codigo;
      c = k; aplicar(await ligaApi('aj_unirse', { c: k })); duRed($d('#duNet'));
      if (accion === 'aj_sala') ajInvitar(c, V && V.ritmo);
      clearInterval(tq); tq = setInterval(() => activo() ? reloj() : clearInterval(tq), 200);
      tm = setTimeout(ciclo, duPausa(V, miTurno()));
    } catch (e) {
      if (!activo()) return;
      espera(`<div class="lg-busca"><b>${esc(e.code === 409 ? 'Esa partida ya empezó o terminó.' : e.code === 404 ? 'No encontramos una partida con ese código.' : e.message)}</b><small>Revisa el código, busca otro rival o juega contra la máquina.</small></div>`);
      acc(`<button class="btn pri" data-du="buscar">Buscar rival</button><button class="btn" data-du="menu">Volver</button>`);
    }
  };
  // Tu jugada se ve de inmediato; si el servidor no la acepta, el tablero vuelve a como estaba.
  const jugar = async u => {
    if (!miTurno()) return;
    mando = true; eraMio = false; clearTimeout(tm); const prev = V, k = V.jugadas.length; aviso('');
    V = { ...V, jugadas: V.jugadas.concat(u), turno: V.soy === 'w' ? 'b' : 'w', tablas: V.tablas && V.tablas !== V.soy ? '' : V.tablas };
    if (prev.corre) { const pasa = Date.now() - q0; if (V.soy === 'w') V.rb = Math.max(0, V.rb - pasa); else V.rn = Math.max(0, V.rn - pasa); }
    V.corre = V.jugadas.length >= 2; q0 = Date.now();
    const mv = T.poner(V.jugadas); ajSonido(mv, T.ch()); pintarExtras(); reloj(); acc('');
    try { const w = await ligaApi('aj_mover', { c, m: u, k }); mando = false; aplicar(w); duRed($d('#duNet')); }
    catch (e) { mando = false; V = prev; eraMio = true; if (activo()) { T.poner(prev.jugadas, { animar: false }); pintarExtras(); toast(e.message); try { aplicar(await ligaApi('aj_estado', { c })); } catch {} } }
    if (activo() && V.estado !== 'fin' && !vuelo) { clearTimeout(tm); tm = setTimeout(ciclo, duPausa(V, miTurno())); }
  };
  R.onclick = async e => {
    const b = e.target.closest('[data-du]'); if (!b || !activo()) return; const k = b.dataset.du;
    if (k === 'compartir') ajInvitar(c, V && V.ritmo);
    else if (k === 'cancelar' || k === 'menu') { if (c && V && V.estado !== 'fin') ligaApi('aj_rendirse', { c }).catch(() => {}); parar(); limpiar = () => {}; jAjedrezMenu(); }
    else if (k === 'rendirse') { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Toca otra vez para abandonar'; b.classList.add('lg-du-ojo'); setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Abandonar'; b.classList.remove('lg-du-ojo'); } }, 3000); return; }
      try { aplicar(await ligaApi('aj_rendirse', { c })); } catch (er) { toast(er.message); } }
    else if (k === 'tablas' || k === 'aceptar_tablas' || k === 'rechazar_tablas') { b.disabled = true;
      try { aplicar(await ligaApi('aj_tablas', { c, op: { tablas: 'ofrecer', aceptar_tablas: 'aceptar', rechazar_tablas: 'rechazar' }[k] })); if (k === 'tablas') toast(`Le ofreciste tablas a ${nomR()}`); if (k === 'rechazar_tablas') aviso(''); }
      catch (er) { b.disabled = false; toast(er.message); } }
    else if (k === 'invitar') { rev = null; if (c && V && V.estado === 'espera') ligaApi('aj_rendirse', { c }).catch(() => {}); entrar('aj_sala', { ritmo }); }
    else if (k === 'buscar') { rev = null; entrar('aj_buscar', { ritmo: V && V.ritmo || ritmo }); }
    else if (k === 'aceptar') { rev = null; entrar('aj_unirse', { c: V.sig }); }
    else if (k === 'revancha') { b.disabled = true; try { const { codigo } = await ligaApi('aj_revancha', { c }); rev = V.rival; entrar('aj_unirse', { c: codigo }); } catch (er) { b.disabled = false; toast(er.message); } }
  };
  marco();
  if (modo === 'unir') entrar('aj_unirse', { c: cod }); else entrar(modo === 'invitar' ? 'aj_sala' : 'aj_buscar', { ritmo });
}
function ajInvitar(c, ritmo) {
  metrica('liga:ajedrez:invitar');
  compartir(`♟️ Te reto a una partida de ajedrez en vivo en Hoy.${ritmo && AJ_RITMOS[ritmo] ? ` ${AJ_RITMOS[ritmo][0]} cada uno.` : ''} Entra y jugamos ya, cada uno desde su teléfono.\n${location.origin}/juegos/?ajedrez=${c}`);
}

/* ---------- Estilos ---------- */
(() => { if (document.getElementById('ajCss')) return; const st = document.createElement('style'); st.id = 'ajCss'; st.textContent = `
.aj{width:100%;display:flex;flex-direction:column;align-items:center;position:relative}
#ajT{width:min(100%,460px);position:relative}#ajT[hidden]{display:none}
.aj-t{width:100%;aspect-ratio:1;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border-radius:10px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 14px 30px -14px rgba(0,0,0,.7)}
.aj-c{position:relative;display:block}.aj-c.cl{background:#f0d9b5}.aj-c.os{background:#b58863}
.aj-c.ult.cl{background:#f7ec74}.aj-c.ult.os{background:#dac34b}
.aj-c.sel.cl{background:#9fd8a6}.aj-c.sel.os{background:#6fb27a}
.aj-c.pis.cl{background:#9cc8ff}.aj-c.pis.os{background:#5f97dc}
.aj-c.jq{background:radial-gradient(circle,#ff3b30 0%,#e8192c 35%,rgba(232,25,44,0) 75%),#b58863}.aj-c.jq.cl{background:radial-gradient(circle,#ff3b30 0%,#e8192c 35%,rgba(232,25,44,0) 75%),#f0d9b5}
.aj-c.dst::after{content:"";position:absolute;left:35%;top:35%;width:30%;height:30%;border-radius:50%;background:rgba(20,85,30,.45);z-index:2}
.aj-c.cap::after{content:"";position:absolute;inset:4%;border-radius:50%;box-shadow:inset 0 0 0 5px rgba(20,85,30,.5);z-index:2}
.aj-c.sobre{box-shadow:inset 0 0 0 4px rgba(255,255,255,.75)}
.aj-p{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;filter:drop-shadow(0 2px 1px rgba(0,0,0,.25))}
.aj-fan{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;filter:drop-shadow(0 8px 6px rgba(0,0,0,.4))}
.aj-r,.aj-f{position:absolute;font:700 10px/1 var(--mono,monospace);font-style:normal;z-index:1;pointer-events:none}.aj-r{left:3px;top:3px}.aj-f{right:3px;bottom:2px}
.aj-c.cl .aj-r,.aj-c.cl .aj-f{color:#b58863}.aj-c.os .aj-r,.aj-c.os .aj-f{color:#f0d9b5}
.aj-j{width:min(100%,460px);display:flex;align-items:center;gap:8px;min-height:34px;margin:6px 0;font-size:14px}.aj-j[hidden]{display:none}
.aj-nom{font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:45%}.aj-nom small{color:var(--muted);font-weight:400;font-size:11px}
.aj-cap{flex:1;display:flex;align-items:center;flex-wrap:wrap;min-width:0}.aj-cap svg{width:18px;height:18px;margin-right:-5px}.aj-cap b{margin-left:9px;font-size:12px;color:var(--muted)}
.aj-rel{font:800 20px/1 var(--mono,monospace);padding:6px 10px;border-radius:9px;background:var(--line);color:var(--muted);min-width:76px;text-align:center}
.aj-rel.va{background:#f2f2ec;color:#111}.aj-rel.poco{background:#ff4757!important;color:#fff!important}
.aj-msg{margin:8px 0 6px;text-align:center}.aj-msg.piensa::after{content:"";display:inline-block;width:1.4em;text-align:left;animation:jPuntos 1s steps(4) infinite}
.aj-av{width:min(100%,460px);font-size:13.5px;line-height:1.4;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--accent) 9%,transparent);border:1px solid var(--line);text-align:left;margin-bottom:6px}.aj-av[hidden]{display:none}
.aj-av.mal{background:color-mix(in srgb,#ff4757 12%,transparent);border-color:color-mix(in srgb,#ff4757 40%,transparent)}
.aj-ls{width:min(100%,460px);display:flex;gap:12px;overflow-x:auto;white-space:nowrap;font:600 13px/1.6 var(--mono,monospace);padding:4px 2px;scrollbar-width:none}.aj-ls::-webkit-scrollbar{display:none}.aj-ls i{font-style:normal;color:var(--muted)}.aj-ls[hidden]{display:none}
.aj-acc{flex-wrap:wrap;justify-content:center}
.du-aj{position:relative;padding:6px 8px;border-radius:14px;border:1px solid transparent;transition:background .3s,border-color .3s,box-shadow .3s;overflow:hidden}
.du-aj.va{background:color-mix(in srgb,#34e0b4 10%,transparent);border-color:color-mix(in srgb,#34e0b4 50%,transparent);box-shadow:0 0 22px -8px rgba(52,224,180,.7)}
.du-aj.aj-arr.va{background:color-mix(in srgb,#ff4757 9%,transparent);border-color:color-mix(in srgb,#ff4757 45%,transparent);box-shadow:0 0 22px -8px rgba(255,71,87,.6)}
.du-aj.poco .aj-rel{animation:duLat .5s ease-in-out infinite alternate}
.du-aj .du-av{width:30px;height:30px;font-size:13px}
.du-aj .aj-rel{font-variant-numeric:tabular-nums;transition:background .3s,color .3s,transform .3s}.du-aj .aj-rel.va{transform:scale(1.06);box-shadow:0 4px 14px -6px rgba(0,0,0,.5)}
.du-ba{position:absolute;left:0;right:0;bottom:0;height:3px;background:transparent}.du-ba i{display:block;height:100%;width:100%;background:color-mix(in srgb,var(--muted) 45%,transparent);transition:width .25s linear}
.du-aj.va .du-ba i{background:#34e0b4}.du-aj.aj-arr.va .du-ba i{background:#ff4757}.du-aj.poco .du-ba i{background:#ffb020}
.lg-du .aj-menu .lg-cod,.aj-menu .lg-cod{margin:2px auto 0}
.j-ic.aj-ay{opacity:.45}.j-ic.aj-ay.on{opacity:1}
.aj-cor{position:absolute;inset:0;z-index:20;display:grid;place-items:center;background:rgba(0,0,0,.55);border-radius:10px}
.aj-cor>div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;display:grid;gap:12px;justify-items:center;backdrop-filter:blur(10px)}
.aj-cor span{display:flex;gap:8px}.aj-cor span button{width:64px;display:grid;justify-items:center;gap:2px;padding:6px;border:1px solid var(--line);border-radius:12px;background:#f0d9b5;color:#111}
.aj-cor span button svg{width:48px;height:48px}.aj-cor small{font-size:11px}
.aj-menu .aj-bloque{width:min(100%,420px);margin-top:16px;display:grid;gap:12px;justify-items:center;padding:14px;border:1px solid var(--line);border-radius:18px}
.aj-bt{font-weight:800}.aj-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.aj-chips button{padding:7px 12px;border-radius:999px;border:1px solid var(--line);font-size:13px;color:var(--muted)}.aj-chips button.on{background:var(--accent);border-color:var(--accent);color:var(--on-accent,#000);font-weight:700}
.aj-sigue{margin-top:12px;display:flex;flex-direction:column;gap:2px}.aj-sigue small{font-size:10px;opacity:.8}
.aj-aprende{margin-top:14px}
.j-ayuda{overflow-y:auto;place-items:safe center;overscroll-behavior:contain}
`; document.head.appendChild(st); })();
