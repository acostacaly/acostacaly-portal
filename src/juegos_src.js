'use strict';
/* =========================================================
   Hoy · Juegos (v16) — se carga al abrir la pestaña Juegos
   Bloques · Sudoku · 2048 · Conecta 4 · Palabra del día
   Capa común: cómo se juega, medallas, celebración, sonido, retos diarios y nivel de jugador.
   ========================================================= */
const PALABRAS = 'ABEJA ABONO ACERO ACTOR AGUJA ALAMO ALDEA ALETA ALTAR ALZAR AMIGO ANCHO ANGEL ANIMO ANTES APODO ARBOL ARENA AREPA ARETE ARROZ ASADO ASTRO ATAJO ATLAS AUDAZ AUTOR AVENA AVISO AYUDA BAHIA BALON BANCO BANDA BARCO BARRO BELLO BICHO BINGO BOLSA BOMBA BORDE BRAZO BREVE BRISA BROMA BRUJA BUENA BUQUE BURRO CABLE CABRA CACAO CAIDA CALDO CALLE CALMA CALOR CAMPO CANAL CANOA CANTO CAPAZ CARNE CARRO CARTA CASCO CAUSA CAZAR CEBRA CERCA CERDO CESTA CHICO CHIVA CICLO CIELO CIFRA CINCO CIRCO CLARO CLASE CLAVE CLIMA COBRE COCHE COFRE COLOR COMER CORAL CORTE COSTA CREMA CRUCE CUERO CUEVA CULPA CURSO DANZA DEBIL DECIR DELTA DESEO DIOSA DISCO DOLOR DONDE DOSIS DRAMA DUCHA DUEÑO DULCE DUQUE ENANO ENERO ENVIO ERROR ETAPA EXITO EXTRA FALDA FALSO FALTA FANGO FAROL FAUNA FELIZ FERIA FIBRA FICHA FIERA FINCA FIRMA FLACO FLORA FONDO FORMA FRESA FRUTA FUEGO GAFAS GALLO GANAR GARZA GASTO GENTE GLOBO GOLPE GORDO GORRA GRADO GRANO GRASA GRAVE GRITO GRUPO GUAPO HABIL HACER HACHA HIELO HIMNO HOGAR HONGO HORNO HOTEL HUEVO HUMOR IGUAL JABON JARRA JAULA JOVEN JUEGO JUGAR JULIO JUNIO JUNTO JUSTO LABIO LAPIZ LARGO LATIR LAVAR LECHE LEJOS LENTO LEONA LETRA LIBRO LIDER LIMON LINEA LISTO LLAMA LLAVE LLENO LOCAL LUCHA LUGAR LUNES MADRE MANGO MARCO MAREO MARZO MAYOR MEDIO MEJOR MENOR MENTA MENTE METAL METRO MIEDO MIRAR MISMO MITAD MOLER MONTE MORAL MORIR MOSCA MOTOR MOVER MUCHO MUJER MUNDO MUSEO MUSGO NACER NADAR NAIPE NARIZ NEGRO NIEVE NOCHE NORTE NOVIA NUEVO NUNCA OLIVA ORDEN OREJA OTOÑO PADRE PAGAR PALMA PANAL PAPEL PARAR PARCE PARED PARTE PASAR PASTA PATIO PAUSA PAVOR PECHO PEDAL PEGAR PEINE PELEA PENAL PERLA PERRO PESCA PIANO PICAR PIEZA PILAR PINTA PINZA PISTA PLACA PLANO PLATA PLATO PLAYA PLAZA PLUMA POBRE PODER POEMA POETA POLLO POLVO PONER PRADO PRESA PRIMA PRISA PULPO PUNTO QUESO RADIO RAMPA RAZON RECTA REGLA REINA RELOJ REMAR RENTA RESTO RIFLE RIVAL ROBAR ROBLE RODAR ROLLO RONDA ROSAL RUANA RUBIO RUEDA RUIDO RUMBO SABIO SABOR SACAR SALIR SALSA SALTO SALUD SANTO SAUCE SECAR SELVA SERIE SEÑAL SEÑOR SIGLO SIGNO SILLA SOBRE SORDO SUAVE SUBIR SUCIO SUDOR SUELO SUEÑO TABLA TALLA TALLO TANGO TARDE TAREA TECHO TECLA TEJER TELAR TEMOR TENAZ TENIS TENOR TERCO TIBIO TIGRE TINTA TINTO TIRAR TOCAR TOMAR TONTO TORRE TORTA TOSCO TOTAL TRAGO TRAJE TRAMA TRAPO TRATO TRAZO TRIBU TRIGO TROPA TRUCO TUMBA TURNO UNIDO UNTAR USADO VAGON VALLE VALOR VAPOR VEJEZ VELOZ VENTA VERDE VIAJE VICIO VIDEO VIEJO VIGOR VIOLA VIRUS VISOR VISTA VIUDO VIVIR VOLAR VOTAR YEGUA YERNO ZANJA ZARPA ZORRO ZURDO'.split(' ');
let J = null, limpiar = () => {};
const compartir = txt => { const l = txt.split('\n'), url = l[l.length - 1].startsWith('http') ? l.pop() : ''; compartirTodo({ titulo: 'Hoy. · Juegos', texto: l.join('\n'), url, origen: 'juego' }); };
const semilla = () => +ymd(hoy0()).replace(/-/g, '');
const fmtT = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;
function rachaDe(clave) { const h = store.get(clave, {}); let d = hoy0(), c = 0; if (!h[ymd(d)]) d = addD(d, -1); while (h[ymd(d)] && h[ymd(d)].ok) { c++; d = addD(d, -1); } return c; }

/* ---------- Sonido y vibración (cortos, se pueden apagar) ---------- */
let _ac = null;
const conSonido = () => store.get('jSonido', true);
function sonar(t) {
  if (navigator.vibrate && ['mal', 'combo', 'gana'].includes(t)) try { navigator.vibrate(t === 'mal' ? 40 : t === 'combo' ? [15, 30, 15] : [20, 40, 20, 40, 60]); } catch {}
  if (!conSonido()) return;
  try {
    _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
    const notas = { pon: [[392, .05]], ok: [[523, .07], [659, .09]], combo: [[523, .07], [659, .07], [784, .12]], mal: [[196, .14]], gana: [[523, .1], [659, .1], [784, .1], [1047, .28]], tic: [[880, .025]] }[t] || [[440, .05]];
    let at = _ac.currentTime;
    notas.forEach(([f, d]) => { const o = _ac.createOscillator(), g = _ac.createGain(); o.type = t === 'mal' ? 'square' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(t === 'mal' ? .03 : .07, at); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g).connect(_ac.destination); o.start(at); o.stop(at + d + .02); at += d * .85; });
  } catch {}
}
function confeti(cont, n = 46) {
  const c = document.createElement('div'); c.className = 'confeti'; const col = ['#34e0b4', '#4cc3ff', '#ff4757', '#ffb020', '#a07cff', '#ff7ac6'];
  c.innerHTML = Array.from({ length: n }, () => `<i style="left:${Math.random() * 100}%;background:${col[Math.floor(Math.random() * col.length)]};animation-delay:${Math.random() * .5}s;animation-duration:${1.6 + Math.random() * 1.2}s;transform:rotate(${Math.random() * 360}deg)"></i>`).join('');
  (cont || document.body).appendChild(c); setTimeout(() => c.remove(), 3200);
}

