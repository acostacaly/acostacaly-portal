'use strict';
/* =========================================================
   Hoy · Juegos para despejarse (v11) — se carga al abrir la pestaña Juegos
   Bloques · Sudoku del día · 2048 · Conecta 4 contra la máquina · Palabra del día
   ========================================================= */
const PALABRAS = 'ABEJA ABONO ACERO ACTOR AGUJA ALAMO ALDEA ALETA ALTAR ALZAR AMIGO ANCHO ANGEL ANIMO ANTES APODO ARBOL ARENA AREPA ARETE ARROZ ASADO ASTRO ATAJO ATLAS AUDAZ AUTOR AVENA AVISO AYUDA BAHIA BALON BANCO BANDA BARCO BARRO BELLO BICHO BINGO BOLSA BOMBA BORDE BRAZO BREVE BRISA BROMA BRUJA BUENA BUQUE BURRO CABLE CABRA CACAO CAIDA CALDO CALLE CALMA CALOR CAMPO CANAL CANOA CANTO CAPAZ CARNE CARRO CARTA CASCO CAUSA CAZAR CEBRA CERCA CERDO CESTA CHICO CHIVA CICLO CIELO CIFRA CINCO CIRCO CLARO CLASE CLAVE CLIMA COBRE COCHE COFRE COLOR COMER CORAL CORTE COSTA CREMA CRUCE CUERO CUEVA CULPA CURSO DANZA DEBIL DECIR DELTA DESEO DIOSA DISCO DOLOR DONDE DOSIS DRAMA DUCHA DUEÑO DULCE DUQUE ENANO ENERO ENVIO ERROR ETAPA EXITO EXTRA FALDA FALSO FALTA FANGO FAROL FAUNA FELIZ FERIA FIBRA FICHA FIERA FINCA FIRMA FLACO FLORA FONDO FORMA FRESA FRUTA FUEGO GAFAS GALLO GANAR GARZA GASTO GENTE GLOBO GOLPE GORDO GORRA GRADO GRANO GRASA GRAVE GRITO GRUPO GUAPO HABIL HACER HACHA HIELO HIMNO HOGAR HONGO HORNO HOTEL HUEVO HUMOR IGUAL JABON JARRA JAULA JOVEN JUEGO JUGAR JULIO JUNIO JUNTO JUSTO LABIO LAPIZ LARGO LATIR LAVAR LECHE LEJOS LENTO LEONA LETRA LIBRO LIDER LIMON LINEA LISTO LLAMA LLAVE LLENO LOCAL LUCHA LUGAR LUNES MADRE MANGO MARCO MAREO MARZO MAYOR MEDIO MEJOR MENOR MENTA MENTE METAL METRO MIEDO MIRAR MISMO MITAD MOLER MONTE MORAL MORIR MOSCA MOTOR MOVER MUCHO MUJER MUNDO MUSEO MUSGO NACER NADAR NAIPE NARIZ NEGRO NIEVE NOCHE NORTE NOVIA NUEVO NUNCA OLIVA ORDEN OREJA OTOÑO PADRE PAGAR PALMA PANAL PAPEL PARAR PARCE PARED PARTE PASAR PASTA PATIO PAUSA PAVOR PECHO PEDAL PEGAR PEINE PELEA PENAL PERLA PERRO PESCA PIANO PICAR PIEZA PILAR PINTA PINZA PISTA PLACA PLANO PLATA PLATO PLAYA PLAZA PLUMA POBRE PODER POEMA POETA POLLO POLVO PONER PRADO PRESA PRIMA PRISA PULPO PUNTO QUESO RADIO RAMPA RAZON RECTA REGLA REINA RELOJ REMAR RENTA RESTO RIFLE RIVAL ROBAR ROBLE RODAR ROLLO RONDA ROSAL RUANA RUBIO RUEDA RUIDO RUMBO SABIO SABOR SACAR SALIR SALSA SALTO SALUD SANTO SAUCE SECAR SELVA SERIE SEÑAL SEÑOR SIGLO SIGNO SILLA SOBRE SORDO SUAVE SUBIR SUCIO SUDOR SUELO SUEÑO TABLA TALLA TALLO TANGO TARDE TAREA TECHO TECLA TEJER TELAR TEMOR TENAZ TENIS TENOR TERCO TIBIO TIGRE TINTA TINTO TIRAR TOCAR TOMAR TONTO TORRE TORTA TOSCO TOTAL TRAGO TRAJE TRAMA TRAPO TRATO TRAZO TRIBU TRIGO TROPA TRUCO TUMBA TURNO UNIDO UNTAR USADO VAGON VALLE VALOR VAPOR VEJEZ VELOZ VENTA VERDE VIAJE VICIO VIDEO VIEJO VIGOR VIOLA VIRUS VISOR VISTA VIUDO VIVIR VOLAR VOTAR YEGUA YERNO ZANJA ZARPA ZORRO ZURDO'.split(' ');
let J = null, limpiar = () => {};
const compartir = async txt => { metrica('juego_compartir'); if (navigator.share) { try { await navigator.share({ text: txt }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } porWhatsApp(txt); };
function hojaJuego(titulo, fn) {
  abrirHoja(titulo, c => { c.innerHTML = '<div class="juego jg" id="juego"></div>'; J = c.querySelector('#juego'); fn(); },
    () => { limpiar(); limpiar = () => {}; pintarJuegos(); });
}
const semilla = () => +ymd(hoy0()).replace(/-/g, '');
const fmtT = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;
function rachaDe(clave) { const h = store.get(clave, {}); let d = hoy0(), c = 0; if (!h[ymd(d)]) d = addD(d, -1); while (h[ymd(d)] && h[ymd(d)].ok) { c++; d = addD(d, -1); } return c; }

/* ---------- Portada ---------- */
function pintarJuegos() {
  const el = $('#jx'); if (!el) return;
  const f = ymd(hoy0()), n = nJuego(), sd = store.get('sudHist', {})[f], pw = store.get('palHist', {})[f];
  const rec = k => store.get('rec:' + k, 0), bq = store.get('bqJuego', null);
  el.innerHTML = `
    <button class="reto jx-big" data-a="bloques"><div class="tag">Bloques</div><h3>Encaja, completa líneas, despeja el tablero</h3>
      <p>Arrastra las piezas al tablero de 8×8. Cada fila o columna llena desaparece. Piensa dos jugadas adelante.</p>
      <div class="fila"><span class="rach">${rec('bloques') ? 'Récord: ' + nf(rec('bloques'), 0) : 'Sin récord todavía'}</span><span class="btn pri">${bq ? 'Continuar' : 'Jugar'}</span></div></button>
    <div class="jx-dia">
      <button class="jd" data-a="sudoku"><span class="tag">Sudoku del día #${n}</span><b>${sd ? (sd.ok ? `Resuelto en ${fmtT(sd.t)}` : 'En curso') : 'Nivel medio'}</b><small>${rachaDe('sudHist') ? 'Racha: ' + plural(rachaDe('sudHist'), 'día') : 'Uno nuevo cada día'}</small></button>
      <button class="jd" data-a="palabra"><span class="tag">Palabra del día #${n}</span><b>${pw ? (pw.ok ? `En ${plural(pw.t, 'intento')}` : 'Hoy se escapó') : '5 letras, 6 intentos'}</b><small>${rachaDe('palHist') ? 'Racha: ' + plural(rachaDe('palHist'), 'día') : 'La misma para todos'}</small></button>
    </div>
    <div class="p-tit sub"><h2>Sin límite</h2><span class="s">juega cuando quieras</span></div>
    <div class="jgrid">
      <button class="jc" data-a="2048"><span class="ic">2048</span><b>2048</b><small>Desliza y suma fichas</small><span class="r">${rec('2048') ? 'Récord ' + nf(rec('2048'), 0) : 'Sin récord'}</span></button>
      <button class="jc" data-a="c4"><span class="ic c4i"><i></i><i></i><i></i><i></i></span><b>Conecta 4</b><small>Contra la máquina</small><span class="r">${store.get('c4Stats', { g: 0 }).g ? 'Ganadas ' + store.get('c4Stats').g : 'Sin partidas'}</span></button>
      <button class="jc" data-a="sudokul"><span class="ic">9×9</span><b>Sudoku libre</b><small>Fácil, medio o difícil</small><span class="r">${store.get('sudLibres', 0) ? plural(store.get('sudLibres'), 'resuelto') : 'Sin partidas'}</span></button>
    </div>`;
  el.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; metrica('juego:' + a);
    if (a === 'bloques') hojaJuego('Bloques', jBloques);
    else if (a === 'sudoku') hojaJuego(`Sudoku del día #${n}`, () => jSudoku(true));
    else if (a === 'sudokul') hojaJuego('Sudoku', () => jSudokuMenu());
    else if (a === 'palabra') hojaJuego(`Palabra del día #${n}`, () => jPalabra(true));
    else if (a === '2048') hojaJuego('2048', j2048);
    else if (a === 'c4') hojaJuego('Conecta 4', jC4Menu); };
  const jug = Object.keys(store.get('palHist', {})).length + Object.keys(store.get('sudHist', {})).length + (store.get('c4Stats', { j: 0 }).j || 0);
  $('#jStats').textContent = jug ? `${plural(jug, 'partida')} · para despejarse` : 'Para despejarse un rato';
}

/* =========================================================
   BLOQUES (8×8): arrastra piezas, completa filas y columnas
   ========================================================= */
const BQ_FORMAS = [
  [[0,0]], [[0,0],[0,1]], [[0,0],[1,0]], [[0,0],[0,1],[0,2]], [[0,0],[1,0],[2,0]], [[0,0],[0,1],[0,2],[0,3]], [[0,0],[1,0],[2,0],[3,0]],
  [[0,0],[0,1],[0,2],[0,3],[0,4]], [[0,0],[1,0],[2,0],[3,0],[4,0]], [[0,0],[0,1],[1,0],[1,1]], [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]],
  [[0,0],[1,0],[1,1]], [[0,1],[1,0],[1,1]], [[0,0],[0,1],[1,0]], [[0,0],[0,1],[1,1]],
  [[0,0],[1,0],[2,0],[2,1]], [[0,1],[1,1],[2,1],[2,0]], [[0,0],[0,1],[1,0],[2,0]], [[0,0],[0,1],[1,1],[2,1]],
  [[0,0],[0,1],[0,2],[1,1]], [[1,0],[1,1],[1,2],[0,1]], [[0,0],[1,0],[1,1],[2,0]], [[0,1],[1,0],[1,1],[2,1]],
  [[0,0],[0,1],[1,1],[1,2]], [[0,1],[0,2],[1,0],[1,1]], [[0,0],[0,1],[0,2],[1,0],[2,0]], [[0,0],[0,1],[0,2],[1,2],[2,2]],
];
const BQ_COL = 7;
function jBloques() {
  limpiar(); limpiar = () => {};
  const N = 8; let S = store.get('bqJuego', null);
  const nuevaPieza = () => { const pesos = BQ_FORMAS.map((f, i) => i === 10 ? .5 : f.length >= 5 ? .8 : 1); let r = Math.random() * pesos.reduce((a, b) => a + b), i = 0; while ((r -= pesos[i]) > 0) i++; return { f: BQ_FORMAS[i], c: 1 + Math.floor(Math.random() * BQ_COL) }; };
  const nuevo = () => ({ g: Array(N * N).fill(0), p: [nuevaPieza(), nuevaPieza(), nuevaPieza()], pts: 0, combo: 0 });
  if (!S) S = nuevo();
  const cabe = (f, r, c) => f.every(([y, x]) => r + y >= 0 && r + y < N && c + x >= 0 && c + x < N && !S.g[(r + y) * N + c + x]);
  const algunLugar = f => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (cabe(f, r, c)) return true; return false; };
  const guardar = () => store.set('bqJuego', S);
  J.innerHTML = `<div class="bq"><div class="bq-hud"><div><small>Puntos</small><b id="bqP">0</b></div><div class="bq-combo" id="bqC"></div><div><small>Récord</small><b id="bqR">0</b></div></div>
    <div class="bq-tab" id="bqT">${Array(N * N).fill(0).map((_, i) => `<i data-i="${i}"></i>`).join('')}</div>
    <div class="bq-bandeja" id="bqB"></div><button class="link-b bq-nuevo" id="bqNuevo">Empezar de nuevo</button></div>`;
  const tab = $('#bqT'), celdas = [...tab.children], band = $('#bqB');
  const pinta = () => {
    celdas.forEach((el, i) => { el.className = S.g[i] ? 'c' + S.g[i] : ''; });
    $('#bqP').textContent = nf(S.pts, 0); $('#bqR').textContent = nf(Math.max(store.get('rec:bloques', 0), S.pts), 0);
    band.innerHTML = S.p.map((p, k) => { if (!p) return '<div class="bq-pz vacio"></div>';
      const h = Math.max(...p.f.map(a => a[0])) + 1, w = Math.max(...p.f.map(a => a[1])) + 1, ok = algunLugar(p.f);
      return `<div class="bq-pz${ok ? '' : ' no'}" data-k="${k}" style="--w:${w};--h:${h}">${p.f.map(([y, x]) => `<i class="c${p.c}" style="grid-row:${y + 1};grid-column:${x + 1}"></i>`).join('')}</div>`; }).join('');
  };
  const fin = () => {
    const rec = store.get('rec:bloques', 0), nuevoRec = S.pts > rec; if (nuevoRec) store.set('rec:bloques', S.pts); store.set('bqJuego', null);
    const ov = document.createElement('div'); ov.className = 'bq-fin';
    ov.innerHTML = `<div><small>No quedan jugadas</small><div class="score">${nf(S.pts, 0)}</div><div class="k">${nuevoRec ? '<span style="color:var(--accent)">¡Nuevo récord!</span>' : 'Récord: ' + nf(rec, 0)}</div>
      <div class="acc2"><button class="btn pri" id="bqOtra">Otra partida</button><button class="btn" id="bqComp">Compartir</button></div></div>`;
    J.querySelector('.bq').appendChild(ov);
    $('#bqOtra').onclick = () => { S = nuevo(); ov.remove(); guardar(); pinta(); };
    $('#bqComp').onclick = () => compartir(`Hice ${nf(S.pts, 0)} puntos en Bloques 🧱 en Hoy.\n${location.origin}/#juegos`);
  };
  const colocar = (k, r, c) => {
    const p = S.p[k]; p.f.forEach(([y, x]) => { S.g[(r + y) * N + c + x] = p.c; }); S.p[k] = null; S.pts += p.f.length;
    const filas = [], cols = [];
    for (let i = 0; i < N; i++) { if ([...Array(N).keys()].every(j => S.g[i * N + j])) filas.push(i); if ([...Array(N).keys()].every(j => S.g[j * N + i])) cols.push(i); }
    const lineas = filas.length + cols.length, borrar = new Set();
    filas.forEach(i => { for (let j = 0; j < N; j++) borrar.add(i * N + j); }); cols.forEach(i => { for (let j = 0; j < N; j++) borrar.add(j * N + i); });
    if (lineas) {
      S.combo++; const ganan = lineas * 10 * lineas + (S.combo > 1 ? S.combo * 10 : 0); S.pts += ganan;
      const cc = $('#bqC'); cc.textContent = (lineas > 1 ? `¡${lineas} líneas! ` : '') + (S.combo > 1 ? `Combo ×${S.combo} ` : '') + `+${ganan}`; cc.classList.remove('on'); void cc.offsetWidth; cc.classList.add('on');
      borrar.forEach(i => celdas[i].classList.add('sale'));
      if (navigator.vibrate) try { navigator.vibrate(lineas > 1 ? [20, 40, 20] : 15); } catch {}
    } else S.combo = 0;
    setTimeout(() => {
      borrar.forEach(i => { S.g[i] = 0; });
      if (S.p.every(x => !x)) S.p = [nuevaPieza(), nuevaPieza(), nuevaPieza()];
      guardar(); pinta();
      if (!S.p.some(p => p && algunLugar(p.f))) setTimeout(fin, 350);
    }, lineas ? 260 : 0);
  };
  // Arrastre: la pieza flota por encima del dedo para que se vea dónde cae
  let arr = null;
  const prev = (r, c, f, ok) => { celdas.forEach(x => x.classList.remove('pv', 'pvno')); if (r == null) return; f.forEach(([y, x]) => { const rr = r + y, cc = c + x; if (rr >= 0 && rr < N && cc >= 0 && cc < N) celdas[rr * N + cc].classList.add(ok ? 'pv' : 'pvno'); }); };
  const medida = () => { const a = celdas[0].getBoundingClientRect(), b = celdas[1].getBoundingClientRect(); return { o: a, p: b.left - a.left, w: a.width }; };
  const posTab = () => { const m = medida(), g = arr.g.getBoundingClientRect(); return [Math.round((g.top - m.o.top) / m.p), Math.round((g.left - m.o.left) / m.p)]; };
  const mover = e => { if (!arr) return; e.preventDefault();
    arr.g.style.transform = `translate(${e.clientX - arr.dx}px, ${e.clientY - arr.dy}px)`;
    const [r, c] = posTab(e), p = S.p[arr.k]; arr.r = r; arr.c = c; arr.ok = cabe(p.f, r, c); prev(r, c, p.f, arr.ok); };
  const soltar = e => { if (!arr) return; const a = arr; arr = null; prev(null); a.g.remove(); a.src.classList.remove('arr');
    document.removeEventListener('pointermove', mover); document.removeEventListener('pointerup', soltar); document.removeEventListener('pointercancel', soltar);
    if (a.ok) colocar(a.k, a.r, a.c); };
  band.addEventListener('pointerdown', e => {
    const pz = e.target.closest('.bq-pz[data-k]'); if (!pz || arr) return; e.preventDefault();
    const k = +pz.dataset.k, m = medida();
    const g = document.createElement('div'); g.className = 'bq-pz bq-fant'; g.style.cssText = `--w:${pz.style.getPropertyValue('--w')};--h:${pz.style.getPropertyValue('--h')};--s:${m.w}px;gap:${m.p - m.w}px`;
    g.innerHTML = pz.innerHTML; document.body.appendChild(g);
    const w = g.offsetWidth, h = g.offsetHeight;
    arr = { k, g, src: pz, dx: w / 2, dy: h + (e.pointerType === 'mouse' ? -h / 2 : 46), ok: false };
    pz.classList.add('arr'); mover(e);
    document.addEventListener('pointermove', mover, { passive: false }); document.addEventListener('pointerup', soltar); document.addEventListener('pointercancel', soltar);
  });
  $('#bqNuevo').onclick = () => { if (S.pts > store.get('rec:bloques', 0)) store.set('rec:bloques', S.pts); S = nuevo(); guardar(); pinta(); };
  limpiar = () => { if (arr) { arr.g.remove(); arr = null; } };
  pinta();
  if (!S.p.some(p => p && algunLugar(p.f))) fin();
}