/* ---------- Nivel de jugador (XP) ---------- */
const XP_NIVEL = n => 60 * n * (n + 1);   // XP acumulado para pasar del nivel n
function nivelDe(xp) { let n = 1; while (xp >= XP_NIVEL(n)) n++; return { n, desde: XP_NIVEL(n - 1) || 0, hasta: XP_NIVEL(n), xp }; }
function sumarXP(v, motivo) {
  const antes = nivelDe(store.get('jXP', 0)).n, xp = store.get('jXP', 0) + v; store.set('jXP', xp);
  const ahora = nivelDe(xp).n; if (ahora > antes) { toast(`¡Subiste a nivel ${ahora}!`); sonar('gana'); confeti(); metrica('juego_nivel:' + ahora); }
  return v;
}

/* ---------- Retos de hoy: tres metas distintas cada día ---------- */
const RETOS = [
  { id: 'b300', j: 'bloques', t: 'Haz 300 puntos en una partida de Bloques', ok: (e, d) => e === 'bloques_pts' && d.pts >= 300 },
  { id: 'b2l', j: 'bloques', t: 'Borra 2 líneas de un solo movimiento en Bloques', ok: (e, d) => e === 'bloques_lineas' && d.n >= 2 },
  { id: 'g128', j: '2048', t: 'Consigue la ficha 128 en 2048', ok: (e, d) => e === '2048_ficha' && d.v >= 128 },
  { id: 'g256', j: '2048', t: 'Consigue la ficha 256 en 2048', ok: (e, d) => e === '2048_ficha' && d.v >= 256 },
  { id: 'sdia', j: 'sudoku', t: 'Resuelve el Sudoku del día', ok: (e) => e === 'sudoku_dia' },
  { id: 'sfac', j: 'sudokul', t: 'Resuelve un Sudoku libre sin errores', ok: (e, d) => e === 'sudoku_libre' && d.err === 0 },
  { id: 'c4g', j: 'c4', t: 'Gánale a la máquina en Conecta 4', ok: (e, d) => e === 'c4' && d.res === 'g' },
  { id: 'c4n', j: 'c4', t: 'Gánale a la máquina en Conecta 4 en Normal o Difícil', ok: (e, d) => e === 'c4' && d.res === 'g' && d.niv !== 'facil' },
  { id: 'pdia', j: 'palabra', t: 'Adivina la Palabra del día', ok: (e, d) => e === 'palabra_dia' && d.ok },
  { id: 'p4', j: 'palabra', t: 'Adivina la Palabra del día en 4 intentos o menos', ok: (e, d) => e === 'palabra_dia' && d.ok && d.t <= 4 },
];
function retosHoy() {
  const f = ymd(hoy0()); let R = store.get('retos', null);
  if (!R || R.f !== f) {
    const rng = mulberry32(semilla() * 3 + 11), juegos = new Set(), ids = [];
    for (const r of shuffle(RETOS.slice(), rng)) { const jj = r.j.replace(/l$/, ''); if (ids.length < 3 && !juegos.has(jj)) { juegos.add(jj); ids.push(r.id); } }
    R = { f, ids, hechos: [] }; store.set('retos', R);
  }
  return R;
}
function evento(tipo, d = {}) {
  const R = retosHoy();
  R.ids.forEach(id => {
    if (R.hechos.includes(id)) return; const r = RETOS.find(x => x.id === id);
    if (r && r.ok(tipo, d)) {
      R.hechos.push(id); store.set('retos', R); sumarXP(50); sonar('combo'); toast('¡Reto cumplido! +50 XP'); metrica('reto:' + id);
      if (R.hechos.length === 3) {
        const ayer = ymd(addD(hoy0(), -1)), rr = store.get('retosRacha', { u: '', n: 0 });
        rr.n = rr.u === ayer ? rr.n + 1 : 1; rr.u = R.f; store.set('retosRacha', rr); store.set('trofeos', store.get('trofeos', 0) + 1);
        setTimeout(() => { sumarXP(100); toast(`¡Día completo! Trofeo ganado · racha de ${plural(rr.n, 'día')}`); sonar('gana'); confeti(); }, 900);
      }
    }
  });
}

/* ---------- Capa común: hoja del juego, cómo se juega y final con medalla ---------- */
const AYUDA = {
  bloques: ['Bloques', [['Arrastra', 'Toma una de las tres piezas de abajo y suéltala en el tablero.'], ['Completa líneas', 'Cada fila o columna llena desaparece y suma puntos.'], ['Haz combos', 'Borrar varias líneas a la vez, o seguidas, multiplica los puntos.'], ['No te encierres', 'La partida termina cuando ninguna pieza cabe. Deja espacio para las grandes.']], 'Medallas: bronce 500 · plata 1.500 · oro 3.000 puntos'],
  2048: ['2048', [['Desliza', 'Mueve todas las fichas hacia arriba, abajo, izquierda o derecha.'], ['Suma', 'Dos fichas iguales que chocan se unen: 2+2=4, 4+4=8…'], ['Llega a 2048', 'Tras cada jugada aparece una ficha nueva. Que no se te llene el tablero.'], ['Truco', 'Deja la ficha más grande en una esquina y construye alrededor.']], 'Medallas por ficha: bronce 256 · plata 512 · oro 1.024 · diamante 2.048'],
  sudoku: ['Sudoku', [['La regla', 'Cada fila, columna y caja de 3×3 lleva los números del 1 al 9 sin repetir.'], ['Cómo jugar', 'Toca una casilla vacía y luego el número.'], ['Notas', 'Con ✎ anotas posibles números en pequeño.'], ['Tienes 3 vidas', 'Cada número equivocado cuesta una vida. También tienes 3 pistas.']], 'Medallas: oro sin errores ni pistas · plata con 1 error o pista · bronce al terminar'],
  c4: ['Conecta 4', [['Tu turno', 'Toca una columna para soltar tu ficha verde. Cae hasta el fondo.'], ['Gana', 'Junta cuatro seguidas: horizontal, vertical o en diagonal.'], ['Defiende', 'Mira las jugadas de la máquina (rojas) y bloquea sus líneas de tres.']], 'Medallas: ganar en Fácil bronce · Normal plata · Difícil oro'],
  palabra: ['Palabra', [['Adivina', 'Escribe una palabra de 5 letras y toca Enviar. Tienes 6 intentos.'], ['Pistas de color', 'Verde: letra en su lugar. Amarillo: está en la palabra, en otro lugar. Gris: no está.'], ['Todos igual', 'La Palabra del día es la misma para todos. Compara tu resultado.']], 'Medallas: 1-2 intentos oro · 3-4 plata · 5-6 bronce'],
};
function ayuda(id, alCerrar) {
  const [t, pasos, med] = AYUDA[id]; const ov = document.createElement('div'); ov.className = 'j-ayuda';
  ov.innerHTML = `<div class="j-ay-c"><div class="tag">Cómo se juega</div><h3>${t}</h3>${pasos.map(([a, b], i) => `<div class="j-ay-p"><span>${i + 1}</span><div><b>${a}</b><p>${b}</p></div></div>`).join('')}
    <div class="j-ay-m">${med}</div><button class="btn pri j-ay-ok">¡A jugar!</button></div>`;
  J.appendChild(ov); store.set('ayudaVista:' + id, 1);
  ov.querySelector('.j-ay-ok').onclick = () => { ov.remove(); sonar('tic'); alCerrar && alCerrar(); };
}
function cabecera(id, extra = '') {
  return `<div class="j-cab"><button class="j-ic" data-ay="${id}" aria-label="Cómo se juega">?</button>${extra}<button class="j-ic" data-son aria-label="Sonido">${conSonido() ? '🔊' : '🔈'}</button></div>`;
}
function conectarCabecera(id) {
  J.querySelectorAll('[data-ay]').forEach(b => b.onclick = () => ayuda(id));
  J.querySelectorAll('[data-son]').forEach(b => b.onclick = () => { store.set('jSonido', !conSonido()); b.textContent = conSonido() ? '🔊' : '🔈'; sonar('tic'); });
}
const MEDALLA = { bronce: ['Bronce', '#d08a4c'], plata: ['Plata', '#c9d3e0'], oro: ['Oro', '#ffc94d'], diamante: ['Diamante', '#7fe8ff'] };
function finJuego({ id, titulo, valor, detalle, medalla, record, xp, acciones }) {
  const ov = document.createElement('div'); ov.className = 'j-fin';
  const m = medalla && MEDALLA[medalla];
  ov.innerHTML = `<div class="j-fin-c">${m ? `<div class="medalla" style="--m:${m[1]}"><span>★</span></div><div class="med-n" style="color:${m[1]}">Medalla de ${m[0]}</div>` : ''}
    <small>${titulo}</small><div class="score">${valor}</div>${detalle ? `<div class="k">${detalle}</div>` : ''}
    ${record ? '<div class="nuevo-rec">¡Nuevo récord!</div>' : ''}${xp ? `<div class="xp-g">+${xp} XP</div>` : ''}
    <div class="acc2">${acciones.map((a, i) => `<button class="btn${i === 0 ? ' pri' : ''}" data-ac="${i}">${a[0]}</button>`).join('')}</div></div>`;
  J.appendChild(ov);
  ov.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => acciones[+b.dataset.ac][1](ov));
  if (m || record) { sonar('gana'); confeti(J); } else sonar('ok');
  if (store.get('mejorMedalla:' + id) !== 'oro' && m) { const orden = ['bronce', 'plata', 'oro', 'diamante'], prev = store.get('mejorMedalla:' + id, ''); if (orden.indexOf(medalla) > orden.indexOf(prev)) store.set('mejorMedalla:' + id, medalla); }
}
function hojaJuego(titulo, id, fn) {
  abrirHoja(titulo, c => { c.innerHTML = '<div class="juego jg" id="juego"></div>'; J = c.querySelector('#juego'); fn(); if (!store.get('ayudaVista:' + id)) ayuda(id); },
    () => { limpiar(); limpiar = () => {}; pintarJuegos(); });
}

/* ---------- Portada ---------- */
function pintarJuegos() {
  const el = $('#jx'); if (!el) return;
  const f = ymd(hoy0()), n = nJuego(), sd = store.get('sudHist', {})[f], pw = store.get('palHist', {})[f];
  const rec = k => store.get('rec:' + k, 0), bq = store.get('bqJuego', null), R = retosHoy(), lv = nivelDe(store.get('jXP', 0)), rr = store.get('retosRacha', { u: '', n: 0 });
  const rachaVig = rr.u === f || rr.u === ymd(addD(hoy0(), -1)) ? rr.n : 0;
  const med = id => { const m = store.get('mejorMedalla:' + id, ''); return m ? `<span class="mini-med" style="--m:${MEDALLA[m][1]}" title="Mejor medalla: ${MEDALLA[m][0]}">★</span>` : ''; };
  el.innerHTML = `
    <div class="j-perfil"><div class="j-niv"><span>Nivel</span><b>${lv.n}</b></div>
      <div class="j-xp"><div class="j-xp-t"><span>${nf(lv.xp - lv.desde, 0)} / ${nf(lv.hasta - lv.desde, 0)} XP</span><span>🏆 ${store.get('trofeos', 0)} · 🔥 ${rachaVig}</span></div><div class="j-xp-b"><i style="width:${Math.min(100, (lv.xp - lv.desde) / (lv.hasta - lv.desde) * 100)}%"></i></div></div>
      <button class="j-ic" data-son aria-label="Sonido">${conSonido() ? '🔊' : '🔈'}</button></div>
    <div class="cardx j-retos"><div class="lbl"><span>Retos de hoy</span><span class="faint">${R.hechos.length} de 3 · +50 XP c/u</span></div>
      ${R.ids.map(id => { const r = RETOS.find(x => x.id === id), ok = R.hechos.includes(id); return `<button class="j-reto${ok ? ' ok' : ''}" data-a="${r.j}"><span class="chk">${ok ? '✓' : ''}</span><span>${r.t}</span>${ok ? '' : '<i>›</i>'}</button>`; }).join('')}
      <div class="j-retos-pie">${R.hechos.length === 3 ? '¡Día completo! Ganaste el trofeo de hoy.' : 'Completa los tres y gana el trofeo del día (+100 XP).'}</div></div>
    <button class="reto jx-big" data-a="bloques"><div class="tag">Bloques ${med('bloques')}</div><h3>Encaja, completa líneas y encadena combos</h3>
      <p>Arrastra las piezas al tablero. Cada fila o columna llena desaparece.</p>
      <div class="fila"><span class="rach">${rec('bloques') ? 'Récord: ' + nf(rec('bloques'), 0) : 'Sin récord todavía'}</span><span class="btn pri">${bq ? 'Continuar' : 'Jugar'}</span></div></button>
    <div class="jx-dia">
      <button class="jd" data-a="sudoku"><span class="tag">Sudoku del día #${n} ${med('sudoku')}</span><b>${sd ? (sd.ok ? `Resuelto en ${fmtT(sd.t)}` : 'En curso') : 'Nivel medio'}</b><small>${rachaDe('sudHist') ? 'Racha: ' + plural(rachaDe('sudHist'), 'día') : 'Uno nuevo cada día'}</small></button>
      <button class="jd" data-a="palabra"><span class="tag">Palabra del día #${n} ${med('palabra')}</span><b>${pw ? (pw.ok ? `En ${plural(pw.t, 'intento')}` : 'Hoy se escapó') : '5 letras, 6 intentos'}</b><small>${rachaDe('palHist') ? 'Racha: ' + plural(rachaDe('palHist'), 'día') : 'La misma para todos'}</small></button>
    </div>
    <div class="p-tit sub"><h2>Sin límite</h2><span class="s">juega cuando quieras</span></div>
    <div class="jgrid">
      <button class="jc" data-a="2048"><span class="ic">2048</span><b>2048 ${med('2048')}</b><small>Desliza y suma fichas</small><span class="r">${rec('2048') ? 'Récord ' + nf(rec('2048'), 0) : 'Sin récord'}</span></button>
      <button class="jc" data-a="c4"><span class="ic c4i"><i></i><i></i><i></i><i></i></span><b>Conecta 4 ${med('c4')}</b><small>Contra la máquina</small><span class="r">${(() => { const s = store.get('c4Stats', { g: 0, p: 0, j: 0 }); return s.j ? `Tú ${s.g} – ${s.p} Máquina` : 'Sin partidas'; })()}</span></button>
      <button class="jc" data-a="sudokul"><span class="ic">9×9</span><b>Sudoku libre</b><small>Fácil, medio o difícil</small><span class="r">${store.get('sudLibres', 0) ? plural(store.get('sudLibres'), 'resuelto') : 'Sin partidas'}</span></button>
    </div>`;
  el.onclick = e => {
    const s = e.target.closest('[data-son]'); if (s) { store.set('jSonido', !conSonido()); s.textContent = conSonido() ? '🔊' : '🔈'; sonar('tic'); return; }
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; metrica('juego:' + a);
    if (a === 'bloques') hojaJuego('Bloques', 'bloques', jBloques);
    else if (a === 'sudoku') hojaJuego(`Sudoku del día #${n}`, 'sudoku', () => jSudoku(true));
    else if (a === 'sudokul') hojaJuego('Sudoku', 'sudoku', () => jSudokuMenu());
    else if (a === 'palabra') hojaJuego(`Palabra del día #${n}`, 'palabra', () => jPalabra(true));
    else if (a === '2048') hojaJuego('2048', '2048', j2048);
    else if (a === 'c4') hojaJuego('Conecta 4', 'c4', jC4Menu);
  };
  $('#jStats').textContent = `Nivel ${lv.n} · ${R.hechos.length}/3 retos hoy`;
}