/* =========================================================
   SUDOKU: generador con solución única
   ========================================================= */
function sudGenerar(rng, pistas) {
  const g = Array(81).fill(0);
  const ok = (g, i, v) => { const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3;
    for (let k = 0; k < 9; k++) if (g[r * 9 + k] === v || g[k * 9 + c] === v || g[(br + Math.floor(k / 3)) * 9 + bc + k % 3] === v) return false; return true; };
  const llenar = i => { if (i === 81) return true; if (g[i]) return llenar(i + 1);
    for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)) if (ok(g, i, v)) { g[i] = v; if (llenar(i + 1)) return true; } g[i] = 0; return false; };
  llenar(0); const sol = g.slice();
  const contar = (p, lim) => { let n = 0; const rec = () => { let i = p.indexOf(0); if (i < 0) { n++; return; }
      // celda con menos opciones primero
      let mejor = -1, ops = null; for (let j = 0; j < 81; j++) if (!p[j]) { const o = []; for (let v = 1; v <= 9; v++) if (ok(p, j, v)) o.push(v); if (!ops || o.length < ops.length) { ops = o; mejor = j; if (o.length < 2) break; } }
      for (const v of ops) { p[mejor] = v; rec(); if (n >= lim) break; } p[mejor] = 0; };
    rec(); return n; };
  const puz = sol.slice(); let quedan = 81;
  for (const i of shuffle([...Array(81).keys()], rng)) {
    if (quedan <= pistas) break;
    const v = puz[i]; puz[i] = 0;
    if (contar(puz.slice(), 2) !== 1) puz[i] = v; else quedan--;
  }
  return { puz, sol };
}
const SUD_NIV = { facil: ['Fácil', 40], medio: ['Medio', 32], dificil: ['Difícil', 26] };
function jSudokuMenu() {
  J.innerHTML = `<div class="j-intro"><div class="tag">Sudoku libre</div><h3>Elige el nivel</h3><p>Completa el tablero: cada fila, columna y caja de 3×3 lleva los números del 1 al 9 sin repetir.</p>
    <div class="sd-niv">${Object.entries(SUD_NIV).map(([k, v]) => `<button class="btn${k === 'medio' ? ' pri' : ''}" data-n="${k}">${v[0]}</button>`).join('')}</div></div>`;
  J.querySelector('.sd-niv').onclick = e => { const b = e.target.closest('[data-n]'); if (b) jSudoku(false, b.dataset.n); };
}
function jSudoku(diaria, nivel = 'medio') {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), hist = store.get('sudHist', {});
  let S = diaria ? store.get('sudDia', null) : null;
  if (!S || S.f !== f) {
    J.innerHTML = '<p class="faint" style="padding:40px 0">Armando el tablero…</p>';
    const { puz, sol } = sudGenerar(diaria ? mulberry32(semilla() * 7 + 3) : Math.random, SUD_NIV[nivel][1]);
    S = { f, puz, sol, val: puz.slice(), notas: {}, err: 0, t: 0, niv: nivel };
    if (diaria) store.set('sudDia', S);
  }
  let sel = -1, notas = false, iv = null; const fijo = i => S.puz[i] !== 0;
  const guardar = () => { if (diaria) store.set('sudDia', S); };
  const terminado = () => S.val.every((v, i) => v === S.sol[i]);
  const pinta = () => {
    const vs = sel >= 0 ? S.val[sel] : 0, r0 = Math.floor(sel / 9), c0 = sel % 9;
    $('#sdT').innerHTML = S.val.map((v, i) => { const r = Math.floor(i / 9), c = i % 9, rel = sel >= 0 && (r === r0 || c === c0 || (Math.floor(r / 3) === Math.floor(r0 / 3) && Math.floor(c / 3) === Math.floor(c0 / 3)));
      const cls = [fijo(i) ? 'fijo' : '', i === sel ? 'sel' : rel ? 'rel' : '', v && v === vs ? 'igual' : '', v && !fijo(i) && v !== S.sol[i] ? 'mal' : '', c % 3 === 2 && c < 8 ? 'bd' : '', r % 3 === 2 && r < 8 ? 'bb' : ''].join(' ');
      const nt = S.notas[i]; return `<button data-i="${i}" class="${cls}">${v || (nt && nt.length ? `<span class="nt">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<i>${nt.includes(n) ? n : ''}</i>`).join('')}</span>` : '')}</button>`; }).join('');
    const cuenta = n => S.val.filter(v => v === n).length;
    $('#sdN').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}" ${cuenta(n) >= 9 ? 'class="lleno"' : ''}>${n}</button>`).join('');
    $('#sdE').textContent = `Errores: ${S.err}`; $('#sdNt').classList.toggle('on', notas);
  };
  const final = () => {
    clearInterval(iv); S.ok = true; guardar();
    if (diaria) { hist[f] = { ok: true, t: S.t, err: S.err }; store.set('sudHist', hist); } else store.set('sudLibres', store.get('sudLibres', 0) + 1);
    metrica('juego:sudoku_fin');
    J.insertAdjacentHTML('beforeend', `<div class="bq-fin"><div><small>${diaria ? `Sudoku del día #${nJuego()}` : 'Sudoku ' + SUD_NIV[S.niv][0]}</small><div class="score">${fmtT(S.t)}</div><div class="k">${plural(S.err, 'error', 'errores')}${diaria && rachaDe('sudHist') > 1 ? ` · racha de ${rachaDe('sudHist')} días` : ''}</div>
      <div class="acc2">${diaria ? '<button class="btn pri" id="sdComp">Compartir</button><button class="btn" id="sdLibre">Jugar uno libre</button>' : '<button class="btn pri" id="sdOtro">Otro sudoku</button>'}</div></div></div>`);
    if ($('#sdComp')) $('#sdComp').onclick = () => compartir(`Resolví el Sudoku del día #${nJuego()} en ${fmtT(S.t)} con ${plural(S.err, 'error', 'errores')} 🧩\n${location.origin}/#juegos`);
    if ($('#sdLibre')) $('#sdLibre').onclick = jSudokuMenu;
    if ($('#sdOtro')) $('#sdOtro').onclick = jSudokuMenu;
  };
  J.innerHTML = `<div class="sd"><div class="sd-hud"><span>${diaria ? 'Del día · medio' : SUD_NIV[S.niv][0]}</span><span id="sdE"></span><span id="sdR">${fmtT(S.t)}</span></div>
    <div class="sd-t" id="sdT"></div><div class="sd-acc"><button class="btn" id="sdNt">✎ Notas</button><button class="btn" id="sdB">⌫ Borrar</button></div><div class="sd-n" id="sdN"></div></div>`;
  const poner = n => {
    if (sel < 0 || fijo(sel) || S.ok) return;
    if (notas) { const a = S.notas[sel] || []; S.notas[sel] = a.includes(n) ? a.filter(x => x !== n) : [...a, n].sort(); S.val[sel] = 0; }
    else { S.val[sel] = n; delete S.notas[sel]; if (n !== S.sol[sel]) { S.err++; if (navigator.vibrate) try { navigator.vibrate(30); } catch {} } else { const r = Math.floor(sel / 9), c = sel % 9; // limpiar notas afectadas
        for (const k in S.notas) { const kr = Math.floor(k / 9), kc = k % 9; if (kr === r || kc === c || (Math.floor(kr / 3) === Math.floor(r / 3) && Math.floor(kc / 3) === Math.floor(c / 3))) S.notas[k] = S.notas[k].filter(x => x !== n); } } }
    guardar(); pinta(); if (terminado()) final();
  };
  $('#sdT').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; sel = +b.dataset.i; pinta(); };
  $('#sdN').onclick = e => { const b = e.target.closest('[data-n]'); if (b) poner(+b.dataset.n); };
  $('#sdNt').onclick = () => { notas = !notas; pinta(); };
  $('#sdB').onclick = () => { if (sel >= 0 && !fijo(sel) && !S.ok) { S.val[sel] = 0; delete S.notas[sel]; guardar(); pinta(); } };
  const tecla = e => { if (/^[1-9]$/.test(e.key)) poner(+e.key); else if (e.key === 'Backspace' || e.key === 'Delete') $('#sdB').click();
    else if (e.key.startsWith('Arrow') && sel >= 0) { e.preventDefault(); sel = (sel + { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key] + 81) % 81; pinta(); } };
  document.addEventListener('keydown', tecla);
  if (!S.ok) iv = setInterval(() => { if (document.hidden) return; S.t++; $('#sdR').textContent = fmtT(S.t); if (S.t % 5 === 0) guardar(); }, 1000);
  limpiar = () => { clearInterval(iv); guardar(); document.removeEventListener('keydown', tecla); };
  pinta(); if (S.ok || terminado()) { S.ok = false; final(); }
}