/* =========================================================
   BLOQUES (8×8)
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
  guardar();
  J.innerHTML = `<div class="bq">${cabecera('bloques')}<div class="bq-hud"><div><small>Puntos</small><b id="bqP">0</b></div><div class="bq-combo" id="bqC"></div><div><small>Récord</small><b id="bqR">0</b></div></div>
    <div class="bq-meta" id="bqM"></div>
    <div class="bq-tab" id="bqT">${Array(N * N).fill(0).map((_, i) => `<i data-i="${i}"></i>`).join('')}</div>
    <div class="bq-bandeja" id="bqB"></div><button class="link-b bq-nuevo" id="bqNuevo">Empezar de nuevo</button></div>`;
  conectarCabecera('bloques');
  const tab = $('#bqT'), celdas = [...tab.children], band = $('#bqB');
  const meta = () => { const p = S.pts, m = p >= 3000 ? null : p >= 1500 ? [3000, 'oro'] : p >= 500 ? [1500, 'plata'] : [500, 'bronce'];
    $('#bqM').innerHTML = m ? `<span>Próxima medalla: <b style="color:${MEDALLA[m[1]][1]}">${MEDALLA[m[1]][0]}</b> a ${nf(m[0], 0)}</span><i style="width:${Math.min(100, p / m[0] * 100)}%"></i>` : '<span><b style="color:#ffc94d">¡Medalla de Oro asegurada!</b></span><i style="width:100%"></i>'; };
  const pinta = () => {
    celdas.forEach((el, i) => { el.className = S.g[i] ? 'c' + S.g[i] : ''; });
    $('#bqP').textContent = nf(S.pts, 0); $('#bqR').textContent = nf(Math.max(store.get('rec:bloques', 0), S.pts), 0); meta();
    band.innerHTML = S.p.map((p, k) => { if (!p) return '<div class="bq-pz vacio"></div>';
      const h = Math.max(...p.f.map(a => a[0])) + 1, w = Math.max(...p.f.map(a => a[1])) + 1, ok = algunLugar(p.f);
      return `<div class="bq-pz${ok ? '' : ' no'}" data-k="${k}" style="--w:${w};--h:${h}">${p.f.map(([y, x]) => `<i class="c${p.c}" style="grid-row:${y + 1};grid-column:${x + 1}"></i>`).join('')}</div>`; }).join('');
  };
  const popup = (txt, i) => { const r = celdas[i].getBoundingClientRect(), b = J.querySelector('.bq').getBoundingClientRect(), el = document.createElement('div'); el.className = 'bq-pop'; el.textContent = txt;
    el.style.left = (r.left - b.left + r.width / 2) + 'px'; el.style.top = (r.top - b.top) + 'px'; J.querySelector('.bq').appendChild(el); setTimeout(() => el.remove(), 900); };
  const fin = () => {
    const rec = store.get('rec:bloques', 0), nuevoRec = S.pts > rec; if (nuevoRec) store.set('rec:bloques', S.pts); store.set('bqJuego', null);
    const medalla = S.pts >= 3000 ? 'oro' : S.pts >= 1500 ? 'plata' : S.pts >= 500 ? 'bronce' : null;
    evento('bloques_pts', { pts: S.pts }); const xp = sumarXP(10 + Math.floor(S.pts / 100) + (nuevoRec ? 20 : 0));
    metrica('juego_fin:bloques');
    finJuego({ id: 'bloques', titulo: 'No quedan jugadas', valor: nf(S.pts, 0), detalle: nuevoRec ? '' : 'Récord: ' + nf(rec, 0), medalla, record: nuevoRec && rec > 0, xp,
      acciones: [['Otra partida', ov => { S = nuevo(); ov.remove(); guardar(); pinta(); }], ['Compartir', () => compartir(`Hice ${nf(S.pts, 0)} puntos en Bloques en Hoy.${medalla ? ' Medalla de ' + MEDALLA[medalla][0] + '.' : ''}\n${location.origin}/#juegos`)]] });
  };
  const colocar = (k, r, c) => {
    const p = S.p[k]; p.f.forEach(([y, x]) => { S.g[(r + y) * N + c + x] = p.c; }); S.p[k] = null; S.pts += p.f.length; sonar('pon');
    const filas = [], cols = [];
    for (let i = 0; i < N; i++) { if ([...Array(N).keys()].every(j => S.g[i * N + j])) filas.push(i); if ([...Array(N).keys()].every(j => S.g[j * N + i])) cols.push(i); }
    const lineas = filas.length + cols.length, borrar = new Set();
    filas.forEach(i => { for (let j = 0; j < N; j++) borrar.add(i * N + j); }); cols.forEach(i => { for (let j = 0; j < N; j++) borrar.add(j * N + i); });
    if (lineas) {
      S.combo++; const ganan = lineas * 10 * lineas + (S.combo > 1 ? S.combo * 10 : 0); S.pts += ganan;
      const cc = $('#bqC'); cc.textContent = lineas > 1 ? `¡${lineas} líneas!` : S.combo > 1 ? `Combo ×${S.combo}` : '¡Línea!'; cc.classList.remove('on'); void cc.offsetWidth; cc.classList.add('on');
      borrar.forEach(i => celdas[i].classList.add('sale')); popup('+' + ganan, [...borrar][Math.floor(borrar.size / 2)]);
      sonar(lineas > 1 || S.combo > 1 ? 'combo' : 'ok'); evento('bloques_lineas', { n: lineas });
    } else S.combo = 0;
    evento('bloques_pts', { pts: S.pts });
    setTimeout(() => {
      borrar.forEach(i => { S.g[i] = 0; });
      if (S.p.every(x => !x)) S.p = [nuevaPieza(), nuevaPieza(), nuevaPieza()];
      guardar(); pinta();
      if (!S.p.some(p => p && algunLugar(p.f))) setTimeout(fin, 400);
    }, lineas ? 280 : 0);
  };
  let arr = null;
  const prev = (r, c, f, ok) => { celdas.forEach(x => x.classList.remove('pv', 'pvno', 'pvl')); if (r == null) return; f.forEach(([y, x]) => { const rr = r + y, cc = c + x; if (rr >= 0 && rr < N && cc >= 0 && cc < N) celdas[rr * N + cc].classList.add(ok ? 'pv' : 'pvno'); });
    if (ok) { const g = S.g.slice(); f.forEach(([y, x]) => { g[(r + y) * N + c + x] = 1; }); for (let i = 0; i < N; i++) { if ([...Array(N).keys()].every(j => g[i * N + j])) for (let j = 0; j < N; j++) celdas[i * N + j].classList.add('pvl'); if ([...Array(N).keys()].every(j => g[j * N + i])) for (let j = 0; j < N; j++) celdas[j * N + i].classList.add('pvl'); } } };
  const medida = () => { const a = celdas[0].getBoundingClientRect(), b = celdas[1].getBoundingClientRect(); return { o: a, p: b.left - a.left, w: a.width }; };
  const posTab = () => { const m = medida(), g = arr.g.getBoundingClientRect(); return [Math.round((g.top - m.o.top) / m.p), Math.round((g.left - m.o.left) / m.p)]; };
  const mover = e => { if (!arr) return; e.preventDefault();
    arr.g.style.transform = `translate(${e.clientX - arr.dx}px, ${e.clientY - arr.dy}px)`;
    const [r, c] = posTab(), p = S.p[arr.k]; arr.r = r; arr.c = c; arr.ok = cabe(p.f, r, c); prev(r, c, p.f, arr.ok); };
  const soltar = () => { if (!arr) return; const a = arr; arr = null; prev(null); a.g.remove(); a.src.classList.remove('arr');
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
   SUDOKU (3 vidas, 3 pistas, celebración por fila/columna/caja)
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
  J.innerHTML = `<div class="j-intro">${cabecera('sudoku')}<div class="tag">Sudoku libre</div><h3>Elige el nivel</h3><p>Cada fila, columna y caja de 3×3 lleva los números del 1 al 9 sin repetir.</p>
    <div class="sd-niv">${Object.entries(SUD_NIV).map(([k, v]) => `<button class="btn${k === 'medio' ? ' pri' : ''}" data-n="${k}">${v[0]}</button>`).join('')}</div></div>`;
  conectarCabecera('sudoku');
  J.querySelector('.sd-niv').onclick = e => { const b = e.target.closest('[data-n]'); if (b) jSudoku(false, b.dataset.n); };
}
function jSudoku(diaria, nivel = 'medio') {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), hist = store.get('sudHist', {});
  let S = diaria ? store.get('sudDia', null) : null;
  if (!S || S.f !== f) {
    const { puz, sol } = sudGenerar(diaria ? mulberry32(semilla() * 7 + 3) : Math.random, SUD_NIV[nivel][1]);
    S = { f, puz, sol, val: puz.slice(), notas: {}, err: 0, pistas: 0, t: 0, niv: nivel };
    if (diaria) store.set('sudDia', S);
  }
  let sel = -1, notas = false, iv = null; const fijo = i => S.puz[i] !== 0;
  const guardar = () => { if (diaria) store.set('sudDia', S); };
  const terminado = () => S.val.every((v, i) => v === S.sol[i]);
  const grupos = i => { const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3; return [[...Array(9).keys()].map(k => r * 9 + k), [...Array(9).keys()].map(k => k * 9 + c), [...Array(9).keys()].map(k => (br + Math.floor(k / 3)) * 9 + bc + k % 3)]; };
  const pinta = () => {
    const vs = sel >= 0 ? S.val[sel] : 0, r0 = Math.floor(sel / 9), c0 = sel % 9;
    $('#sdT').innerHTML = S.val.map((v, i) => { const r = Math.floor(i / 9), c = i % 9, rel = sel >= 0 && (r === r0 || c === c0 || (Math.floor(r / 3) === Math.floor(r0 / 3) && Math.floor(c / 3) === Math.floor(c0 / 3)));
      const cls = [fijo(i) ? 'fijo' : '', i === sel ? 'sel' : rel ? 'rel' : '', v && v === vs ? 'igual' : '', v && !fijo(i) && v !== S.sol[i] ? 'mal' : '', c % 3 === 2 && c < 8 ? 'bd' : '', r % 3 === 2 && r < 8 ? 'bb' : ''].join(' ');
      const nt = S.notas[i]; return `<button data-i="${i}" class="${cls}">${v || (nt && nt.length ? `<span class="nt">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<i>${nt.includes(n) ? n : ''}</i>`).join('')}</span>` : '')}</button>`; }).join('');
    const cuenta = n => S.val.filter((v, i) => v === n && v === S.sol[i]).length;
    $('#sdN').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}" ${cuenta(n) >= 9 ? 'class="lleno"' : ''}>${n}<small>${9 - cuenta(n) || ''}</small></button>`).join('');
    $('#sdV').innerHTML = S.sinLimite ? '<span class="faint">sin límite</span>' : [0, 1, 2].map(k => `<span class="vida${k < 3 - S.err ? '' : ' fue'}">♥</span>`).join('');
    $('#sdNt').classList.toggle('on', notas); $('#sdP').textContent = `💡 Pista (${3 - S.pistas})`; $('#sdP').disabled = S.pistas >= 3;
  };
  const medallaDe = () => S.sinLimite ? null : S.err + S.pistas === 0 ? 'oro' : S.err + S.pistas <= 1 ? 'plata' : 'bronce';
  const final = () => {
    clearInterval(iv); S.ok = true; guardar();
    const medalla = medallaDe(), nuevo = diaria ? !hist[f] : true;
    if (diaria) { if (!hist[f]) { hist[f] = { ok: true, t: S.t, err: S.err }; store.set('sudHist', hist); } } else store.set('sudLibres', store.get('sudLibres', 0) + 1);
    if (nuevo) { evento(diaria ? 'sudoku_dia' : 'sudoku_libre', { err: S.err + S.pistas, niv: S.niv }); }
    const xp = nuevo ? sumarXP({ facil: 20, medio: 35, dificil: 50 }[S.niv] + (medalla === 'oro' ? 20 : 0)) : 0;
    metrica('juego_fin:sudoku');
    finJuego({ id: 'sudoku', titulo: diaria ? `Sudoku del día #${nJuego()}` : 'Sudoku ' + SUD_NIV[S.niv][0], valor: fmtT(S.t), detalle: `${plural(S.err, 'error', 'errores')} · ${plural(S.pistas, 'pista')}${diaria && rachaDe('sudHist') > 1 ? ` · racha de ${rachaDe('sudHist')} días` : ''}`, medalla, xp,
      acciones: diaria ? [['Compartir', () => compartir(`Resolví el Sudoku del día #${nJuego()} en ${fmtT(S.t)}${medalla ? ' con medalla de ' + MEDALLA[medalla][0] : ''} 🧩\n${location.origin}/#juegos`)], ['Jugar uno libre', () => jSudokuMenu()]]
        : [['Otro sudoku', () => jSudokuMenu()], ['Ver tablero', ov => ov.remove()]] });
  };
  const sinVidas = () => {
    sonar('mal');
    const ov = document.createElement('div'); ov.className = 'j-fin';
    ov.innerHTML = `<div class="j-fin-c"><div class="score" style="font-size:44px">💔</div><small>Se acabaron las vidas</small><div class="k">Puedes seguir sin límite de errores, pero esta partida ya no da medalla.</div>
      <div class="acc2"><button class="btn pri" data-s>Seguir jugando</button><button class="btn" data-r>${diaria ? 'Salir' : 'Otro sudoku'}</button></div></div>`;
    J.appendChild(ov);
    ov.querySelector('[data-s]').onclick = () => { S.sinLimite = true; guardar(); ov.remove(); pinta(); };
    ov.querySelector('[data-r]').onclick = () => { if (diaria) history.back(); else jSudokuMenu(); };
  };
  J.innerHTML = `<div class="sd">${cabecera('sudoku', `<span class="sd-v" id="sdV"></span>`)}<div class="sd-hud"><span>${diaria ? 'Del día · medio' : SUD_NIV[S.niv][0]}</span><span id="sdR">${fmtT(S.t)}</span></div>
    <div class="sd-t" id="sdT"></div><div class="sd-acc"><button class="btn" id="sdNt">✎ Notas</button><button class="btn" id="sdP">💡 Pista</button><button class="btn" id="sdB">⌫ Borrar</button></div><div class="sd-n" id="sdN"></div></div>`;
  conectarCabecera('sudoku');
  const celebrar = i => { const listos = grupos(i).filter(g => g.every(k => S.val[k] === S.sol[k])); if (!listos.length) return;
    sonar('combo'); setTimeout(() => listos.flat().forEach(k => { const b = $(`#sdT [data-i="${k}"]`); if (b) { b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 700); } }), 10); };
  const poner = n => {
    if (sel < 0 || fijo(sel) || S.ok) return;
    if (notas) { const a = S.notas[sel] || []; S.notas[sel] = a.includes(n) ? a.filter(x => x !== n) : [...a, n].sort(); S.val[sel] = 0; sonar('tic'); }
    else {
      if (S.val[sel] === S.sol[sel]) return;
      S.val[sel] = n; delete S.notas[sel];
      if (n !== S.sol[sel]) { S.err++; sonar('mal'); guardar(); pinta(); if (S.err >= 3 && !S.sinLimite) sinVidas(); return; }
      sonar('pon'); for (const k in S.notas) if (grupos(sel).flat().includes(+k)) S.notas[k] = S.notas[k].filter(x => x !== n);
      guardar(); pinta(); celebrar(sel); if (terminado()) setTimeout(final, 500); return;
    }
    guardar(); pinta();
  };
  $('#sdT').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; sel = +b.dataset.i; pinta(); };
  $('#sdN').onclick = e => { const b = e.target.closest('[data-n]'); if (b) poner(+b.dataset.n); };
  $('#sdNt').onclick = () => { notas = !notas; pinta(); };
  $('#sdP').onclick = () => {
    if (S.pistas >= 3 || S.ok) return;
    let i = sel >= 0 && !fijo(sel) && S.val[sel] !== S.sol[sel] ? sel : S.val.findIndex((v, k) => !fijo(k) && v !== S.sol[k]); if (i < 0) return;
    S.pistas++; S.val[i] = S.sol[i]; delete S.notas[i]; sel = i; sonar('ok'); guardar(); pinta(); celebrar(i); if (terminado()) setTimeout(final, 500);
  };
  $('#sdB').onclick = () => { if (sel >= 0 && !fijo(sel) && !S.ok && S.val[sel] !== S.sol[sel]) { S.val[sel] = 0; delete S.notas[sel]; guardar(); pinta(); } };
  const tecla = e => { if (/^[1-9]$/.test(e.key)) poner(+e.key); else if (e.key === 'Backspace' || e.key === 'Delete') $('#sdB').click();
    else if (e.key.startsWith('Arrow') && sel >= 0) { e.preventDefault(); sel = (sel + { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key] + 81) % 81; pinta(); } };
  document.addEventListener('keydown', tecla);
  if (!S.ok) iv = setInterval(() => { if (document.hidden) return; S.t++; $('#sdR').textContent = fmtT(S.t); if (S.t % 5 === 0) guardar(); }, 1000);
  limpiar = () => { clearInterval(iv); guardar(); document.removeEventListener('keydown', tecla); };
  pinta(); if (S.ok || terminado()) final();
}

/* =========================================================
   2048 con fichas que se deslizan
   ========================================================= */
function j2048() {
  limpiar(); limpiar = () => {};
  let S = store.get('g2048', null), sid = 1, fichas = [], ocupado = false;
  const nuevo = () => ({ g: Array(16).fill(0), pts: 0, gano: false, max: 0 });
  const libres = () => { const o = new Set(fichas.map(t => t.r * 4 + t.c)); return [...Array(16).keys()].filter(i => !o.has(i)); };
  const agregar = () => { const v = libres(); if (!v.length) return; const i = v[Math.floor(Math.random() * v.length)]; fichas.push({ id: sid++, v: Math.random() < .9 ? 2 : 4, r: Math.floor(i / 4), c: i % 4, nueva: true }); };
  const aGrid = () => { const g = Array(16).fill(0); fichas.forEach(t => { g[t.r * 4 + t.c] = t.v; }); return g; };
  if (!S) { S = nuevo(); agregar(); agregar(); S.g = aGrid(); } else S.g.forEach((v, i) => { if (v) fichas.push({ id: sid++, v, r: Math.floor(i / 4), c: i % 4 }); });
  J.innerHTML = `<div class="g48">${cabecera('2048')}<div class="bq-hud"><div><small>Puntos</small><b id="gP">0</b></div><div class="bq-combo" id="gC"></div><div><small>Récord</small><b id="gR">0</b></div></div>
    <div class="bq-meta" id="gM"></div>
    <div class="g48-t" id="gT">${Array(16).fill('<span class="g48-c"></span>').join('')}<div class="g48-f" id="gF"></div></div><p class="faint g48-ay">Desliza en cualquier dirección. Las fichas iguales se suman.</p><button class="link-b bq-nuevo" id="gN">Empezar de nuevo</button></div>`;
  conectarCabecera('2048');
  const capa = $('#gF');
  const meta = () => { const mx = Math.max(...fichas.map(t => t.v), 0), sig = [256, 512, 1024, 2048].find(x => x > mx), m = { 256: 'bronce', 512: 'plata', 1024: 'oro', 2048: 'diamante' }[sig];
    $('#gM').innerHTML = sig ? `<span>Próxima medalla: <b style="color:${MEDALLA[m][1]}">${MEDALLA[m][0]}</b> con la ficha ${sig}</span><i style="width:${Math.min(100, Math.log2(mx || 2) / Math.log2(sig) * 100)}%"></i>` : '<span><b style="color:#7fe8ff">¡Llegaste a 2048!</b> Sigue por más.</span><i style="width:100%"></i>'; };
  const pinta = () => {
    const vivos = new Set(fichas.map(t => t.id));
    capa.querySelectorAll('[data-id]').forEach(el => { if (!vivos.has(+el.dataset.id)) el.remove(); });
    fichas.forEach(t => {
      let el = capa.querySelector(`[data-id="${t.id}"]`);
      if (!el) { el = document.createElement('i'); el.dataset.id = t.id; capa.appendChild(el); }
      el.className = `v${Math.min(t.v, 4096)}${t.nueva ? ' nueva' : ''}${t.suma ? ' suma' : ''}`; el.textContent = t.v;
      el.style.setProperty('--r', t.r); el.style.setProperty('--c', t.c);
      t.nueva = t.suma = false;
    });
    $('#gP').textContent = nf(S.pts, 0); $('#gR').textContent = nf(Math.max(store.get('rec:2048', 0), S.pts), 0); meta();
  };
  const puedeMover = () => { const g = aGrid(); return g.includes(0) || g.some((v, i) => (i % 4 < 3 && v === g[i + 1]) || (i < 12 && v === g[i + 4])); };
  const fin = () => {
    const mx = Math.max(...fichas.map(t => t.v)), prev = store.get('rec2048prev', 0), nuevoRec = S.pts > prev; store.set('g2048', null);
    const medalla = mx >= 2048 ? 'diamante' : mx >= 1024 ? 'oro' : mx >= 512 ? 'plata' : mx >= 256 ? 'bronce' : null;
    const xp = sumarXP(10 + Math.floor(S.pts / 200)); metrica('juego_fin:2048');
    finJuego({ id: '2048', titulo: 'Sin movimientos', valor: nf(S.pts, 0), detalle: `Ficha mayor: ${mx}`, medalla, record: nuevoRec && prev > 0, xp,
      acciones: [['Otra partida', ov => { ov.remove(); store.set('rec2048prev', store.get('rec:2048', 0)); S = nuevo(); fichas = []; capa.innerHTML = ''; agregar(); agregar(); S.g = aGrid(); store.set('g2048', S); pinta(); }], ['Compartir', () => compartir(`Hice ${nf(S.pts, 0)} puntos en 2048 (ficha ${mx}) en Hoy.\n${location.origin}/#juegos`)]] });
  };
  const mover = dir => {
    if (ocupado) return;
    const vec = { izq: [0, -1], der: [0, 1], arr: [-1, 0], aba: [1, 0] }[dir];
    const orden = [...fichas].sort((a, b) => dir === 'izq' ? a.c - b.c : dir === 'der' ? b.c - a.c : dir === 'arr' ? a.r - b.r : b.r - a.r);
    const mapa = {}; fichas.forEach(t => { mapa[t.r * 4 + t.c] = t; });
    let movio = false, gan = 0; const fusion = new Set(), quitar = [];
    for (const t of orden) {
      let r = t.r, c = t.c;
      while (true) {
        const nr = r + vec[0], nc = c + vec[1]; if (nr < 0 || nr > 3 || nc < 0 || nc > 3) break;
        const o = mapa[nr * 4 + nc];
        if (!o) { r = nr; c = nc; continue; }
        if (o.v === t.v && !fusion.has(o.id) && !o.quitar) { r = nr; c = nc; t.quitar = true; o.v *= 2; o.suma = true; fusion.add(o.id); gan += o.v; quitar.push(t); }
        break;
      }
      if (r !== t.r || c !== t.c) { movio = true; delete mapa[t.r * 4 + t.c]; t.r = r; t.c = c; if (!t.quitar) mapa[r * 4 + c] = t; }
    }
    if (!movio) return;
    ocupado = true; sonar(gan ? 'ok' : 'tic');
    quitar.forEach(t => { const el = capa.querySelector(`[data-id="${t.id}"]`); if (el) { el.style.setProperty('--r', t.r); el.style.setProperty('--c', t.c); el.style.zIndex = 0; } });
    const vivos = fichas.filter(t => !t.quitar);
    vivos.forEach(t => { const el = capa.querySelector(`[data-id="${t.id}"]`); if (el) { el.style.setProperty('--r', t.r); el.style.setProperty('--c', t.c); } });
    setTimeout(() => {
      fichas = vivos; agregar(); S.pts += gan; S.g = aGrid();
      if (gan) { const cc = $('#gC'); cc.textContent = '+' + gan; cc.classList.remove('on'); void cc.offsetWidth; cc.classList.add('on'); }
      const mx = Math.max(...fichas.map(t => t.v)); if (mx > (S.max || 0)) { S.max = mx; evento('2048_ficha', { v: mx }); if (mx >= 256) sonar('combo'); }
      if (S.pts > store.get('rec:2048', 0)) store.set('rec:2048', S.pts);
      store.set('g2048', S); pinta(); ocupado = false;
      if (!S.gano && mx >= 2048) { S.gano = true; toast('¡Llegaste a 2048! Puedes seguir'); confeti(J); sonar('gana'); }
      if (!puedeMover()) setTimeout(fin, 400);
    }, 120);
  };
  let x0 = null, y0 = null; const t = $('#gT');
  t.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; t.setPointerCapture(e.pointerId); });
  t.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; mover(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'der' : 'izq') : (dy > 0 ? 'aba' : 'arr')); });
  const tecla = e => { const d = { ArrowLeft: 'izq', ArrowRight: 'der', ArrowUp: 'arr', ArrowDown: 'aba' }[e.key]; if (d) { e.preventDefault(); mover(d); } };
  document.addEventListener('keydown', tecla); limpiar = () => document.removeEventListener('keydown', tecla);
  $('#gN').onclick = () => { S = nuevo(); fichas = []; capa.innerHTML = ''; agregar(); agregar(); S.g = aGrid(); store.set('g2048', S); pinta(); };
  store.set('rec2048prev', store.get('rec:2048', 0));
  pinta(); if (!puedeMover()) fin();
}