/* =========================================================
   2048
   ========================================================= */
function j2048() {
  limpiar(); limpiar = () => {};
  let S = store.get('g2048', null);
  const vacias = g => g.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  const sumar = g => { const v = vacias(g); if (v.length) g[v[Math.floor(Math.random() * v.length)]] = Math.random() < .9 ? 2 : 4; };
  const nuevo = () => { const g = Array(16).fill(0); sumar(g); sumar(g); return { g, pts: 0, gano: false }; };
  if (!S) S = nuevo();
  J.innerHTML = `<div class="g48"><div class="bq-hud"><div><small>Puntos</small><b id="gP">0</b></div><div class="bq-combo" id="gC"></div><div><small>Récord</small><b id="gR">0</b></div></div>
    <div class="g48-t" id="gT"></div><p class="faint g48-ay">Desliza en cualquier dirección. Las fichas iguales se suman.</p><button class="link-b bq-nuevo" id="gN">Empezar de nuevo</button></div>`;
  let nuevas = new Set(), sumadas = new Set();
  const pinta = () => {
    $('#gT').innerHTML = S.g.map((v, i) => `<i class="${v ? 'v' + Math.min(v, 4096) : ''}${nuevas.has(i) ? ' nueva' : ''}${sumadas.has(i) ? ' suma' : ''}">${v || ''}</i>`).join('');
    $('#gP').textContent = nf(S.pts, 0); $('#gR').textContent = nf(Math.max(store.get('rec:2048', 0), S.pts), 0);
  };
  const puedeMover = () => vacias(S.g).length || S.g.some((v, i) => (i % 4 < 3 && v === S.g[i + 1]) || (i < 12 && v === S.g[i + 4]));
  const mover = dir => {
    const L = [0, 1, 2, 3].map(k => [0, 1, 2, 3].map(j => dir === 'izq' ? k * 4 + j : dir === 'der' ? k * 4 + 3 - j : dir === 'arr' ? j * 4 + k : (3 - j) * 4 + k));
    const antes = S.g.join(); sumadas = new Set(); let gan = 0;
    L.forEach(idx => { const vals = idx.map(i => S.g[i]).filter(Boolean), out = [];
      for (let k = 0; k < vals.length; k++) { if (vals[k] === vals[k + 1]) { out.push(vals[k] * 2); gan += vals[k] * 2; sumadas.add(idx[out.length - 1]); k++; } else out.push(vals[k]); }
      idx.forEach((i, k) => { S.g[i] = out[k] || 0; }); });
    if (S.g.join() === antes) return;
    const v0 = new Set(vacias(S.g)); sumar(S.g); nuevas = new Set([...v0].filter(i => S.g[i]));
    S.pts += gan; if (gan) { const c = $('#gC'); c.textContent = '+' + gan; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }
    if (S.pts > store.get('rec:2048', 0)) store.set('rec:2048', S.pts);
    store.set('g2048', S); pinta();
    if (!S.gano && S.g.includes(2048)) { S.gano = true; toast('¡Llegaste a 2048! Puedes seguir'); }
    if (!puedeMover()) { store.set('g2048', null);
      J.querySelector('.g48').insertAdjacentHTML('beforeend', `<div class="bq-fin"><div><small>Sin movimientos</small><div class="score">${nf(S.pts, 0)}</div><div class="k">Ficha mayor: ${Math.max(...S.g)}</div><div class="acc2"><button class="btn pri" id="gOtra">Otra partida</button></div></div></div>`);
      $('#gOtra').onclick = () => { S = nuevo(); J.querySelector('.bq-fin').remove(); pinta(); }; }
  };
  let x0 = null, y0 = null; const t = $('#gT');
  t.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; t.setPointerCapture(e.pointerId); });
  t.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; mover(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'der' : 'izq') : (dy > 0 ? 'aba' : 'arr')); });
  const tecla = e => { const d = { ArrowLeft: 'izq', ArrowRight: 'der', ArrowUp: 'arr', ArrowDown: 'aba' }[e.key]; if (d) { e.preventDefault(); mover(d); } };
  document.addEventListener('keydown', tecla); limpiar = () => document.removeEventListener('keydown', tecla);
  $('#gN').onclick = () => { S = nuevo(); store.set('g2048', S); nuevas = new Set(); pinta(); };
  pinta();
}