/* =========================================================
   CONECTA 4 contra la máquina
   ========================================================= */
const C4_NIV = { facil: ['Fácil', 2, 'bronce'], normal: ['Normal', 4, 'plata'], dificil: ['Difícil', 6, 'oro'] };
function jC4Menu() {
  const st = store.get('c4Stats', { g: 0, p: 0, e: 0, j: 0 });
  J.innerHTML = `<div class="j-intro">${cabecera('c4')}<div class="tag">Conecta 4</div><h3>Alinea cuatro antes que la máquina</h3><p>Tú juegas con las fichas verdes y empiezas. Elige qué tan difícil quieres a tu rival.</p>
    <div class="sd-niv">${Object.entries(C4_NIV).map(([k, v]) => `<button class="btn${k === 'normal' ? ' pri' : ''}" data-n="${k}">${v[0]}<small style="display:block;font-size:11px;opacity:.8">medalla ${MEDALLA[v[2]][0].toLowerCase()}</small></button>`).join('')}</div>
    <div class="rec">${st.j ? `Marcador: Tú ${st.g} – ${st.p} Máquina · empates ${st.e}` : 'Aún no has jugado'}</div></div>`;
  conectarCabecera('c4');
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
  const st0 = store.get('c4Stats', { g: 0, p: 0, e: 0, j: 0 });
  J.innerHTML = `<div class="c4">${cabecera('c4')}<div class="c4-marc"><span class="yo">Tú <b>${st0.g}</b></span><span class="vs">${C4_NIV[niv][0]}</span><span class="el"><b>${st0.p}</b> Máquina</span></div>
    <div class="c4-msg" id="c4M">Tu turno</div>
    <div class="c4-t" id="c4T">${Array(C * F).fill(0).map((_, i) => `<i data-c="${i % C}" data-r="${Math.floor(i / C)}"></i>`).join('')}</div><div class="c4-acc" id="c4A"></div></div>`;
  conectarCabecera('c4');
  const celdas = [...$('#c4T').children];
  const pinta = linea => celdas.forEach((el, i) => { el.className = (g[i] ? 'p' + g[i] : '') + (i === ult ? ' cae' : '') + (linea && linea.includes(i) ? ' gan' : ''); if (i === ult) el.style.setProperty('--d', Math.floor(i / C) + 1); });
  const terminar = (res, linea) => { fin = true; pinta(linea); const st = store.get('c4Stats', { g: 0, p: 0, e: 0, j: 0 }); st.j++; st[res]++; store.set('c4Stats', st);
    evento('c4', { res, niv }); metrica('juego:c4_' + res);
    $('#c4M').textContent = res === 'g' ? '¡Ganaste!' : res === 'p' ? 'Ganó la máquina' : 'Empate';
    const xp = sumarXP(res === 'g' ? { facil: 15, normal: 30, dificil: 50 }[niv] : 5);
    setTimeout(() => finJuego({ id: 'c4', titulo: res === 'g' ? '¡Ganaste!' : res === 'p' ? 'Ganó la máquina' : 'Empate', valor: `${st.g} – ${st.p}`, detalle: `Marcador total · nivel ${C4_NIV[niv][0]}`,
      medalla: res === 'g' ? C4_NIV[niv][2] : null, xp, acciones: [['Revancha', () => jC4(niv)], ['Cambiar nivel', () => jC4Menu()], ['Ver tablero', ov => ov.remove()]] }), 900);
    if (res === 'p') sonar('mal'); };
  const jugar = (c, p) => { const r = fila(g, c); if (r < 0) return false; g[r * C + c] = p; ult = r * C + c; pinta(); sonar('pon'); return true; };
  $('#c4T').onclick = e => {
    const b = e.target.closest('[data-c]'); if (!b || fin || turno !== 1) return;
    if (!jugar(+b.dataset.c, 1)) return;
    let L = gana(g, 1); if (L) return terminar('g', L); if (!g.includes(0)) return terminar('e');
    turno = 2; $('#c4M').textContent = 'Piensa la máquina…'; $('#c4M').classList.add('piensa');
    setTimeout(() => { const [c] = minimax(g.slice(), prof, -Infinity, Infinity, true); jugar(c, 2); turno = 1; $('#c4M').textContent = 'Tu turno'; $('#c4M').classList.remove('piensa');
      L = gana(g, 2); if (L) return terminar('p', L); if (!g.includes(0)) terminar('e'); }, 450);
  };
  pinta();
}

/* =========================================================
   PALABRA DEL DÍA (con giro de letras y estadísticas)
   ========================================================= */
function jPalabra(diaria) {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), n = nJuego(), hist = store.get('palHist', {});
  const sol = diaria ? PALABRAS[Math.floor(mulberry32(semilla() * 13 + 1)() * PALABRAS.length)] : PALABRAS[Math.floor(Math.random() * PALABRAS.length)];
  const prog = store.get('palProg', null);
  let filas = diaria && hist[f] ? hist[f].f.slice() : diaria && prog && prog.fecha === f && prog.p === sol ? prog.f.slice() : [], act = '', fin = diaria && !!hist[f], girar = -1, sacude = false;
  const eval_ = g => { const r = Array(5).fill('n'), q = sol.split(''); for (let k = 0; k < 5; k++) if (g[k] === q[k]) { r[k] = 'v'; q[k] = null; }
    for (let k = 0; k < 5; k++) if (r[k] !== 'v') { const j = q.indexOf(g[k]); if (j >= 0) { r[k] = 'a'; q[j] = null; } } return r; };
  const TEC = ['QWERTYUIOP', 'ASDFGHJKLÑ', '⏎ZXCVBNM⌫'];
  const stats = () => { const v = Object.values(hist), dist = [0, 0, 0, 0, 0, 0]; v.forEach(h => { if (h.ok) dist[h.t - 1]++; }); const g = v.filter(h => h.ok).length, mx = Math.max(1, ...dist);
    return `<div class="pl-st"><div class="pl-st-n"><div><b>${v.length}</b><small>jugadas</small></div><div><b>${v.length ? Math.round(g / v.length * 100) : 0}%</b><small>aciertos</small></div><div><b>${rachaDe('palHist')}</b><small>racha</small></div></div>
      <div class="pl-dist">${dist.map((d, i) => `<div><span>${i + 1}</span><i style="width:${Math.max(6, d / mx * 100)}%"${hist[f] && hist[f].ok && hist[f].t === i + 1 ? ' class="hoy"' : ''}>${d}</i></div>`).join('')}</div></div>`; };
  const pinta = () => {
    const est = {}; filas.forEach(g => eval_(g).forEach((r, k) => { const l = g[k], o = { v: 3, a: 2, n: 1 }; if (!est[l] || o[r] > o[est[l]]) est[l] = r; }));
    const rows = [...Array(6).keys()].map(k => { const g = filas[k], e = g ? eval_(g) : null, t = g || (k === filas.length && !fin ? act.padEnd(5) : '     ');
      return `<div class="pl-f${sacude && k === filas.length ? ' sacude' : ''}">${[...Array(5).keys()].map(j => `<span class="pl-c ${e ? 'e-' + e[j] : t[j].trim() ? 'llena' : ''}${k === girar ? ' gira' : ''}" style="${k === girar ? `animation-delay:${j * .13}s` : ''}">${t[j].trim()}</span>`).join('')}</div>`; }).join('');
    const gano = filas.length && filas[filas.length - 1] === sol;
    J.innerHTML = `<div class="pl">${cabecera('palabra')}<div class="pl-g">${rows}</div>
      ${fin ? `<div class="pl-fin"><b>${gano ? '¡Bien!' : `Era <span class="mono">${sol}</span>`}</b><span>${gano ? `La encontraste en ${plural(filas.length, 'intento')}.` : 'Se acabaron los intentos.'}</span>
        ${diaria ? stats() : ''}<div class="acc2">${diaria ? '<button class="btn pri" id="plComp">Compartir resultado</button>' : ''}<button class="btn${diaria ? '' : ' pri'}" id="plOtra">${diaria ? 'Practicar con otra' : 'Otra palabra'}</button></div></div>`
      : `<div class="pl-t">${TEC.map(r => `<div>${[...r].map(l => `<button data-l="${l}" class="${l === '⏎' || l === '⌫' ? 'esp' : ''} ${est[l] ? 'e-' + est[l] : ''}">${l === '⏎' ? 'Enviar' : l}</button>`).join('')}</div>`).join('')}</div>`}</div>`;
    conectarCabecera('palabra'); sacude = false;
    if (fin) {
      if ($('#plComp')) $('#plComp').onclick = () => compartir(`Palabra del día #${n} en Hoy.: ${gano ? filas.length : 'X'}/6\n${filas.map(g => eval_(g).map(r => r === 'v' ? '🟩' : r === 'a' ? '🟨' : '⬛').join('')).join('\n')}\n${location.origin}/#juegos`);
      $('#plOtra').onclick = () => jPalabra(false);
    }
  };
  const tecla = l => {
    if (fin) return;
    if (l === '⌫') act = act.slice(0, -1);
    else if (l === '⏎') {
      if (act.length < 5) { sacude = true; sonar('mal'); toast('Faltan letras'); pinta(); return; }
      filas.push(act); act = ''; girar = filas.length - 1;
      const gano = filas[filas.length - 1] === sol;
      if (gano || filas.length === 6) {
        pinta(); girar = -1;
        setTimeout(() => {
          fin = true; metrica('juego:palabra' + (diaria ? '_dia' : ''));
          if (diaria) { hist[f] = { ok: gano, t: filas.length, f: filas, p: sol }; store.set('palHist', hist); store.set('palProg', null); evento('palabra_dia', { ok: gano, t: filas.length }); }
          pinta();
          const medalla = gano ? (filas.length <= 2 ? 'oro' : filas.length <= 4 ? 'plata' : 'bronce') : null;
          const xp = sumarXP(gano ? (diaria ? 30 : 10) + (7 - filas.length) * 5 : 3);
          if (gano) finJuego({ id: 'palabra', titulo: diaria ? `Palabra del día #${n}` : 'Palabra libre', valor: sol, detalle: `En ${plural(filas.length, 'intento')}`, medalla, xp, acciones: [['Ver resultado', ov => ov.remove()]] });
          else sonar('mal');
        }, 5 * 130 + 450);
        return;
      }
      sonar('tic');
      if (diaria) store.set('palProg', { fecha: f, p: sol, f: filas });
    } else if (act.length < 5) { act += l; }
    pinta(); girar = -1;
  };
  J.onclick = e => { const b = e.target.closest('.pl-t button'); if (b) tecla(b.dataset.l); };
  const fisica = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toUpperCase();
    if (k === 'ENTER') { e.preventDefault(); tecla('⏎'); } else if (k === 'BACKSPACE') { e.preventDefault(); tecla('⌫'); } else if (/^[A-ZÑ]$/.test(k)) tecla(k); };
  document.addEventListener('keydown', fisica);
  limpiar = () => document.removeEventListener('keydown', fisica);
  pinta();
}