/* =========================================================
   CONECTA 4 contra la máquina (minimax con poda alfa-beta)
   ========================================================= */
const C4_NIV = { facil: ['Fácil', 2], normal: ['Normal', 4], dificil: ['Difícil', 6] };
function jC4Menu() {
  const st = store.get('c4Stats', { g: 0, p: 0, e: 0, j: 0 });
  J.innerHTML = `<div class="j-intro"><div class="tag">Conecta 4</div><h3>Alinea cuatro antes que la máquina</h3><p>Suelta fichas por columnas. Gana quien junte cuatro seguidas en horizontal, vertical o diagonal.</p>
    <div class="sd-niv">${Object.entries(C4_NIV).map(([k, v]) => `<button class="btn${k === 'normal' ? ' pri' : ''}" data-n="${k}">${v[0]}</button>`).join('')}</div>
    <div class="rec">${st.j ? `Ganadas ${st.g} · perdidas ${st.p} · empates ${st.e}` : 'Tú juegas con las fichas verdes y empiezas'}</div></div>`;
  J.querySelector('.sd-niv').onclick = e => { const b = e.target.closest('[data-n]'); if (b) jC4(b.dataset.n); };
}
function jC4(niv) {
  limpiar(); limpiar = () => {};
  const C = 7, F = 6, prof = C4_NIV[niv][1]; let g = Array(C * F).fill(0), turno = 1, fin = false, ult = -1;
  const fila = (g, c) => { for (let r = F - 1; r >= 0; r--) if (!g[r * C + c]) return r; return -1; };
  const gana = (g, p) => { const L = [];
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const cs = [0, 1, 2, 3].map(k => [r + dr * k, c + dc * k]); if (cs.every(([y, x]) => y >= 0 && y < F && x >= 0 && x < C && g[y * C + x] === p)) L.push(...cs.map(([y, x]) => y * C + x)); }
    return L.length ? L : null; };
  const evalV = (w, p) => { const m = w.filter(v => v === p).length, o = w.filter(v => v === 3 - p).length, e = w.filter(v => !v).length;
    return m === 4 ? 1000 : m === 3 && e === 1 ? 6 : m === 2 && e === 2 ? 2 : o === 3 && e === 1 ? -5 : 0; };
  const puntaje = (g, p) => { let s = 0; for (let r = 0; r < F; r++) if (g[r * C + 3] === p) s += 3;
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const w = []; for (let k = 0; k < 4; k++) { const y = r + dr * k, x = c + dc * k; if (y < 0 || y >= F || x < 0 || x >= C) break; w.push(g[y * C + x]); } if (w.length === 4) s += evalV(w, p); }
    return s; };
  const ORD = [3, 2, 4, 1, 5, 0, 6];
  const minimax = (g, d, a, b, max) => {
    if (gana(g, 2)) return [null, 1e6 + d]; if (gana(g, 1)) return [null, -1e6 - d];
    const vals = ORD.filter(c => fila(g, c) >= 0); if (!vals.length) return [null, 0]; if (!d) return [null, puntaje(g, 2) - puntaje(g, 1)];
    let mejor = vals[0], v = max ? -Infinity : Infinity;
    for (const c of vals) { const r = fila(g, c); g[r * C + c] = max ? 2 : 1; const s = minimax(g, d - 1, a, b, !max)[1]; g[r * C + c] = 0;
      if (max ? s > v : s < v) { v = s; mejor = c; } if (max) a = Math.max(a, v); else b = Math.min(b, v); if (a >= b) break; }
    return [mejor, v]; };
  J.innerHTML = `<div class="c4"><div class="sd-hud"><span>${C4_NIV[niv][0]}</span><span id="c4M">Tu turno</span><span></span></div>
    <div class="c4-t" id="c4T">${Array(C * F).fill(0).map((_, i) => `<i data-c="${i % C}"></i>`).join('')}</div><div class="c4-acc" id="c4A"></div></div>`;
  const celdas = [...$('#c4T').children];
  const pinta = (linea) => celdas.forEach((el, i) => { el.className = (g[i] ? 'p' + g[i] : '') + (i === ult ? ' cae' : '') + (linea && linea.includes(i) ? ' gan' : ''); });
  const terminar = (res, linea) => { fin = true; pinta(linea); const st = store.get('c4Stats', { g: 0, p: 0, e: 0, j: 0 }); st.j++; st[res]++; store.set('c4Stats', st);
    $('#c4M').textContent = res === 'g' ? '¡Ganaste!' : res === 'p' ? 'Ganó la máquina' : 'Empate';
    $('#c4A').innerHTML = `<button class="btn pri" id="c4O">Otra partida</button><button class="btn" id="c4N">Cambiar nivel</button>`;
    $('#c4O').onclick = () => jC4(niv); $('#c4N').onclick = jC4Menu; metrica('juego:c4_' + res); };
  const jugar = (c, p) => { const r = fila(g, c); if (r < 0) return false; g[r * C + c] = p; ult = r * C + c; pinta(); return true; };
  $('#c4T').onclick = e => {
    const b = e.target.closest('[data-c]'); if (!b || fin || turno !== 1) return;
    if (!jugar(+b.dataset.c, 1)) return;
    let L = gana(g, 1); if (L) return terminar('g', L); if (!g.includes(0)) return terminar('e');
    turno = 2; $('#c4M').textContent = 'Piensa la máquina…';
    setTimeout(() => { const [c] = minimax(g.slice(), prof, -Infinity, Infinity, true); jugar(c, 2); turno = 1; $('#c4M').textContent = 'Tu turno';
      L = gana(g, 2); if (L) return terminar('p', L); if (!g.includes(0)) terminar('e'); }, 380);
  };
  pinta();
}

/* =========================================================
   PALABRA DEL DÍA (clásica)
   ========================================================= */
function jPalabra(diaria) {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), n = nJuego(), hist = store.get('palHist', {});
  const sol = diaria ? PALABRAS[Math.floor(mulberry32(semilla() * 13 + 1)() * PALABRAS.length)] : PALABRAS[Math.floor(Math.random() * PALABRAS.length)];
  const prog = store.get('palProg', null);
  let filas = diaria && hist[f] ? hist[f].f.slice() : diaria && prog && prog.fecha === f && prog.p === sol ? prog.f.slice() : [], act = '', fin = diaria && !!hist[f];
  const eval_ = g => { const r = Array(5).fill('n'), q = sol.split(''); for (let k = 0; k < 5; k++) if (g[k] === q[k]) { r[k] = 'v'; q[k] = null; }
    for (let k = 0; k < 5; k++) if (r[k] !== 'v') { const j = q.indexOf(g[k]); if (j >= 0) { r[k] = 'a'; q[j] = null; } } return r; };
  const TEC = ['QWERTYUIOP', 'ASDFGHJKLÑ', '⏎ZXCVBNM⌫'];
  const pinta = () => {
    const est = {}; filas.forEach(g => eval_(g).forEach((r, k) => { const l = g[k], o = { v: 3, a: 2, n: 1 }; if (!est[l] || o[r] > o[est[l]]) est[l] = r; }));
    const rows = [...Array(6).keys()].map(k => { const g = filas[k], e = g ? eval_(g) : null, t = g || (k === filas.length && !fin ? act.padEnd(5) : '     ');
      return `<div class="pl-f">${[...Array(5).keys()].map(j => `<span class="pl-c ${e ? 'e-' + e[j] : t[j].trim() ? 'llena' : ''}">${t[j].trim()}</span>`).join('')}</div>`; }).join('');
    const gano = filas.length && filas[filas.length - 1] === sol;
    J.innerHTML = `<div class="pl"><div class="pl-g">${rows}</div>
      ${fin ? `<div class="pl-fin"><b>${gano ? '¡Bien!' : `Era <span class="mono">${sol}</span>`}</b><span>${gano ? `La encontraste en ${plural(filas.length, 'intento')}.` : 'Se acabaron los intentos.'}</span>
        <div class="acc2">${diaria ? '<button class="btn pri" id="plComp">Compartir resultado</button>' : ''}<button class="btn" id="plOtra">${diaria ? 'Practicar con otra' : 'Otra palabra'}</button></div></div>`
      : `<div class="pl-t">${TEC.map(r => `<div>${[...r].map(l => `<button data-l="${l}" class="${l === '⏎' || l === '⌫' ? 'esp' : ''} ${est[l] ? 'e-' + est[l] : ''}">${l === '⏎' ? 'Enviar' : l}</button>`).join('')}</div>`).join('')}</div>`}</div>`;
    if (fin) {
      if ($('#plComp')) $('#plComp').onclick = () => compartir(`Palabra del día #${n} en Hoy.: ${gano ? filas.length : 'X'}/6\n${filas.map(g => eval_(g).map(r => r === 'v' ? '🟩' : r === 'a' ? '🟨' : '⬛').join('')).join('\n')}\n${location.origin}/#juegos`);
      $('#plOtra').onclick = () => jPalabra(false);
    }
  };
  const tecla = l => {
    if (fin) return;
    if (l === '⌫') act = act.slice(0, -1);
    else if (l === '⏎') {
      if (act.length < 5) { toast('Faltan letras'); return; }
      filas.push(act); act = '';
      const gano = filas[filas.length - 1] === sol;
      if (gano || filas.length === 6) {
        fin = true; metrica('juego:palabra' + (diaria ? '_dia' : ''));
        if (diaria) { hist[f] = { ok: gano, t: filas.length, f: filas, p: sol }; store.set('palHist', hist); store.set('palProg', null); }
      }
      if (diaria && !fin) store.set('palProg', { fecha: f, p: sol, f: filas });
    } else if (act.length < 5) act += l;
    pinta();
  };
  J.onclick = e => { const b = e.target.closest('.pl-t button'); if (b) tecla(b.dataset.l); };
  const fisica = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toUpperCase();
    if (k === 'ENTER') { e.preventDefault(); tecla('⏎'); } else if (k === 'BACKSPACE') { e.preventDefault(); tecla('⌫'); } else if (/^[A-ZÑ]$/.test(k)) tecla(k); };
  document.addEventListener('keydown', fisica);
  limpiar = () => document.removeEventListener('keydown', fisica);
  pinta();
}
