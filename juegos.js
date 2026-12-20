'use strict';
/* =========================================================
   Hoy · Juegos (v17) — se carga al abrir la pestaña Juegos
   Bloques · Sudoku · Acueducto · Frutería · Conecta 4 · Enredo del día
   Capa común: cómo se juega, medallas, celebración, sonido, retos diarios y nivel de jugador.
   ========================================================= */
// Enredo: palabras comunes del español de Colombia, por pista. Se escriben con tilde; las fichas van sin tilde (la Ñ se queda).
const RV_BANCO = {
  '🍲|Algo de comer': 'arepa tamal arroz queso yuca papa fríjol mazorca chorizo lenteja empanada sancocho ajiaco mondongo patacón morcilla lechona changua huevo pollo carne sopa torta galleta helado mojarra oblea pernil arequipe panela cuajada tajada hogao',
  '🥤|Algo de tomar': 'tinto café jugo avena leche chicha gaseosa masato agua kumis refajo lulada limonada colada sorbete batido champús malteada salpicón tisana',
  '🥭|Una fruta': 'mango guayaba lulo maracuyá papaya banano piña fresa limón pitahaya naranja curuba uchuva feijoa coco sandía pera manzana cereza durazno badea zapote guama níspero borojó aguacate melón ciruela toronja',
  '🐾|Un animal': 'perro gato vaca caballo burro gallina conejo tigre león mono loro tucán cóndor iguana tortuga delfín ballena pulpo cangrejo chigüiro jaguar ardilla búho pato cerdo oveja cabra zorro cebra jirafa elefante culebra rana mariposa abeja hormiga zancudo gavilán garza paloma perico perezoso danta manatí colibrí tiburón caimán babilla',
  '🏠|En la casa': 'mesa silla cama sofá lámpara espejo cortina nevera estufa olla sartén cuchara tenedor cuchillo plato vaso taza almohada cobija puerta ventana escoba trapero balde lavadora patio cocina toalla jabón hamaca armario sábana colchón cajón mantel techo escalera reloj',
  '⚽|Un deporte o algo del deporte': 'fútbol balón arco tenis ciclismo boxeo natación patinaje tejo béisbol cancha árbitro penal raqueta medalla equipo estadio portero hincha gimnasia karate golf voleibol ajedrez atleta maratón trofeo pesas remo',
  '🎶|Música y baile': 'cumbia salsa bambuco champeta guitarra tambor acordeón marimba tiple maracas canción coro baile parranda flauta piano trompeta violín gaita bolero merengue porro joropo reguetón tango ritmo orquesta disco',
  '📍|Ciudad o pueblo de Colombia': 'Bogotá Medellín Cali Pereira Armenia Pasto Tunja Neiva Ibagué Popayán Montería Leticia Quibdó Cúcuta Caucasia Riohacha Yopal Mocoa Salento Filandia Mompox Guatapé Honda Girardot Tuluá Buga Cartago Ipiales Sogamoso Duitama Calarcá Turbo Arauca',
  '👕|Ropa y accesorios': 'camisa pantalón zapato medias gorra chaqueta vestido falda corbata bufanda sudadera chanclas sandalia pijama cinturón sombrero blusa botas guantes ruana poncho bermuda overol abrigo bolso mochila carriel gafas camiseta',
  '🌿|Naturaleza': 'playa montaña volcán selva bosque nube lluvia arcoíris palma árbol flor nevado laguna cascada páramo piedra arena luna estrella viento trueno rayo tierra isla valle ciénaga océano orquídea cerro desierto neblina rocío musgo',
  '🧑‍🔧|Un oficio': 'médico profesor policía bombero panadero cajero mesero abogado pintor ganadero vaquero pescador piloto mecánico albañil cartero cocinero vendedor escritor dentista arriero minero barbero sastre modista plomero músico juez actor lotero taxista cantante',
  '🖐️|Parte del cuerpo': 'cabeza mano brazo pierna rodilla codo hombro nariz oreja boca diente lengua ceja pestaña cabello espalda corazón pulmón hueso dedo cuello barriga tobillo muñeca cadera mejilla frente ombligo rostro labio cerebro estómago garganta pecho talón',
  '🚌|Para moverse': 'buseta taxi moto carro avión barco canoa tren metro camión chiva lancha tractor patineta volqueta cicla velero planchón furgón',
  '🎒|En el colegio': 'lápiz borrador cuaderno regla tijeras maleta tablero pupitre recreo tarea libro examen colores mapa tiza salón uniforme lonchera compás carpeta pegante rector boletín clase nota',
  '🎄|Navidad y fiestas': 'navidad novena pesebre fiesta velitas regalo piñata globo carnaval feria desfile natilla buñuelo reyes farol luces brindis serenata ángel corona',
  '🔨|Herramienta': 'martillo serrucho alicate tornillo clavo pala machete taladro pinza lija brocha rodillo hacha azadón tuerca manguera linterna cinta palustre nivel',
};
let J = null, limpiar = () => {};
const compartir = txt => { const l = txt.split('\n'), url = l[l.length - 1].startsWith('http') ? l.pop() : ''; compartirTodo({ titulo: 'Hoy. · Juegos', texto: l.join('\n'), url, origen: 'juego' }); };
const semillaJ = () => +ymd(hoy0()).replace(/-/g, '');
const fmtT = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;
function rachaDe(clave) { const h = store.get(clave, {}); let d = hoy0(), c = 0; if (!h[ymd(d)]) d = addD(d, -1); while (h[ymd(d)] && h[ymd(d)].ok) { c++; d = addD(d, -1); } return c; }

/* ---------- Sonido y vibración (v31): cada juego suena distinto y solo en los momentos que importan; se apaga con 🔊 ---------- */
let _ac = null, _bus = null, _eco = null, _ruido = null, temaJ = '';
const conSonido = () => store.get('jSonido', true);
const vibrar = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { fallo(e); } };
const VIBRA = { tic: 6, pon: 10, ok: 14, mal: 45, combo: [15, 30, 15], gana: [20, 40, 20, 40, 60], jugo: [12, 24, 30], agua: 12, sube: [20, 30, 20, 30, 80], pierde: [60, 40, 90], alerta: [30, 60, 30], latido: [25, 90, 35], inicio: [10, 40, 14] };
// Un solo motor de audio: compresor (para que nada reviente) y un eco corto que da cuerpo.
function audio() {
  if (!_ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    _ac = new AC();
    const comp = _ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .18;
    comp.connect(_ac.destination); _bus = comp;
    const sr = _ac.sampleRate, len = Math.floor(sr * 1.1), ir = _ac.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    _eco = _ac.createConvolver(); _eco.buffer = ir; const ge = _ac.createGain(); ge.gain.value = .28; _eco.connect(ge).connect(comp);
    _ruido = _ac.createBuffer(1, sr, sr); const r = _ruido.getChannelData(0); for (let i = 0; i < sr; i++) r[i] = Math.random() * 2 - 1;
  }
  if (_ac.state === 'suspended') _ac.resume();
  return _ac;
}
const st = s => Math.pow(2, s / 12);
const azar = (a = 1) => 1 + (Math.random() - .5) * .06 * a;   // pequeña variación para que nada suene a disco rayado
// Voz: oscilador con envolvente, filtro opcional, segunda voz desafinada (más gorda) y envío al eco.
// v133: las notas agudas de los combos pasaban de 22 kHz y el navegador avisaba en cada una; se limitan al rango audible.
const jHz = x => Math.max(20, Math.min(18000, x));
function voz(T, at, f, d, { tipo = 'triangle', v = .08, f2, filtro, filtro2, q = 1, det = 0, eco = .3, ataque = .006, dest } = {}) {
  f = jHz(f); if (f2) f2 = jHz(f2); if (filtro) filtro = jHz(filtro); if (filtro2) filtro2 = jHz(filtro2);
  const ac = _ac, t0 = T + at, g = ac.createGain(); let sal = g;
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + ataque); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  if (filtro) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = q; fl.frequency.setValueAtTime(filtro, t0); if (filtro2) fl.frequency.exponentialRampToValueAtTime(filtro2, t0 + d); g.connect(fl); sal = fl; }
  const salida = dest || _bus; sal.connect(salida); if (eco && !dest) { const s = ac.createGain(); s.gain.value = eco; sal.connect(s).connect(_eco); }
  [0, det].filter((x, i) => i === 0 || x).forEach(c => { const o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t0); o.detune.value = c;
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d); o.connect(g); o.start(t0); o.stop(t0 + d + .05); });
}
// Ruido filtrado: golpes, soplidos, platillos, burbujas.
function ruido(T, at, d, { v = .05, tipo = 'bandpass', f = 1200, f2, q = 1, eco = .2, ataque = .004, dest } = {}) {
  f = jHz(f); if (f2) f2 = jHz(f2);
  const ac = _ac, t0 = T + at, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = _ruido; s.loop = true; fl.type = tipo; fl.Q.value = q; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + ataque); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  s.connect(fl).connect(g).connect(dest || _bus); if (eco && !dest) { const e = ac.createGain(); e.gain.value = eco; g.connect(e).connect(_eco); }
  s.start(t0, Math.random() * .5); s.stop(t0 + d + .05);
}
const golpe = (T, at, v = .2, f = 150) => voz(T, at, f, .16, { tipo: 'sine', v, f2: 45, eco: 0, ataque: .002 });   // bombo corto
// Instrumentos de base para las paletas.
const tok = (T, at, f, v = .12) => { voz(T, at, f, .07, { tipo: 'sine', v, f2: f * .8, eco: .15, ataque: .002 }); ruido(T, at, .025, { v: v * .5, f: f * 3, q: 5, eco: 0 }); };          // madera
const campana = (T, at, f, v = .07, d = .7) => { voz(T, at, f, d, { tipo: 'sine', v, eco: .5, ataque: .003 }); voz(T, at, f * 2.76, d * .4, { tipo: 'sine', v: v * .3, eco: .5, ataque: .002 }); voz(T, at, f * 5.4, d * .15, { tipo: 'sine', v: v * .12, eco: .3 }); };
const marimba = (T, at, f, v = .09) => { voz(T, at, f, .3, { tipo: 'sine', v, eco: .3, ataque: .003 }); voz(T, at, f * 4, .06, { tipo: 'sine', v: v * .25, eco: 0 }); };
const burbuja = (T, at, f = 500, v = .08) => voz(T, at, f, .09, { tipo: 'sine', v, f2: f * 2.4, eco: .35, ataque: .004 });
const clac = (T, at, f = 1, v = .1) => { ruido(T, at, .03, { v, f: 2600 * f, q: 3, eco: .1 }); voz(T, at, 950 * f, .05, { tipo: 'triangle', v: v * .7, f2: 620 * f, eco: .1, ataque: .002 }); golpe(T, at, v * .9, 180); };   // ficha plástica
const tecla = (T, at, v = .06) => { ruido(T, at, .022, { v, tipo: 'highpass', f: 3200 * azar(3), eco: 0 }); voz(T, at, 170 * azar(4), .035, { tipo: 'square', v: v * .45, filtro: 1100, eco: 0, ataque: .002 }); };
// Fanfarria de victoria: la misma idea en todos, pero con el timbre y la tonalidad de cada juego.
function fanfarria(T, { raiz = 261.6, tipo = 'sawtooth', brillo = campana } = {}) {
  [0, .13, .26].forEach(at => { golpe(T, at, .2); [0, 4, 7].forEach(n => voz(T, at, raiz * st(n + 12), .12, { tipo, v: .04, filtro: 3000, det: 10, eco: .2 })); });
  golpe(T, .42, .26); [0, 4, 7, 12, 16].forEach(n => voz(T, .42, raiz * st(n + 12), 1.3, { tipo, v: .035, filtro: 900, filtro2: 4200, det: 12, ataque: .05, eco: .5 }));
  voz(T, .42, raiz / 2, 1.1, { tipo: 'triangle', v: .12, eco: .2 });
  ruido(T, .42, 1.2, { v: .06, tipo: 'highpass', f: 5000, ataque: .01, eco: .6 });
  [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => brillo(T, .5 + i * .06, raiz * st(n + 24), .035));
}
/* Paletas: cada juego reemplaza los sonidos que le son propios; lo que no defina suena con el genérico. */
const PALETAJ = {
  bloques: {   // madera y bloques que encajan
    inicio: T => { [0, 4, 7].forEach((n, i) => tok(T, i * .09, 660 * st(n))); ruido(T, .27, .2, { v: .05, f: 900, f2: 3500, q: 1.4 }); },
    tic: T => tok(T, 0, 1200 * azar(), .05),
    pon: (T, s) => { tok(T, 0, 760 * st(s) * azar(), .13); golpe(T, 0, .12, 140); },
    ok: T => { ruido(T, 0, .28, { v: .07, f: 700, f2: 4200, q: 1.2, eco: .3 }); [0, 4, 7].forEach((n, i) => marimba(T, .04 + i * .06, 523 * st(n))); },
    combo: (T, s) => { golpe(T, 0, .22); ruido(T, 0, .36, { v: .08 + s * .006, f: 600, f2: 5200, q: 1.3, eco: .3 }); const n = [0, 4, 7, 12, 16, 19].slice(0, 3 + Math.min(3, s));
      n.forEach((x, i) => marimba(T, .04 + i * .055, 440 * st(s + x), .1)); if (s >= 3) ruido(T, .3, .6, { v: .035, tipo: 'highpass', f: 6000, eco: .6 }); },
    mal: T => { golpe(T, 0, .2, 100); tok(T, 0, 220, .1); },
    pierde: T => { [0, .12, .22, .34, .5].forEach((at, i) => tok(T, at, 600 * st(-i * 3) * azar(4), .12 - i * .01)); golpe(T, .62, .26, 80); ruido(T, .62, .4, { v: .05, tipo: 'lowpass', f: 600, eco: .3 }); },
    gana: T => fanfarria(T, { raiz: 293.7, tipo: 'square', brillo: marimba }),
  },
  sudoku: {   // lápiz y campanitas de vidrio
    inicio: T => { campana(T, 0, 784); campana(T, .14, 1175); },
    tic: T => { ruido(T, 0, .05, { v: .03, tipo: 'highpass', f: 4200, eco: 0 }); ruido(T, .06, .04, { v: .025, tipo: 'highpass', f: 5200, eco: 0 }); },
    pon: (T, s) => campana(T, 0, 659 * st([0, 2, 4, 7, 9][s % 5]), .08, .6),
    ok: T => { campana(T, 0, 880); campana(T, .1, 1319, .05); },
    combo: (T, s) => { const n = [0, 2, 4, 7, 9, 12, 14].slice(0, 4 + Math.min(3, s)); n.forEach((x, i) => campana(T, i * .07, 784 * st(x), .06, .9)); },
    mal: T => { voz(T, 0, 196, .25, { tipo: 'sine', v: .14, f2: 150, eco: .1 }); ruido(T, 0, .08, { v: .03, tipo: 'lowpass', f: 500, eco: 0 }); },
    pierde: T => [7, 3, 2, 0].forEach((n, i) => campana(T, i * .3, 523 * st(n - 12), .08, i === 3 ? 1.4 : .6)),
    gana: T => fanfarria(T, { raiz: 329.6, tipo: 'triangle', brillo: campana }),
  },
  acueducto: {   // tubos de metal y agua que corre
    inicio: T => { ruido(T, 0, .5, { v: .06, tipo: 'lowpass', f: 300, f2: 1600, eco: .3 }); burbuja(T, .25, 420); burbuja(T, .36, 620); },
    pon: T => { const f = 300 * azar(4); ruido(T, 0, .05, { v: .08, f: 1900, q: 9, eco: .2 }); voz(T, 0, f, .14, { tipo: 'square', v: .03, filtro: 1500, eco: .25 }); voz(T, 0, f * 2.31, .1, { tipo: 'sine', v: .04, eco: .3 }); },
    tic: T => { ruido(T, 0, .02, { v: .06, tipo: 'highpass', f: 4000, eco: 0 }); voz(T, .01, 1250, .04, { tipo: 'square', v: .02, filtro: 3000, eco: 0 }); },
    gota: (T, s) => burbuja(T, 0, 380 * st(s * 1.5) * azar(2), .07),
    agua: T => { [0, .07, .15].forEach((at, i) => burbuja(T, at, (320 + i * 140) * azar(3), .1)); ruido(T, 0, .35, { v: .04, f: 1500, f2: 600, q: 3, eco: .4 }); },
    combo: T => { ruido(T, 0, 1, { v: .07, tipo: 'lowpass', f: 300, f2: 2400, eco: .4 }); for (let i = 0; i < 8; i++) burbuja(T, .1 + i * .08, (350 + Math.random() * 600), .07); [0, 4, 7, 12].forEach((n, i) => campana(T, .5 + i * .08, 698 * st(n), .05)); },
    mal: T => { voz(T, 0, 140, .2, { tipo: 'square', v: .04, filtro: 600, eco: .1 }); ruido(T, 0, .06, { v: .06, f: 900, q: 6, eco: 0 }); },
    gana: T => { fanfarria(T, { raiz: 349.2, tipo: 'triangle', brillo: (T2, at, f, v) => burbuja(T2, at, f / 2, v * 2) }); },
  },
  fruteria: {   // frutas que saltan, caen al vaso y se licúan
    inicio: T => [0, 4, 7].forEach((n, i) => voz(T, i * .09, 330 * st(n), .09, { tipo: 'sine', v: .11, f2: 700 * st(n), eco: .3 })),
    tic: T => voz(T, 0, 300 * azar(2), .07, { tipo: 'sine', v: .1, f2: 720, eco: .2 }),
    pon: (T, s) => { voz(T, 0, 560 * st(s * 2) * azar(), .12, { tipo: 'sine', v: .13, f2: 190, eco: .2, ataque: .003 }); golpe(T, 0, .08, 120); },
    mal: T => { voz(T, 0, 520, .12, { tipo: 'sine', v: .09, f2: 260, eco: .1 }); voz(T, .1, 260, .12, { tipo: 'sine', v: .07, f2: 480, eco: .1 }); },
    combo: T => { [0, 4, 7, 12, 16].forEach((n, i) => { marimba(T, i * .08, 440 * st(n)); voz(T, i * .08, 300, .07, { tipo: 'sine', v: .07, f2: 800, eco: .2 }); }); },
    gana: T => fanfarria(T, { raiz: 392, tipo: 'triangle', brillo: marimba }),
  },
  c4: {   // fichas de plástico cayendo en el tablero
    inicio: T => { for (let i = 0; i < 6; i++) clac(T, i * .05 + Math.random() * .02, .8 + Math.random() * .5, .06); },
    pon: (T, s) => { const f = s ? 1.12 : .88; clac(T, 0, f, .12); clac(T, .155, f * 1.05, .04); },
    piensa: T => { voz(T, 0, 620, .05, { tipo: 'sine', v: .03, eco: .2 }); voz(T, .22, 520, .05, { tipo: 'sine', v: .03, eco: .2 }); },
    mal: T => { golpe(T, 0, .18, 110); clac(T, 0, .6, .06); },
    gana: T => fanfarria(T, { raiz: 261.6 }),
  },
  palabra: {   // máquina de escribir y fichas que se voltean
    inicio: T => { [0, .06, .11, .19, .24].forEach(at => tecla(T, at, .05)); campana(T, .34, 1568, .05, .5); },
    tic: T => tecla(T, 0),
    borra: T => ruido(T, 0, .06, { v: .03, f: 3000, f2: 1200, q: 2, eco: 0 }),
    envia: T => { ruido(T, 0, .18, { v: .04, f: 800, f2: 2600, q: 1.5, eco: .1 }); campana(T, .12, 1568, .04, .4); },
    voltea: (T, s, x) => { ruido(T, 0, .035, { v: .04, f: 2500, eco: 0 });
      if (x === 'v') campana(T, .01, 784 * st([0, 2, 4, 7, 9][s]), .07, .55);
      else if (x === 'a') marimba(T, .01, 523 * st([0, 2, 4, 7, 9][s]), .08);
      else tok(T, .01, 240, .07); },
    mal: T => voz(T, 0, 150, .18, { tipo: 'square', v: .04, filtro: 700, eco: 0 }),
    gana: T => fanfarria(T, { raiz: 349.2, tipo: 'triangle', brillo: campana }),
  },
};
function sonar(t, k = 0, x) {
  if (VIBRA[t]) vibrar(VIBRA[t]);
  if (!conSonido()) return;
  try {
    const ac = audio(); if (!ac) return; const T = ac.currentTime + .01, s = Math.min(k, 8);
    const propio = PALETAJ[temaJ] && PALETAJ[temaJ][t]; if (propio) return propio(T, s, x);
    if (t === 'tic') { voz(T, 0, 1900, .035, { tipo: 'sine', v: .05, f2: 1200, eco: .1 }); ruido(T, 0, .02, { v: .03, tipo: 'highpass', f: 5000, eco: 0 }); }
    else if (t === 'pon') { golpe(T, 0, .16, 170); voz(T, 0, 520 * st(s), .16, { v: .1, f2: 400 * st(s) }); voz(T, 0, 1040 * st(s), .08, { tipo: 'sine', v: .03 }); }
    else if (t === 'ok') { golpe(T, 0, .12); [0, 7, 12].forEach((n, i) => voz(T, i * .055, 784 * st(n), .3, { v: .07, eco: .45 })); ruido(T, .1, .25, { v: .025, tipo: 'highpass', f: 7000, eco: .5 }); }
    else if (t === 'combo') {
      const base = 392 * st(s * 2), n = [0, 4, 7, 12, 16, 19].slice(0, 4 + Math.min(2, s));
      golpe(T, 0, .22); if (s >= 2) golpe(T, .2, .18);
      ruido(T, 0, .35, { v: .05 + s * .006, f: 600, f2: 5000, q: 1.5, eco: .3 });
      n.forEach((x, i) => { voz(T, .03 + i * .05, base * st(x), .22 + (i === n.length - 1 ? .35 : 0), { tipo: 'sawtooth', v: .045, filtro: 2600, filtro2: 900, det: 9, eco: .4 }); voz(T, .03 + i * .05, base * st(x + 12), .18, { tipo: 'sine', v: .03 }); });
      if (s >= 3) ruido(T, .25, .6, { v: .035, tipo: 'highpass', f: 6000, eco: .6 });
    }
    else if (t === 'mal') { golpe(T, 0, .2, 110); voz(T, 0, 180, .22, { tipo: 'sawtooth', v: .06, f2: 95, filtro: 900, filtro2: 300, det: 14, eco: .1 }); ruido(T, 0, .1, { v: .04, f: 400, eco: 0 }); }
    else if (t === 'gana') fanfarria(T);
    else if (t === 'pierde') { [0, -1, -2, -4].forEach((n, i) => voz(T, i * .28, 392 * st(n), i === 3 ? .8 : .26, { tipo: 'sawtooth', v: .05, filtro: 500, filtro2: i === 3 ? 250 : 1400, det: 8, ataque: .03, eco: .3 })); golpe(T, .84, .2, 90); }
    else if (t === 'sube') { ruido(T, 0, .5, { v: .05, f: 300, f2: 6000, q: 2, eco: .3 }); [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => voz(T, .05 + i * .05, 392 * st(n), .3, { tipo: 'square', v: .025, filtro: 3500, eco: .5 })); golpe(T, .42, .24); [12, 16, 19, 24].forEach(n => voz(T, .42, 392 * st(n), 1, { v: .04, eco: .6 })); }
    else if (t === 'agua') { voz(T, 0, 280, .12, { tipo: 'sine', v: .12, f2: 1100, eco: .3 }); voz(T, .09, 420, .1, { tipo: 'sine', v: .09, f2: 1500, eco: .3 }); ruido(T, .02, .3, { v: .04, f: 1800, f2: 700, q: 3, eco: .4 }); }
    else if (t === 'jugo') { voz(T, 0, 110, .35, { tipo: 'sawtooth', v: .04, f2: 330, filtro: 600, filtro2: 2400, det: 25, eco: .1 }); ruido(T, 0, .35, { v: .03, f: 900, f2: 3000, q: 2, eco: 0 }); voz(T, .33, 1046, .4, { v: .08, eco: .6 }); voz(T, .33, 1568, .3, { tipo: 'sine', v: .04, eco: .6 }); }
    else if (t === 'voltea') { ruido(T, 0, .04, { v: .05, f: 3000, eco: 0 }); voz(T, .01, 523 * st(s * 2), .12, { v: .07, f2: 660 * st(s * 2), eco: .3 }); }
    else if (t === 'vuela') ruido(T, 0, .22, { v: .05, f: 500, f2: 2600, q: 2, eco: .2 });
    else if (t === 'alerta') { [0, .16].forEach(at => voz(T, at, 880, .12, { tipo: 'square', v: .03, filtro: 2500, eco: .2 })); golpe(T, 0, .18, 120); }
    else if (t === 'cuenta') voz(T, 0, 1200 * st(s * 2), .03, { tipo: 'sine', v: .022, eco: 0, ataque: .002 });
    else if (t === 'latido') { golpe(T, 0, .3, 90); golpe(T, .18, .22, 80); }
    else if (t === 'inicio') { golpe(T, 0, .15); [0, 7].forEach((n, i) => voz(T, i * .1, 523 * st(n), .2, { v: .06, eco: .4 })); }
  } catch (e) { fallo(e); }
}
/* Tensión: nada de música de fondo. Un aviso cuando la partida se complica y un latido corto en el momento crítico, que se va solo. */
const tensoJ = (() => {
  let nivel = 0, avisado = false, latiendo = false, tms = [];
  const callar = () => { tms.forEach(clearTimeout); tms = []; };
  return {
    fijar(x) { x = Math.max(0, Math.min(1, x || 0));
      if (x > .85 && !latiendo) { latiendo = avisado = true; callar(); for (let i = 0; i < 4; i++) tms.push(setTimeout(() => sonar('latido'), 380 + i * 760)); }
      else if (x > .6 && !avisado && nivel <= .6) { avisado = true; sonar('alerta'); }
      if (x < .7) { latiendo = false; callar(); } if (x < .4) avisado = false;
      nivel = x; },
    calma() { nivel = 0; avisado = latiendo = false; callar(); },
  };
})();

/* Estilos de la capa de diversión: van con este archivo para que la portada no cambie. */
(() => { if (document.getElementById('jFun')) return; const st = document.createElement('style'); st.id = 'jFun'; st.textContent = `.j-fx{position:fixed;inset:0;pointer-events:none;z-index:310;overflow:hidden}
.j-cab-d{display:flex;gap:8px}
.jc.aj-jc{grid-column:1/-1;flex-direction:row;align-items:center;gap:14px;background:linear-gradient(135deg,color-mix(in srgb,#e8c48a 16%,var(--card)),var(--card) 70%)}
.jc.aj-jc .aj-ic{width:52px;height:52px;flex:none;font-size:34px;font-family:inherit;color:#e8c48a;background:repeating-conic-gradient(color-mix(in srgb,#e8c48a 22%,transparent) 0 25%,transparent 0 50%) 0 0/26px 26px}
.aj-jc-t{display:flex;flex-direction:column;gap:4px;min-width:0}.aj-jc-t b{margin-top:0!important}
.aj-nuevo{font-style:normal;font-size:10px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:2px 6px;border-radius:999px;background:#e8c48a;color:#1a1206;vertical-align:2px;margin-left:4px}
.j-arte-ajedrez{color:#e8c48a}
.j-fx i{position:absolute;border-radius:50%;will-change:transform,opacity}
.j-flota{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font-weight:900;font-size:20px;letter-spacing:-.01em;color:#fff;-webkit-text-stroke:.5px rgba(0,0,0,.25);text-shadow:0 2px 0 rgba(0,0,0,.25),0 4px 16px rgba(0,0,0,.45);animation:jFlota 1.25s cubic-bezier(.2,.9,.3,1) forwards}
.j-flota.grande{font-size:30px;background:linear-gradient(135deg,#ffe066,#ffb020 45%,#ff7ac6);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:0;text-shadow:none;filter:drop-shadow(0 3px 0 rgba(0,0,0,.25)) drop-shadow(0 6px 14px rgba(0,0,0,.35))}
.j-flota.xp{font-family:var(--mono);font-size:16px;color:var(--a1);text-shadow:0 2px 10px rgba(0,0,0,.35)}
@keyframes jFlota{0%{opacity:0;transform:translate(-50%,-30%) scale(.4)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}30%{transform:translate(-50%,-55%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-150%) scale(.95)}}
.confeti i.cb{width:8px;height:12px;animation:jEstalla ease-out forwards}
@keyframes jEstalla{0%{transform:translate(-50%,-50%) scale(.3) rotate(0)}30%{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1) rotate(calc(var(--r) * .4))}100%{transform:translate(calc(-50% + var(--x) * 1.25),calc(-50% + var(--y) + 70vh)) scale(.9) rotate(var(--r));opacity:.2}}
/* Final con medalla: rayos que giran y brillo */
.med-w{position:relative;width:150px;height:118px;margin:-6px auto 2px;display:grid;place-items:center}
.med-w .medalla{position:relative;z-index:1;margin:0;overflow:hidden}
.med-w .medalla::after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.75) 50%,transparent 65%);transform:translateX(-120%);animation:jBrilloM 2.6s ease .9s infinite}
@keyframes jBrilloM{0%{transform:translateX(-120%)}35%,100%{transform:translateX(120%)}}
.rayos{position:absolute;inset:-26px;border-radius:50%;background:repeating-conic-gradient(color-mix(in srgb,var(--m) 42%,transparent) 0 9deg,transparent 9deg 24deg);-webkit-mask:radial-gradient(circle,#000 22%,transparent 68%);mask:radial-gradient(circle,#000 22%,transparent 68%);animation:jRayos 9s linear infinite,rotaIn .6s ease}
@keyframes jRayos{to{transform:rotate(360deg)}}
.j-fin-c{animation:jFinIn .5s cubic-bezier(.34,1.56,.64,1)}
@keyframes jFinIn{from{transform:scale(.7) translateY(30px);opacity:0}}
.j-fin-c>*{animation:jSube .45s cubic-bezier(.34,1.56,.64,1) backwards}
.j-fin-c>:nth-child(2){animation-delay:.08s}.j-fin-c>:nth-child(3){animation-delay:.16s}.j-fin-c>:nth-child(4){animation-delay:.24s}.j-fin-c>:nth-child(5){animation-delay:.32s}.j-fin-c>:nth-child(6){animation-delay:.4s}.j-fin-c>:nth-child(n+7){animation-delay:.48s}
@keyframes jSube{from{opacity:0;transform:translateY(14px) scale(.9)}}
.j-fin-c .score{background:linear-gradient(135deg,var(--a1),var(--a3));-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:700}
/* Menús: títulos de juego, no de noticia */
.j-intro h3,.j-ay-c h3,#jx .jx-big h3{font-family:inherit!important;font-weight:850!important;letter-spacing:-.025em}
.j-intro h3{font-size:30px;line-height:1.08}
.j-fin:has(.jf){display:flex;flex-direction:column;align-items:center;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:0}
.j-fin-c.jf{position:relative;margin:auto 0;flex-shrink:0;overflow:hidden;overflow:clip;padding-top:20px;border-color:color-mix(in srgb,var(--t) 40%,var(--line));box-shadow:0 24px 60px -24px color-mix(in srgb,var(--t) 55%,#000)}
.j-fin-c.jf::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 55% at 50% 0,color-mix(in srgb,var(--t) 28%,transparent),transparent 70%)}
.jf>*{position:relative}
.jf>.acc2{position:sticky;bottom:0;z-index:3;margin:14px -20px -22px;padding:14px 20px 20px;background:linear-gradient(to bottom,transparent,var(--card) 42%),linear-gradient(to bottom,transparent,var(--bg) 42%)}
@media (max-height:780px){.jf .med-w{height:96px;margin-top:-18px}.jf .med-w .medalla{scale:.82}.jf-ic{width:64px;height:64px;font-size:34px}.jf .score{font-size:50px}.jf-ver{font-size:26px}.jf-rec,.jf-st,.jf-esc,.jf-xp,.jf-reto{margin-top:9px}.jf-st>div{padding:7px 4px 5px}}
.jf .med-w{margin-top:-14px}
.jf-ic{width:76px;height:76px;margin:0 auto 8px;border-radius:24px;display:grid;place-items:center;font-size:40px;background:color-mix(in srgb,var(--t) 24%,var(--card2));box-shadow:0 6px 0 color-mix(in srgb,var(--t) 42%,#000),0 16px 30px -12px var(--t);animation:jfIc .7s cubic-bezier(.34,1.56,.64,1) .1s backwards}
.jf-ic.triste{filter:saturate(.35) brightness(.85);box-shadow:0 6px 0 rgba(0,0,0,.35)}
@keyframes jfIc{from{transform:scale(.3) rotate(-20deg);opacity:0}}
.jf-ver{font-family:var(--sans);font-size:30px;font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:0 0 4px;background:linear-gradient(135deg,var(--text) 20%,var(--t));-webkit-background-clip:text;background-clip:text;color:transparent}
.jf-ver.perdio{background:none;color:var(--text)}
.jf .score{font-size:64px;margin:2px 0}
.jf-rec{margin:12px 0 4px;padding:12px 14px 10px;border-radius:16px;background:var(--card2);text-align:left}
.jf-rec p{margin:8px 0 0;font-size:13px;line-height:1.35;color:var(--muted)}.jf-rec b{color:var(--text)}
.jf-rec.nuevo{background:linear-gradient(135deg,color-mix(in srgb,#ffb020 26%,var(--card2)),color-mix(in srgb,#ff4757 18%,var(--card2)))}
.jf-bar{position:relative;height:10px;border-radius:99px;background:color-mix(in srgb,var(--line) 80%,transparent)}
.jf-bar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--t),color-mix(in srgb,var(--t) 45%,#fff));box-shadow:0 0 14px -2px var(--t);transition:width 1.2s cubic-bezier(.22,1,.36,1)}
.jf-bar em{position:absolute;top:50%;transform:translate(-70%,-55%);font-style:normal;font-size:18px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4))}
.jf-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px;margin:12px 0 4px}
.jf-seguir{margin:14px 0 6px;text-align:left}
.jf-seguir>small{display:block;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 8px 2px}
.jf-seguir>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.jf-op{display:flex;align-items:center;gap:11px;min-height:64px;padding:11px 13px;border-radius:18px;text-align:left;cursor:pointer;color:var(--text);font:inherit;-webkit-tap-highlight-color:transparent;transition:transform .14s;
  border:1.5px solid color-mix(in srgb,var(--k) 55%,var(--line));background:color-mix(in srgb,var(--k) 12%,var(--card))}
.jf-op.pri{border-color:var(--k);background:linear-gradient(145deg,color-mix(in srgb,var(--k) 34%,var(--card)),color-mix(in srgb,var(--k) 14%,var(--card)));box-shadow:0 12px 26px -14px var(--k)}
.jf-op:active{transform:scale(.97)}
.jf-op-ic{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:#fff;background:var(--k)}
.jf-op-ic svg{width:20px;height:20px}
.jf-op-tx{min-width:0;display:flex;flex-direction:column;gap:2px}
.jf-op-tx b{font-size:15.5px;font-weight:850;line-height:1.15}
.jf-op-tx em{font-style:normal;font-size:12px;color:var(--muted);line-height:1.25}
.jf-st>div{background:var(--card2);border-radius:14px;padding:9px 4px 7px;display:flex;flex-direction:column;align-items:center;gap:1px}
.jf-st span{font-size:18px;line-height:1.2}.jf-st b{font-family:var(--mono);font-size:19px;letter-spacing:-.03em}.jf-st small{font-size:11px;color:var(--muted)}
.jf-esc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:14px 0 6px;position:relative}
.jf-md{display:flex;flex-direction:column;align-items:center;gap:3px;position:relative;padding:0 2px}
.jf-md b{font-size:12px;font-weight:800;color:var(--muted);margin-top:4px}.jf-md small{font-size:11px;line-height:1.25;color:var(--faint)}
.jf-md.si b{color:var(--m)}.jf-md.si small{color:var(--muted)}
.jf-md.jf-prox b{color:var(--m)}.jf-md.jf-prox small{color:var(--text)}.jf-md.jf-prox span{border-color:var(--m)}
.jf-esc span{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:15px;color:var(--faint);background:var(--card2);border:2px dashed var(--line)}
.jf-esc span.si{background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.55),transparent 45%),var(--m);color:rgba(0,0,0,.5);border:0;box-shadow:0 3px 0 color-mix(in srgb,var(--m) 55%,#000)}
.jf-esc span.esta{transform:scale(1.22);animation:jfEsta .6s cubic-bezier(.34,1.56,.64,1) 1.1s backwards}
@keyframes jfEsta{from{transform:scale(.4)}}
.jf-sig{font-size:13px;color:var(--muted)}
.jf-xp{margin:14px 0 2px;text-align:left}
.jf-xp-t{display:flex;align-items:baseline;gap:8px;font-size:12px;margin-bottom:6px}.jf-xp-t .faint{margin-left:auto}.jf-niv{font-weight:800}.jf .jf-xp .xp-g{margin:0}
.jf-xp .jf-bar{--t:var(--a1);height:8px}
.jf-reto{display:flex;gap:12px;align-items:center;text-align:left;margin:14px 0 0;padding:11px 14px;border-radius:16px;border:1.5px dashed color-mix(in srgb,var(--t) 60%,var(--line));background:color-mix(in srgb,var(--t) 9%,transparent)}
.jf-reto>span{font-size:26px;animation:jBob 2s ease-in-out infinite}
.jf-reto small{display:block;font-size:10.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.07em}.jf-reto b{font-size:14.5px;line-height:1.3}
.j-arte{display:flex;justify-content:center;align-items:flex-end;gap:6px;height:84px;margin:6px 0 10px;font-size:58px;line-height:1;filter:drop-shadow(0 8px 14px rgba(0,0,0,.3));animation:jBob 2.8s ease-in-out infinite}
.j-arte span{display:inline-block;animation:jBob 2.4s ease-in-out infinite}.j-arte span:nth-child(2){font-size:70px;animation-delay:-.8s}.j-arte span:nth-child(3){animation-delay:-1.6s}
.j-arte-fruteria{animation:none}
.j-arte-c4{display:grid;grid-template-columns:repeat(2,34px);gap:6px;justify-content:center;align-content:center;padding:10px;width:max-content;margin:6px auto 12px;height:auto;border-radius:16px;background:linear-gradient(160deg,#2a56d6,#13235a);box-shadow:0 10px 24px -8px rgba(19,35,90,.8)}
.j-arte-c4 i{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#9cf5dc,#34e0b4 60%,#1a9c7c);animation:jCaeArte 2.8s cubic-bezier(.34,1.56,.64,1) infinite backwards}
.j-arte-c4 i:nth-child(2),.j-arte-c4 i:nth-child(3){background:radial-gradient(circle at 35% 30%,#ffb0b8,#ff4757 60%,#b3202f)}
.j-arte-c4 i:nth-child(1){animation-delay:.1s}.j-arte-c4 i:nth-child(2){animation-delay:.35s}.j-arte-c4 i:nth-child(3){animation-delay:.6s}.j-arte-c4 i:nth-child(4){animation-delay:.85s}
@keyframes jCaeArte{0%{transform:translateY(-60px);opacity:0}18%,80%{transform:none;opacity:1}100%{opacity:0}}
@keyframes jBob{50%{transform:translateY(-7px) rotate(-3deg)}}
.sd-niv{flex-wrap:wrap;gap:10px}
.sd-niv .btn{min-width:92px;justify-content:center;flex-direction:column;padding:12px 16px;border-radius:16px;font-weight:800;border:0;color:#fff;box-shadow:0 5px 0 rgba(0,0,0,.28),0 10px 18px -8px rgba(0,0,0,.5);transition:transform .12s,box-shadow .12s}
.sd-niv .btn:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.28)}
.sd-niv .btn small{color:inherit}
.sd-niv [data-n=facil]{background:linear-gradient(180deg,#3ee6a8,#17a774)}
.sd-niv [data-n=medio],.sd-niv [data-n=normal]{background:linear-gradient(180deg,#5cc8ff,#2a7fe0)}
.sd-niv [data-n=dificil]{background:linear-gradient(180deg,#ff8a7a,#e8384f)}
.sd-niv [data-n=experto],.sd-niv [data-n=imposible]{background:linear-gradient(180deg,#b996ff,#7b4fe0)}
/* Portada de juegos con más color */
.jx-big{position:relative;overflow:hidden}
.jx-arte{position:absolute;right:14px;top:14px;display:grid;grid-template-columns:repeat(3,15px);gap:3px;transform:rotate(8deg);opacity:.95}
.jx-arte i{width:15px;height:15px;border-radius:4px;background:color-mix(in srgb,var(--text) 8%,transparent)}
.jx-arte i[class]{background:var(--k);box-shadow:inset 0 -3px 0 rgba(0,0,0,.2);animation:jBloque 3.2s ease-in-out infinite}
.jx-arte i:nth-child(odd)[class]{animation-delay:-1.2s}
@keyframes jBloque{0%,70%,100%{transform:none}80%{transform:scale(1.18)}}
.jd{position:relative;overflow:hidden}
.jd-ic{position:absolute;right:-6px;bottom:-10px;font-size:52px;opacity:.9;transform:rotate(-12deg);filter:drop-shadow(0 6px 10px rgba(0,0,0,.25));transition:transform .3s cubic-bezier(.34,1.56,.64,1)}
.jd:hover .jd-ic,.jd:active .jd-ic{transform:rotate(0) scale(1.1)}
.jd[data-a=sudoku]{background:linear-gradient(150deg,color-mix(in srgb,#a07cff 22%,var(--card)),var(--card) 70%)}
.jd[data-a=palabra]{background:linear-gradient(150deg,color-mix(in srgb,#ffb020 22%,var(--card)),var(--card) 70%)}
.jc[data-a]{background:linear-gradient(160deg,color-mix(in srgb,var(--jt,#4cc3ff) 18%,var(--card)),var(--card) 75%)}
.jc[data-a] .ic{background:color-mix(in srgb,var(--jt,#4cc3ff) 26%,var(--card2));color:var(--jt,#4cc3ff);transition:transform .3s cubic-bezier(.34,1.56,.64,1)}
.jc[data-a]:hover .ic,.jc[data-a]:active .ic{transform:scale(1.12) rotate(-6deg)}
.jc[data-a=acueductol]{--jt:#4cc3ff}.jc[data-a=fruterial]{--jt:#ff7ac6}.jc[data-a=c4]{--jt:#34e0b4}.jc[data-a=sudokul]{--jt:#a07cff}
.j-niv{box-shadow:0 4px 0 color-mix(in srgb,var(--a1) 45%,#000),0 8px 18px -6px color-mix(in srgb,var(--a1) 60%,transparent)}
.j-xp-b i{position:relative;overflow:hidden}
.j-xp-b i::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.55) 50%,transparent 70%);transform:translateX(-100%);animation:jBarre 2.8s ease 1s infinite}
@keyframes jBarre{0%{transform:translateX(-100%)}40%,100%{transform:translateX(100%)}}
/* Tableros más vivos */
.bq-tab{background:linear-gradient(160deg,color-mix(in srgb,#4cc3ff 14%,var(--card2)),color-mix(in srgb,#a07cff 12%,var(--card2)));box-shadow:inset 0 2px 10px rgba(0,0,0,.25),0 12px 30px -14px rgba(0,0,0,.6)}
.bq-tab i[class*=c]{background:var(--k);box-shadow:inset 0 -4px 0 rgba(0,0,0,.22),inset 0 3px 0 rgba(255,255,255,.28)}
.bq-pz i[class*=c]{box-shadow:inset 0 -3px 0 rgba(0,0,0,.22),inset 0 2px 0 rgba(255,255,255,.28)}
.bq-hud b{font-weight:800}
.ac-t{background:linear-gradient(160deg,color-mix(in srgb,#4cc3ff 16%,var(--card2)),color-mix(in srgb,#34e0b4 10%,var(--card2)));box-shadow:inset 0 2px 10px rgba(0,0,0,.22)}
.ac-p{transition:transform .34s cubic-bezier(.34,1.56,.64,1),scale .1s}
.ac-c.agua{background:color-mix(in srgb,#4cc3ff 12%,transparent)}
.ac-t.lleno{animation:jLleno 1s ease 1}
@keyframes jLleno{40%{box-shadow:0 0 0 4px #7fe8ff,0 0 40px #4cc3ff}}
.c4-t{background:linear-gradient(160deg,#2a56d6,#13235a);box-shadow:0 14px 30px -12px rgba(19,35,90,.9),inset 0 2px 0 rgba(255,255,255,.15)}
.c4-t i{transition:box-shadow .15s}
.c4-t i.mira:not(.p1):not(.p2){box-shadow:inset 0 3px 6px rgba(0,0,0,.5),0 0 0 2px rgba(255,255,255,.22)}
.c4-t i.cae{animation:jCaeC .55s cubic-bezier(.3,0,.6,1)}
@keyframes jCaeC{0%{transform:translateY(calc(var(--d) * -112%))}62%{transform:none}78%{transform:translateY(-14%)}90%{transform:none}95%{transform:translateY(-4%)}100%{transform:none}}
.c4-msg.piensa{animation:none}
.c4-msg.piensa::after{content:"";display:inline-block;width:1.4em;text-align:left;animation:jPuntos 1s steps(4) infinite}
@keyframes jPuntos{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
.fr-mesa{border-radius:22px;background:linear-gradient(180deg,transparent 60%,color-mix(in srgb,#ffb020 10%,transparent))}
.fr-v.sel{transform:translateY(-14px);box-shadow:0 12px 20px -10px color-mix(in srgb,var(--accent) 70%,transparent)}
.fr-v.sel .fr-p:last-child{animation:jAlza .5s ease-in-out infinite alternate}
@keyframes jAlza{to{transform:translateY(-6px)}}
.sd-t button.sel,.sd-t button.on{transition:background .15s,transform .15s}
.pl-c{transition:border-color .12s}
/* Palabra viva (v68): fila activa, cursor, volteo con perspectiva, botón Enviar grande */
.juego:has(>.pl){padding-top:4px}
/* Bloques: el tablero se encoge en pantallas bajas para que la bandeja de fichas quede lejos del borde inferior (zona de gestos del sistema) */
.juego:has(>.bq){padding-top:4px;justify-content:flex-start}
.hoja-c:has(.bq){padding-bottom:calc(14px + env(safe-area-inset-bottom,0px));overscroll-behavior:none}
.bq .bq-tab,.bq .bq-bandeja{width:min(100%,420px,var(--bqw,420px))}
.bq .bq-bandeja{height:100px;margin-top:10px;padding:0 6px}
.bq .bq-nuevo{margin-top:4px}
.bq .j-cab{margin-bottom:4px}
/* Puntos, medalla y récord en una sola fila */
.bq .bq-hud{position:relative;gap:10px;margin-bottom:8px;max-width:420px}
.bq .bq-hud>div:not(.bq-combo):not(.bq-meta){min-width:58px}
.bq .bq-hud small{font-size:10.5px}.bq .bq-hud b{font-size:19px}
.bq .bq-hud .bq-meta{display:block;flex:1;width:auto;margin:0;height:24px}
.bq .bq-hud .bq-meta span{font-size:12px;line-height:24px}
.bq .bq-hud .bq-meta b{font-family:inherit;font-size:12px;font-weight:700}
.bq .bq-combo{position:absolute;left:0;right:0;top:100%;text-align:center;pointer-events:none;z-index:3;text-shadow:0 2px 8px rgba(0,0,0,.6)}
/* Rival fantasma compacto: título en una línea y las dos barras lado a lado */
.bq .lg-rv{width:100%;max-width:420px;margin:0 0 8px;padding:6px 10px;gap:4px 12px;font-size:12px;grid-template-columns:1fr 1fr}
.bq .lg-rv{text-align:left}
.bq .lg-rv-t{grid-column:1/-1;flex-wrap:nowrap}
.bq .lg-rv-t>span:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bq .lg-rv-t>span+span{white-space:nowrap}.bq .lg-rv-t small{display:none}
.bq .lg-rv-l{grid-template-columns:minmax(0,52px) 1fr auto;gap:6px;font-size:11px}
.bq .lg-rv-l em{font-size:10.5px}.bq .lg-rv-b{height:6px}
.bq .lg-rv-x{width:20px;height:20px;flex:none}
/* mientras se arrastra una ficha, la página no se mueve ni toma el gesto */
.hoja-c.bq-quieta{overflow:hidden;touch-action:none}
body.bq-quieta{overscroll-behavior:none;touch-action:none}
.pl{gap:12px}
.pl .pl-c{width:min(13vw,54px,6.6dvh);height:min(13vw,54px,6.6dvh);font-size:min(7vw,27px,3.5dvh);font-weight:800}
.pl .pl-f.act .pl-c{border-color:color-mix(in srgb,var(--a1) 28%,var(--line))}
.pl .pl-c.llena{border-color:var(--a1);background:color-mix(in srgb,var(--a1) 9%,transparent);box-shadow:0 6px 16px -10px var(--a1)}
.pl .pl-c.cur{animation:plCur 1.1s ease-in-out infinite}
@keyframes plCur{50%{border-color:var(--a1);box-shadow:0 0 14px -3px var(--a1)}}
.pl .pl-f.ultima .pl-c:not(.llena){border-color:color-mix(in srgb,#ff4757 60%,var(--line))}
.pl .pl-c.gira{animation:plGira .5s ease backwards}
@keyframes plGira{0%{transform:perspective(260px) rotateX(0)}50%{transform:perspective(260px) rotateX(90deg) scale(1.06)}100%{transform:perspective(260px) rotateX(0)}}
.pl .pl-c.e-v{box-shadow:0 0 18px -5px #34e0b4}
.pl .pl-t{gap:5px}
.pl .pl-t button{height:min(50px,6.1dvh);font-weight:700}
.pl .pl-t .pl-envf{margin-top:5px}
.pl .pl-t .pl-env{flex:1;max-width:none;height:56px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:18px;font-weight:850;letter-spacing:.01em;color:#04121a;background:linear-gradient(135deg,#34e0b4,#4cc3ff);box-shadow:0 4px 0 color-mix(in srgb,#34e0b4 40%,#000),0 12px 26px -14px #34e0b4;opacity:.7;transition:opacity .2s}
.pl .pl-t .pl-env small{font-size:12.5px;font-weight:700;opacity:.7}
.pl .pl-t .pl-env i{font-style:normal;font-size:19px}
.pl .pl-t .pl-env.listo{opacity:1;animation:plListo 1.3s ease-in-out infinite}
@keyframes plListo{50%{box-shadow:0 4px 0 color-mix(in srgb,#34e0b4 40%,#000),0 0 0 6px color-mix(in srgb,#34e0b4 28%,transparent),0 14px 30px -10px #34e0b4}}
.pl-sol{justify-content:center;margin:6px 0 4px}
/* Resumen de fin sobre toda la hoja, compacto para que quepa en el celular (v68) */
.hoja>.j-fin.j-fin-h{position:absolute;inset:auto 0 0;z-index:25;border-radius:0;padding:12px 14px 0;display:flex;flex-direction:column;align-items:center;overflow-y:auto;overflow-x:hidden}
.jf .med-w{height:90px;margin-top:-16px}.jf .med-w .medalla{scale:.78}
.jf .score{font-size:50px;line-height:1.05}
.jf-ver{font-size:27px}
.jf-st>div{flex-direction:row;flex-wrap:wrap;justify-content:center;column-gap:5px;padding:8px 4px 6px}
.jf-st small{flex-basis:100%;text-align:center}.jf-st span{font-size:16px}
.jf-esc{margin:10px 0 2px}.jf-esc span{width:26px;height:26px;font-size:12px}
.jf-sig:not(.max){display:none}
.jf-xp{margin-top:10px}
.jf-reto{margin-top:10px;padding:8px 12px}.jf-reto>span{font-size:22px}.jf-reto b{font-size:13.5px}
.jf .lg-fin{margin:10px 0 0;padding:10px;gap:8px;grid-template-columns:1fr 1fr}
.jf .lg-fin>:not(.btn){grid-column:1/-1}
.jf .lg-fin .btn{font-size:13px;padding:9px 8px;min-height:0}
.jf .lg-fin .btn:only-of-type,.jf .lg-fin .btn.pri{grid-column:1/-1}
.pl-c.e-v,.pl-c.e-a,.pl-c.e-n{transition:background .1s}
/* Portada de juegos: una sola vista viva (v67) */
.jg-hero{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;text-align:left;margin-top:12px;padding:18px 18px 16px;min-height:184px;border-radius:26px;border:0;color:#fff;overflow:hidden;background:radial-gradient(120% 90% at 100% 0,rgba(255,255,255,.28),transparent 55%),linear-gradient(150deg,var(--k),var(--k2));box-shadow:0 18px 34px -18px var(--k),inset 0 1px 0 rgba(255,255,255,.35)}
.jg-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.28) 50%,transparent 65%);transform:translateX(-120%);animation:jgBrillo 4.5s ease-in-out 1s infinite;pointer-events:none}
@keyframes jgBrillo{0%,70%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
.jg-hero-art{position:absolute;right:14px;top:16px;transform:scale(1.55) rotate(6deg);transform-origin:top right;animation:jgFlota 3.2s ease-in-out infinite;filter:drop-shadow(0 10px 14px rgba(0,0,0,.3))}
@keyframes jgFlota{50%{translate:0 -6px}}
.jg-hero-tag{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 9px;border-radius:999px;background:rgba(0,0,0,.22);margin-bottom:6px}
.jg-hero b{font-size:32px;font-weight:850;letter-spacing:-.03em;line-height:1.05;text-shadow:0 2px 12px rgba(0,0,0,.2)}
.jg-hero small{font-size:14px;opacity:.92;max-width:62%}
.jg-hero-pie{display:flex;align-items:center;justify-content:space-between;width:100%;margin-top:auto;padding-top:14px;gap:10px}
.jg-play{display:inline-flex;align-items:center;gap:6px;padding:11px 20px;border-radius:999px;background:#fff;color:#141414;font-weight:850;font-size:16px;box-shadow:0 6px 0 rgba(0,0,0,.22);animation:jgLate 2.4s ease-in-out infinite}
@keyframes jgLate{0%,80%,100%{scale:1}88%{scale:1.07}}
.jg-dots{display:flex;gap:5px}.jg-dots i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.3);box-shadow:inset 0 0 0 2px rgba(255,255,255,.55)}.jg-dots i.ok{background:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.35)}
.jg-gente{font-size:12px;font-weight:700;opacity:.95}.jg-gente:empty{display:none}
.jg-hero .jg-gente{margin-top:8px;padding:3px 9px;border-radius:999px;background:rgba(0,0,0,.2)}
.jg-retos{margin-top:12px;padding:12px 12px 10px;border-radius:20px;background:var(--card);border:1px solid var(--line)}
.jg-retos-t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:13px;margin:0 2px 8px}.jg-retos-t span{color:var(--muted);font-size:12px}
.jg-retos-l{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -12px;padding:0 12px 2px}.jg-retos-l::-webkit-scrollbar{display:none}
.jg-reto{flex:0 0 72%;display:flex;align-items:center;gap:9px;text-align:left;padding:10px 12px;border-radius:14px;background:var(--card2);border:1px solid var(--line);color:var(--text);font-size:13.5px;line-height:1.3}
.jg-reto .chk{flex:none;width:22px;height:22px;border-radius:7px;border:2px solid var(--line);display:grid;place-items:center;font-weight:900;font-size:12px}
.jg-reto.ok{opacity:.65}.jg-reto.ok .chk{background:var(--a1);border-color:var(--a1);color:#04121a}.jg-reto.ok span:last-child{text-decoration:line-through}
.jg-fil{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:16px -2px 0;padding:2px}.jg-fil::-webkit-scrollbar{display:none}
.jg-fil button{flex:none;padding:8px 14px;border-radius:999px;font-size:13.5px;font-weight:700;white-space:nowrap;color:var(--text);background:rgb(148 163 190 / .12);box-shadow:inset 0 0 0 1px rgb(148 163 190 / .28);transition:background .2s,color .2s}
.jg-fil button.on{background:var(--text);color:var(--bg);box-shadow:none}
.jg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
.jg-grid>[hidden]{display:none!important}
.jgc{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;min-height:156px;padding:12px 12px 12px;border-radius:22px;border:0;color:#fff;overflow:hidden;background:radial-gradient(110% 80% at 100% 0,rgba(255,255,255,.25),transparent 60%),linear-gradient(155deg,var(--k),var(--k2));box-shadow:0 12px 24px -16px var(--k),inset 0 1px 0 rgba(255,255,255,.3)}
.jgc.ancho{grid-column:1/-1;min-height:120px}
.jg-art{display:block;height:58px;margin:2px 0 8px;transition:transform .35s cubic-bezier(.34,1.56,.64,1);filter:drop-shadow(0 6px 10px rgba(0,0,0,.25))}
.jgc.ancho .jg-art{position:absolute;right:14px;top:50%;margin:0;transform:translateY(-50%) scale(1.35) rotate(8deg)}
.jgc:active .jg-art{transform:scale(1.12) rotate(-6deg)}
.jgc b{font-size:17px;font-weight:850;letter-spacing:-.02em;line-height:1.15;margin-top:auto}
.jgc small{font-size:12.5px;line-height:1.3;opacity:.9}
.jgc.ancho b{font-size:22px;margin-top:22px}.jgc.ancho small{max-width:62%}
.jgc .jg-gente{margin-top:4px;font-size:11.5px;padding:2px 8px;border-radius:999px;background:rgba(0,0,0,.2)}
.jg-tags{position:absolute;top:10px;right:10px;display:flex;gap:4px}
.jgc.ancho .jg-tags{left:12px;right:auto}
.jg-tag{font-style:normal;font-size:10.5px;font-weight:850;letter-spacing:.05em;text-transform:uppercase;padding:4px 8px;border-radius:999px;background:rgba(0,0,0,.25);color:#fff;white-space:nowrap}
.jg-tag.hoy{background:#fff;color:#141414}
.jg-tag.ok{background:rgba(255,255,255,.95);color:#0f7a55}
.jg-tag.nuevo{background:#ffe066;color:#3a2a00}
.jg-tag.vivo{display:inline-flex;align-items:center;gap:5px;background:rgba(0,0,0,.35)}
.jg-tag.vivo::before,.jg-pulso{content:"";width:7px;height:7px;border-radius:50%;background:#ff4d5e;box-shadow:0 0 0 0 rgba(255,77,94,.7);animation:jgPulso 1.4s ease-out infinite}
@keyframes jgPulso{70%{box-shadow:0 0 0 8px rgba(255,77,94,0)}100%{box-shadow:0 0 0 0 rgba(255,77,94,0)}}
.jgc.ok .jg-art{opacity:.75}
.jg-pl{display:flex;gap:4px}.jg-pl i{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:17px;background:rgba(255,255,255,.22);box-shadow:inset 0 0 0 2px rgba(255,255,255,.4)}
.jg-pl i.v{background:#2ec27e;box-shadow:none}.jg-pl i.a{background:#f5c211;box-shadow:none;color:#2a1d00}
.jg-sd{display:grid;grid-template-columns:repeat(3,17px);gap:2px;padding:4px;border-radius:10px;background:rgba(255,255,255,.92);width:max-content}.jg-sd i{width:17px;height:17px;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:12px;color:#3b2fb8;background:rgba(75,59,214,.1);border-radius:3px}
.jg-em{display:flex;align-items:flex-end;gap:2px;font-size:36px;line-height:1}.jg-em span:nth-child(2){font-size:44px}
.jg-aj{color:#fff;font-size:44px;text-shadow:0 3px 0 rgba(0,0,0,.25)}.jg-aj span:nth-child(2){font-size:50px}
.jg-c4{display:grid;grid-template-columns:repeat(2,22px);gap:4px;padding:7px;border-radius:12px;background:linear-gradient(160deg,#2a56d6,#13235a);width:max-content}.jg-c4 i{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#9cf5dc,#34e0b4 60%,#1a9c7c)}.jg-c4 i:nth-child(2),.jg-c4 i:nth-child(3){background:radial-gradient(circle at 35% 30%,#ffb0b8,#ff4757 60%,#b3202f)}
.jg-art .jx-arte,.jg-hero-art .jx-arte{position:static;transform:rotate(8deg)}
.jg-vivo{grid-column:1/-1;padding:14px;border-radius:22px;background:linear-gradient(135deg,color-mix(in srgb,#ff4d5e 22%,var(--card)),color-mix(in srgb,#34e0b4 14%,var(--card)));border:1px solid color-mix(in srgb,#ff4d5e 35%,var(--line))}
.jg-vivo-t{display:flex;align-items:center;gap:12px}.jg-vivo-t b{font-size:17px;font-weight:850}.jg-vivo-t small{display:block;font-size:12.5px;color:var(--muted)}
.jg-pulso{flex:none;width:12px;height:12px;margin:0 4px}
.jg-vivo-b{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.jg-vivo-b button{display:flex;align-items:center;justify-content:center;gap:8px;padding:12px 10px;border-radius:16px;background:var(--card2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:15px}
.jg-vivo-b button>span:first-child{font-size:22px;line-height:1}
.jg-vivo + .jgc, .jg-grid .lg-port{margin-top:0}
#jx>.lg-port{margin-top:14px}
@media (max-width:360px){.jg-hero b{font-size:27px}.jgc{min-height:146px}.jgc b{font-size:16px}}
@media (prefers-reduced-motion:reduce){.jg-hero::after,.jg-hero-art,.jg-play,.jg-tag.vivo::before,.jg-pulso{animation:none}}
@media (prefers-reduced-motion:reduce){.j-arte,.j-arte span,.j-arte-c4 i,.rayos,.jx-arte i,.j-xp-b i::after,.med-w .medalla::after,.fr-v.sel .fr-p:last-child{animation:none!important}.j-flota{animation:jFlotaQ 1.2s ease forwards}.j-fin-c,.j-fin-c>*,.jf-ic,.jf-reto>span,.jf-esc span{animation:none}.jf-bar i{transition:none}.pl .pl-c.cur,.pl .pl-t .pl-env.listo,.pl .pl-c.gira{animation:none}}
@keyframes jFlotaQ{0%,100%{opacity:0}20%,80%{opacity:1}}
[data-theme=light] .j-flota{color:#0b1020;-webkit-text-stroke:0;text-shadow:0 2px 10px rgba(255,255,255,.8)}
[data-theme=light] .j-flota.grande{background:linear-gradient(135deg,#ff9500,#ff3d7f);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 2px 6px rgba(255,255,255,.9))}
/* Enredo (v116): mesa con el color de la pista, fichas de madera clara que vuelan a su casilla */
.rv{gap:12px;width:100%;max-width:480px}
.rv .j-cab{max-width:none}
.rv-hud{display:flex;align-items:center;gap:10px;flex:1;justify-content:center;min-width:0}
.rv-prog{display:flex;gap:4px;width:min(150px,34vw)}
.rv-prog i{height:7px;border-radius:4px;background:color-mix(in srgb,var(--text) 12%,transparent);position:relative;overflow:hidden}
.rv-prog i.v{background:linear-gradient(90deg,#2ec27e,#5be3a0)}
.rv-prog i.a{background:linear-gradient(90deg,#f5a524,#ffd166)}
.rv-prog i.act{background:color-mix(in srgb,var(--ac,#ff8a3d) 35%,transparent)}
.rv-prog i.act::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);transform:translateX(-100%);animation:rvBrillo 1.8s ease-in-out infinite}
@keyframes rvBrillo{to{transform:translateX(100%)}}
.rv-t{display:inline-flex;align-items:center;gap:5px;padding:5px 10px 5px 8px;border-radius:99px;background:color-mix(in srgb,var(--text) 7%,transparent);font-family:var(--mono);font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
.rv-t svg{width:14px;height:14px;opacity:.7}
.rv-tab{--ac:#ff8a3d;position:relative;display:flex;flex-direction:column;align-items:center;gap:16px;width:100%;padding:16px 14px 18px;border-radius:28px;isolation:isolate;
  background:radial-gradient(120% 70% at 50% -10%,color-mix(in srgb,var(--ac) 26%,transparent),transparent 62%),linear-gradient(180deg,color-mix(in srgb,var(--card) 92%,transparent),color-mix(in srgb,var(--card) 70%,transparent));
  border:1px solid color-mix(in srgb,var(--ac) 22%,var(--line));box-shadow:0 1px 0 rgba(255,255,255,.06) inset,0 24px 50px -28px color-mix(in srgb,var(--ac) 60%,#000);transition:border-color .4s,box-shadow .4s}
.rv-tab::before{content:'';position:absolute;inset:0;border-radius:inherit;z-index:-1;opacity:.5;pointer-events:none;
  background-image:radial-gradient(color-mix(in srgb,var(--text) 14%,transparent) 1px,transparent 1.3px);background-size:16px 16px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 70%);mask-image:linear-gradient(180deg,#000,transparent 70%)}
.rv-tab.gana{border-color:color-mix(in srgb,#2ec27e 60%,var(--line));box-shadow:0 0 0 4px color-mix(in srgb,#2ec27e 18%,transparent),0 24px 50px -24px #2ec27e}
.rv-pista{display:flex;align-items:center;gap:14px;width:100%;text-align:left}
.rv-ic{flex:none;width:58px;height:58px;border-radius:18px;display:grid;place-items:center;color:#fff;line-height:1;position:relative;
  background:linear-gradient(145deg,color-mix(in srgb,var(--ac) 38%,var(--card)),color-mix(in srgb,var(--ac) 12%,var(--card)));box-shadow:0 0 0 1px color-mix(in srgb,var(--ac) 45%,transparent) inset,0 10px 24px -10px var(--ac)}
.rv-pista>div{flex:1;min-width:0}
.rv-pista small{display:block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:color-mix(in srgb,var(--ac) 70%,var(--text))}
.rv-pista b{display:block;font-size:20px;font-weight:850;line-height:1.15;letter-spacing:-.01em;margin-top:2px}
.rv-lt{flex:none;display:grid;place-items:center;min-width:46px;padding:6px 8px;border-radius:14px;background:color-mix(in srgb,var(--text) 6%,transparent);font-family:var(--mono);font-size:20px;font-weight:700;line-height:1}
.rv-lt small{font-family:var(--sans);font-size:10px;font-weight:600;color:var(--muted);margin-top:3px;text-transform:none;letter-spacing:0}
.rv-sl,.rv-fi{display:flex;gap:7px;justify-content:center;width:100%}
.rv-fi{padding:14px 10px 16px;border-radius:20px;background:linear-gradient(180deg,color-mix(in srgb,var(--text) 3%,transparent),color-mix(in srgb,var(--text) 7%,transparent));box-shadow:0 1px 0 color-mix(in srgb,var(--text) 8%,transparent) inset,0 -3px 0 color-mix(in srgb,var(--text) 6%,transparent) inset}
.rv-c,.rv-f{--s:min(calc((100vw - 64px - (var(--n) - 1) * 7px) / var(--n)),58px,7.4dvh);width:var(--s);height:var(--s);flex:none;border-radius:calc(var(--s) * .24);display:grid;place-items:center;padding:0;font-family:var(--sans);font-size:calc(var(--s) * .52);font-weight:850;line-height:1;color:var(--text);-webkit-tap-highlight-color:transparent;touch-action:manipulation;position:relative}
.rv-c{border:1.5px solid color-mix(in srgb,var(--text) 13%,transparent);background:color-mix(in srgb,var(--text) 4%,transparent);box-shadow:inset 0 3px 8px rgba(0,0,0,.18);transition:border-color .15s,box-shadow .15s,background .15s}
.rv-c.cur{border-color:var(--ac);box-shadow:0 0 0 4px color-mix(in srgb,var(--ac) 22%,transparent),inset 0 3px 8px rgba(0,0,0,.12)}
.rv-c.cur::after{content:'';position:absolute;left:28%;right:28%;bottom:18%;height:3px;border-radius:2px;background:var(--ac);animation:rvCursor 1s steps(2) infinite}
@keyframes rvCursor{50%{opacity:0}}
.rv-c.llena,.rv-f{color:#2b1d0e;border:0;background:linear-gradient(180deg,#fffdf8 0%,#f7ecd6 100%)}
.rv-c.llena{box-shadow:0 1px 0 #fff inset,0 3px 0 #d8c39c,0 8px 14px -8px rgba(0,0,0,.55);cursor:pointer}
.rv-c.llega{color:transparent}
.rv-c.fija{background:linear-gradient(180deg,#ffe08a,#ffc93c);color:#3a2600;box-shadow:0 1px 0 #fff6cf inset,0 3px 0 #d69a12,0 8px 14px -8px rgba(0,0,0,.5);cursor:default}
.rv-c.fija::before{content:'';position:absolute;top:5px;right:5px;width:6px;height:6px;border-radius:50%;background:#a86a00;opacity:.55}
.rv-c.ok{background:linear-gradient(180deg,#43d98e,#21b26a);color:#fff;box-shadow:0 3px 0 #168a50,0 10px 20px -10px #2ec27e;animation:plGira .45s ease}
.rv-sl.mal .rv-c.llena:not(.fija){background:linear-gradient(180deg,#ff8a8f,#ff4757);color:#fff;box-shadow:0 3px 0 #c22838}
.rv-f{transform:rotate(var(--r,0deg));box-shadow:0 1px 0 #fff inset,0 -2px 0 rgba(120,80,20,.08) inset,0 5px 0 #d4bd92,0 14px 22px -10px rgba(0,0,0,.6);transition:transform .14s cubic-bezier(.3,1.6,.5,1),box-shadow .14s;cursor:pointer}
.rv-f::after{content:'';position:absolute;inset:3px 3px auto;height:38%;border-radius:calc(var(--s) * .2) calc(var(--s) * .2) 40% 40%;background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,0));pointer-events:none}
@media (hover:hover){.rv-f:not(.usada):hover{transform:translateY(-4px) rotate(0);box-shadow:0 1px 0 #fff inset,0 9px 0 #d4bd92,0 20px 26px -12px rgba(0,0,0,.6)}}
.rv-f:not(.usada):active{transform:translateY(4px) rotate(0);box-shadow:0 1px 0 #fff inset,0 1px 0 #d4bd92,0 4px 8px -4px rgba(0,0,0,.5)}
.rv-f.usada{background:transparent;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--text) 10%,transparent);transform:none;cursor:default}
.rv-f.usada::after{display:none}
.rv-vuela{position:fixed;z-index:80;display:grid;place-items:center;pointer-events:none;color:#2b1d0e;font-family:var(--sans);font-weight:850;line-height:1;background:linear-gradient(180deg,#fffdf8,#f7ecd6);box-shadow:0 1px 0 #fff inset,0 3px 0 #d8c39c,0 16px 24px -10px rgba(0,0,0,.6)}
.rv-acc{display:flex;gap:10px;justify-content:center;width:100%}
.rv-b{flex:1;min-width:0;max-width:120px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 0;background:none;border:0;color:var(--muted);font-size:12.5px;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent}
.rv-b span{position:relative;width:48px;height:48px;border-radius:16px;display:grid;place-items:center;color:var(--text);background:color-mix(in srgb,var(--text) 7%,transparent);box-shadow:0 1px 0 color-mix(in srgb,var(--text) 10%,transparent) inset;transition:transform .12s,background .15s}
.rv-b svg{width:22px;height:22px}
.rv-b.pis span{color:#3a2600;background:linear-gradient(180deg,#ffd76a,#ffb020);box-shadow:0 3px 0 #c98200,0 10px 18px -10px #ffb020}
.rv-b em{position:absolute;top:-6px;right:-6px;min-width:19px;height:19px;padding:0 5px;border-radius:10px;display:grid;place-items:center;background:var(--text);color:var(--bg,#000);font-style:normal;font-size:11px;font-weight:800}
.rv-b:active span{transform:scale(.92)}
@media (hover:hover){.rv-b:not(:disabled):hover span{transform:translateY(-2px)}.rv-b:not(:disabled):hover{color:var(--text)}}
.rv-b:disabled{opacity:.35;cursor:default}
.rv-hechas{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.rv-hechas span{display:inline-flex;align-items:center;gap:5px;padding:5px 11px 5px 8px;border-radius:999px;font-size:13px;font-weight:700;background:color-mix(in srgb,#2ec27e 14%,var(--card));border:1px solid color-mix(in srgb,#2ec27e 35%,var(--line))}
.rv-ic svg{width:30px;height:30px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.25))}
.rv-hechas span svg{width:15px;height:15px;color:var(--ac)}
.rv-hechas span.a{background:color-mix(in srgb,#ffb020 14%,var(--card));border-color:color-mix(in srgb,#ffb020 35%,var(--line))}
.rv-c.fija.dada{color:#2b1d0e;background:linear-gradient(180deg,#e9f9ef,#c9efd8);box-shadow:0 1px 0 #fff inset,0 3px 0 #8fcfa9,0 8px 14px -8px rgba(0,0,0,.5)}
.rv-c.fija.dada::before{display:none}
/* Nivel (v117): Fácil, Medio y Difícil, cada uno con su color */
.rv-niv{display:flex;gap:4px;width:100%;padding:4px;border-radius:16px;background:color-mix(in srgb,var(--text) 6%,transparent);box-shadow:inset 0 1px 2px rgba(0,0,0,.15)}
.rv-niv button{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;padding:8px 6px;border:0;border-radius:12px;background:none;color:var(--muted);font-size:13.5px;font-weight:750;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .2s,color .2s}
.rv-niv button i{display:none;width:15px;height:15px;color:var(--k)}.rv-niv button.hecho i{display:block}.rv-niv button i svg{width:100%;height:100%}
.rv-niv button.on{color:var(--text);background:var(--card);box-shadow:0 1px 0 color-mix(in srgb,var(--text) 8%,transparent) inset,0 6px 14px -8px rgba(0,0,0,.6),inset 0 -2px 0 var(--k)}
@media (hover:hover){.rv-niv button:not(.on):hover{color:var(--text)}}
/* Pantalla final (v117): resultado, siguiente nivel a un toque, acciones, liga, niveles y palabras */
.rv-fin{gap:12px;width:100%;align-items:stretch;max-width:480px;margin:0 auto}
.rv-res{--k:#ffb020;position:relative;width:100%;padding:18px 18px 20px;border-radius:28px;text-align:center;overflow:hidden;isolation:isolate;
  background:radial-gradient(90% 80% at 50% 0%,color-mix(in srgb,var(--k) 32%,transparent),transparent 65%),linear-gradient(180deg,color-mix(in srgb,var(--card) 95%,transparent),color-mix(in srgb,var(--card) 75%,transparent));border:1px solid color-mix(in srgb,var(--k) 32%,var(--line));box-shadow:0 24px 50px -30px var(--k)}
.rv-res-top{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}
.rv-res-top small{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.rv-nv{display:inline-flex;align-items:center;padding:3px 10px;border-radius:99px;font-size:11.5px;font-weight:850;letter-spacing:.04em;text-transform:uppercase;color:var(--k);background:color-mix(in srgb,var(--k) 16%,transparent);border:1px solid color-mix(in srgb,var(--k) 40%,transparent)}
.rv-res>b{display:block;margin:8px 0 2px;font-family:var(--mono);font-size:54px;font-weight:700;letter-spacing:-.03em;line-height:1}
.rv-res>span{display:block;font-size:14px;color:var(--muted)}
.rv-cuad{display:flex;justify-content:center;gap:6px;margin-top:14px}
.rv-cuad i{width:28px;height:28px;border-radius:8px;background:linear-gradient(180deg,#43d98e,#21b26a);box-shadow:0 3px 0 #168a50}
.rv-cuad i.a{background:linear-gradient(180deg,#ffd76a,#ffb020);box-shadow:0 3px 0 #c98200}
.rv-sig{--k:#ff5a5f;display:flex;align-items:center;gap:14px;width:100%;padding:14px 16px;border-radius:22px;text-align:left;color:var(--text);cursor:pointer;-webkit-tap-highlight-color:transparent;
  background:linear-gradient(135deg,color-mix(in srgb,var(--k) 30%,var(--card)),color-mix(in srgb,var(--k) 10%,var(--card)));border:1px solid color-mix(in srgb,var(--k) 55%,transparent);box-shadow:0 16px 34px -20px var(--k);transition:transform .15s}
.rv-sig:active{transform:scale(.98)}
@media (hover:hover){.rv-sig:hover{transform:translateY(-2px)}}
.rv-sig-ic{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;color:#fff;background:var(--k);box-shadow:0 8px 16px -8px var(--k)}
.rv-sig-ic svg{width:24px;height:24px}
.rv-sig-tx{flex:1;min-width:0;display:flex;flex-direction:column}
.rv-sig-tx small{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:color-mix(in srgb,var(--k) 75%,var(--text))}
.rv-sig-tx b{font-size:19px;font-weight:850;line-height:1.2}
.rv-sig-tx em{font-style:normal;font-size:13px;color:var(--muted);line-height:1.3}
.rv-sig>i{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--text) 10%,transparent)}
.rv-sig>i svg{width:18px;height:18px}
.rv-sig.listo{--k:#2ec27e}
.rv-sobra{font-style:normal;color:#ff5a5f}
.rv-fi.dos{flex-wrap:wrap;row-gap:12px}
.rv-acc2{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px}
.rv-acc2 .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin:0;min-height:48px}
.rv-acc2 .btn svg{width:18px;height:18px;flex:none}
.rv-fin .lg-fin{margin:0}
.rv-h{margin:6px 2px -4px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.rv-nvs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.rv-nvs button{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:10px 12px;border-radius:16px;text-align:left;color:var(--text);cursor:pointer;background:color-mix(in srgb,var(--text) 5%,transparent);border:1px solid var(--line);border-top:3px solid var(--k);-webkit-tap-highlight-color:transparent}
.rv-nvs button small{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--k)}
.rv-nvs button b{font-family:var(--mono);font-size:18px;font-weight:700}
.rv-nvs button em{font-style:normal;font-size:11.5px;color:var(--muted)}
.rv-nvs button:not(.hecho):not(.es) b{font-family:var(--sans);font-size:16px;font-weight:850}
.rv-nvs button.es{cursor:default;background:color-mix(in srgb,var(--k) 12%,transparent);border-color:color-mix(in srgb,var(--k) 40%,transparent);border-top-color:var(--k)}
.rv-lista{display:flex;flex-direction:column;border-radius:20px;overflow:hidden;border:1px solid var(--line);background:color-mix(in srgb,var(--card) 80%,transparent)}
.rv-pal{display:flex;align-items:center;gap:12px;padding:10px 14px}
.rv-pal+.rv-pal{border-top:1px solid var(--line)}
.rv-pal>span{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:var(--ac);background:color-mix(in srgb,var(--ac) 16%,transparent)}
.rv-pal>span svg{width:21px;height:21px}
.rv-pal>div{flex:1;min-width:0;display:flex;flex-direction:column;text-align:left}
/* .pl-fin span (index.html) pinta todo span en gris: aquí se devuelve el color propio */
.rv-fin .rv-sig-ic{color:#fff}
.rv-fin .rv-sig-tx{color:var(--text)}
.rv-fin .rv-nv{color:var(--k)}
.rv-pal b{font-size:16px;font-weight:800}
.rv-pal small{font-size:12.5px;color:var(--muted)}
.rv-pal em{flex:none;font-style:normal;font-size:12px;font-weight:750;padding:4px 9px;border-radius:99px;color:#21b26a;background:color-mix(in srgb,#2ec27e 14%,transparent)}
.rv-pal em.a{color:#c98200;background:color-mix(in srgb,#ffb020 16%,transparent)}
.rv-st{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:12px 6px;border-radius:20px;background:color-mix(in srgb,var(--text) 4%,transparent);text-align:center}
.rv-st b{display:block;font-family:var(--mono);font-size:19px;font-weight:700}
.rv-st small{display:block;font-size:11px;color:var(--muted);line-height:1.25}
.jf-st span svg{width:20px;height:20px;vertical-align:middle;color:var(--t,currentColor)}
.lg-pos>span svg,.lg-fa svg{width:24px;height:24px;color:#ffb020}
.lg-fa svg{width:16px;height:16px;vertical-align:-3px;color:var(--muted)}
.lg-retar svg,.lg-verrk svg{width:17px;height:17px;vertical-align:-3px;margin-right:2px}
@media (max-width:380px){.rv-res>b{font-size:46px}.rv-nvs button{padding:9px 9px}.rv-sig{padding:12px 13px;gap:11px}.rv-sig-tx b{font-size:17px}}
[data-theme=light] .rv-c{box-shadow:inset 0 2px 6px rgba(0,0,0,.08)}
[data-theme=light] .rv-tab{box-shadow:0 20px 40px -26px color-mix(in srgb,var(--ac) 70%,#000)}
@media (min-width:700px){.rv-c,.rv-f{--s:min(calc((470px - (var(--n) - 1) * 7px) / var(--n)),62px,7.4dvh)}}
@media (prefers-reduced-motion:reduce){.rv-prog i.act::after,.rv-c.cur::after,.lg-gira{animation:none}}
[data-theme=light] .bq-tab,[data-theme=light] .ac-t{box-shadow:inset 0 2px 8px rgba(15,23,42,.08)}`; document.head.appendChild(st); })();

/* ---------- Capa de diversión: movimiento, chispas, textos que saltan (v28) ----------
   Todo es decorado: si el navegador no anima o la persona pidió menos movimiento, el juego sigue igual. */
const QUIETO = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const RESORTE = 'cubic-bezier(.34,1.56,.64,1)';
const anima = (el, k, o) => { if (!el || QUIETO || !el.animate) return null; try { return el.animate(k, typeof o === 'number' ? { duration: o, easing: RESORTE } : { easing: RESORTE, ...o }); } catch { return null; } };
const brinco = (el, s = 1.18, d = 320, delay = 0) => anima(el, [{ scale: 1 }, { scale: s, offset: .4 }, { scale: 1 }], { duration: d, delay, easing: 'ease-out' });
const sacudir = (el, a = 7) => anima(el, [0, -a, a, -a * .6, a * .6, -a * .25, 0].map(x => ({ translate: `${x}px 0` })), { duration: 380, easing: 'ease-out' });
const saltito = (el, alto = 14, delay = 0) => anima(el, [{ translate: '0 0' }, { translate: `0 -${alto}px`, offset: .4 }, { translate: '0 0' }], { duration: 420, delay, easing: 'ease-out' });
const aparece = (el, delay = 0) => anima(el, [{ scale: .2, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 340, delay, fill: 'backwards' });
const entrada = el => anima(el, [{ opacity: 0, scale: .92, translate: '0 16px' }, { opacity: 1, scale: 1, translate: '0 0' }], { duration: 460 });
// Cascada en diagonal para tableros: cada celda nace un poquito después de la anterior.
const cascada = (els, cols, paso = 22) => els.forEach((el, i) => aparece(el, (Math.floor(i / cols) + i % cols) * paso));
const centro = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
let _capa = null;
const capaFx = () => { if (!_capa || !_capa.isConnected) { _capa = document.createElement('div'); _capa.className = 'j-fx'; document.body.appendChild(_capa); } return _capa; };
function chispas(x, y, col = ['#34e0b4', '#4cc3ff', '#ffb020', '#ff7ac6'], n = 12, lejos = 1) {
  if (QUIETO || !document.body.animate) return; const cols = [].concat(col), c = capaFx();
  for (let k = 0; k < n; k++) {
    const e = document.createElement('i'), a = Math.random() * Math.PI * 2, d = (26 + Math.random() * 48) * lejos, s = 4 + Math.random() * 6;
    e.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${cols[k % cols.length]}${k % 3 ? '' : ';border-radius:2px'}`; c.appendChild(e);
    const an = e.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 22}px)) scale(.15) rotate(${Math.random() * 300}deg)`, opacity: 0 }],
      { duration: 520 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)' });
    an.onfinish = () => e.remove(); setTimeout(() => e.remove(), 1200);
  }
}
const chispasEn = (el, col, n, lejos) => { if (el) { const [x, y] = centro(el); chispas(x, y, col, n, lejos); } };
function flotar(txt, x, y, cls = '') {
  const e = document.createElement('b'); e.className = 'j-flota ' + cls; e.textContent = txt; e.style.left = x + 'px'; e.style.top = y + 'px';
  capaFx().appendChild(e); setTimeout(() => e.remove(), 1300);
}
const flotarEn = (el, txt, cls) => { if (el) { const [x, y] = centro(el); flotar(txt, x, y, cls); } };
const ELOGIOS = ['¡Bacano!', '¡Eso es!', '¡Berraco!', '¡Qué nivel!', '¡De una!', '¡Duro!', '¡Golazo!', '¡Así es!', '¡Tremendo!'];
const elogio = () => ELOGIOS[Math.floor(Math.random() * ELOGIOS.length)];
// Toque con resorte en cualquier botón del contenedor (se conecta una sola vez).
function pulsar(cont) {
  if (!cont || cont.dataset.pulsa) return; cont.dataset.pulsa = 1;
  cont.addEventListener('pointerdown', e => { const b = e.target.closest('button,.jx-big,.jd,.jc'); if (b && !b.disabled && cont.contains(b)) anima(b, [{ scale: 1 }, { scale: .93, offset: .35 }, { scale: 1 }], { duration: 260, easing: 'ease-out' }); });
}
function confeti(cont, n = 70, x, y) {
  if (QUIETO) n = Math.min(n, 18);
  const c = document.createElement('div'); c.className = 'confeti'; const col = ['#34e0b4', '#4cc3ff', '#ff4757', '#ffb020', '#a07cff', '#ff7ac6', '#fcd116'];
  const ox = x == null ? innerWidth / 2 : x, oy = y == null ? innerHeight * .42 : y;
  c.innerHTML = Array.from({ length: n }, (_, k) => {
    const color = col[k % col.length], forma = k % 3 === 0 ? 'border-radius:50%;width:9px;height:9px' : k % 3 === 1 ? 'width:5px;height:15px' : '';
    if (k % 2 && !QUIETO) {   // estallido desde el centro
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 120 + Math.random() * 240;
      return `<i class="cb" style="left:${ox}px;top:${oy}px;background:${color};--x:${Math.cos(a) * v}px;--y:${Math.sin(a) * v}px;--r:${Math.random() * 900 - 450}deg;animation-duration:${1.5 + Math.random() * .9}s;${forma}"></i>`;
    }
    return `<i style="left:${Math.random() * 100}%;background:${color};animation-delay:${Math.random() * .6}s;animation-duration:${1.8 + Math.random() * 1.3}s;transform:rotate(${Math.random() * 360}deg);${forma}"></i>`;
  }).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 3600);
}

/* ---------- Nivel de jugador (XP) ---------- */
const XP_NIVEL = n => 60 * n * (n + 1);   // XP acumulado para pasar del nivel n
function nivelDe(xp) { let n = 1; while (xp >= XP_NIVEL(n)) n++; return { n, desde: XP_NIVEL(n - 1) || 0, hasta: XP_NIVEL(n), xp }; }
function sumarXP(v, motivo) {
  const antes = nivelDe(store.get('jXP', 0)).n, xp = store.get('jXP', 0) + v; store.set('jXP', xp);
  const ahora = nivelDe(xp).n; if (ahora > antes) { toast(`¡Subiste a nivel ${ahora}!`); setTimeout(() => { sonar('sube'); confeti(); flotar(`¡Nivel ${ahora}!`, innerWidth / 2, innerHeight * .38, 'grande'); }, 600); metrica('juego_nivel:' + ahora); }
  return v;
}

/* ---------- Retos de hoy: tres metas distintas cada día ---------- */
const RETOS = [
  { id: 'b300', j: 'bloques', t: 'Haz 300 puntos en una partida de Bloques', ok: (e, d) => e === 'bloques_pts' && d.pts >= 300 },
  { id: 'b2l', j: 'bloques', t: 'Borra 2 líneas de un solo movimiento en Bloques', ok: (e, d) => e === 'bloques_lineas' && d.n >= 2 },
  { id: 'adia', j: 'acueducto', t: 'Lleva el agua a todas las casas en el Acueducto del día', ok: (e) => e === 'acu_dia' },
  { id: 'aoro', j: 'acueductol', t: 'Gana medalla de oro en un Acueducto libre', ok: (e, d) => e === 'acu_libre' && d.med === 'oro' },
  { id: 'fdia', j: 'fruteria', t: 'Prepara todos los jugos de la Frutería del día', ok: (e) => e === 'fr_dia' },
  { id: 'foro', j: 'fruterial', t: 'Gana medalla de oro en una Frutería libre', ok: (e, d) => e === 'fr_libre' && d.med === 'oro' },
  { id: 'sdia', j: 'sudoku', t: 'Resuelve el Sudoku del día', ok: (e) => e === 'sudoku_dia' },
  { id: 'sfac', j: 'sudokul', t: 'Resuelve un Sudoku libre sin errores', ok: (e, d) => e === 'sudoku_libre' && d.err === 0 },
  { id: 'c4g', j: 'c4', t: 'Gánale a la máquina en Conecta 4', ok: (e, d) => e === 'c4' && d.res === 'g' },
  { id: 'c4n', j: 'c4', t: 'Gánale a la máquina en Conecta 4 en Normal o Difícil', ok: (e, d) => e === 'c4' && d.res === 'g' && d.niv !== 'facil' },
  { id: 'rdia', j: 'palabra', t: 'Resuelve el Enredo del día', ok: (e, d) => e === 'palabra_dia' && d.ok },
  { id: 'r0', j: 'palabra', t: 'Resuelve el Enredo del día sin pedir pistas', ok: (e, d) => e === 'palabra_dia' && d.ok && d.p === 0 },
];
function retosHoy() {
  const f = ymd(hoy0()); let R = store.get('retos', null);
  if (!R || R.f !== f || R.ids.some(id => !RETOS.some(x => x.id === id))) {   // también si un reto ya no existe
    const rng = mulberry32(semillaJ() * 3 + 11), juegos = new Set(), ids = [];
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
  acueducto: ['Acueducto', [['Gira', 'Toca un tubo para girarlo un cuarto de vuelta.'], ['Lleva el agua', 'El agua sale del tanque y corre por los tubos conectados. Cada casa debe quedar con agua.'], ['Sin regar', 'Ganas cuando todas las piezas están unidas y ningún tubo queda abierto.'], ['Fija y avanza', 'Mantén presionada una pieza para fijarla. Empieza por los bordes: allí los tubos tienen menos opciones.']], 'Medallas: oro cerca de los giros ideales y sin pistas · plata con 1 pista o más giros · bronce al terminar'],
  fruteria: ['Frutería', [['Elige', 'Toca un vaso para tomar la fruta de arriba (y las iguales que estén debajo de ella).'], ['Sirve', 'Toca otro vaso para pasarlas. Solo caen sobre la misma fruta o en un vaso vacío, y cada vaso lleva 4.'], ['Licúa', 'Un vaso con 4 frutas iguales se vuelve jugo. Gana cuando todos los jugos estén listos.'], ['La canasta', 'Guarda una fruta suelta cuando te trabes. Te salva, pero quita el oro. También puedes deshacer.']], 'Medallas: oro sin canasta ni deshacer · plata hasta 3 deshacer · bronce al terminar'],
  sudoku: ['Sudoku', [['La regla', 'Cada fila, columna y caja de 3×3 lleva los números del 1 al 9 sin repetir.'], ['Cómo jugar', 'Toca una casilla vacía y luego el número.'], ['Notas', 'Con ✎ anotas posibles números en pequeño.'], ['Tienes 3 vidas', 'Cada número equivocado cuesta una vida. También tienes 3 pistas.']], 'Medallas: oro sin errores ni pistas · plata con 1 error o pista · bronce al terminar'],
  c4: ['Conecta 4', [['Tu turno', 'Toca una columna para soltar tu ficha verde. Cae hasta el fondo.'], ['Gana', 'Junta cuatro seguidas: horizontal, vertical o en diagonal.'], ['Defiende', 'Mira las jugadas de la máquina (rojas) y bloquea sus líneas de tres.']], 'Medallas: ganar en Fácil bronce · Normal plata · Difícil oro'],
  ajedrez: ['Ajedrez', [['El objetivo', 'Dar jaque mate: atacar al rey rival de forma que no tenga cómo escapar. Las blancas mueven primero y luego se turnan.'],
    ['Cómo mover', 'Toca una pieza tuya y verás puntos donde puede ir. Toca la casilla o arrastra la pieza. Si una jugada no vale, te explico por qué.'],
    ['Las piezas', 'Peón: avanza 1 (o 2 al empezar) y captura en diagonal. Caballo: salta en L. Alfil: en diagonal. Torre: en línea recta. Dama: recta y diagonal. Rey: una casilla a cualquier lado.'],
    ['Jaque', 'Si atacan a tu rey estás en jaque y debes salvarlo: muévelo, tapa el ataque o captura a quien ataca. Si no hay forma, es jaque mate.'],
    ['Jugadas especiales', 'Enroque: arrastra el rey dos casillas hacia una torre y la torre salta a su lado. Coronación: el peón que llega al otro extremo se vuelve dama (u otra pieza). Al paso: si un peón rival avanza dos y queda junto al tuyo, puedes capturarlo en la siguiente jugada.'],
    ['Tablas y reloj', 'Es empate si el que mueve no tiene jugadas y no está en jaque (ahogado), si no quedan piezas para dar mate, si la posición se repite 3 veces o por acuerdo. En vivo cada uno tiene su reloj: si se te acaba, pierdes.']],
    'Medallas: ganarle a la máquina en Fácil bronce · Medio plata · Difícil oro. El botón 💡 activa o quita las explicaciones.'],
  palabra: ['Enredo', [['Ordena las letras', 'Toca las fichas en orden para armar la palabra. Si te equivocas, toca una letra puesta y se devuelve.'], ['Mira la pista', 'Cada palabra trae una pista: una fruta, un animal, una ciudad de Colombia…'], ['Elige tu nivel', 'Fácil trae palabras cortas y la primera letra puesta. Medio va de 4 a 7 letras. Difícil trae palabras de 7 y 8 letras con 3 letras de más que no van. Si te trabas, toca Revolver o pide una pista: te pone la siguiente letra.'], ['Todos igual', 'Cada nivel del día es el mismo para todos. El Medio cuenta para el ranking: gana quien lo termine más rápido.']], 'Medallas: oro sin pistas · plata con 1 o 2 · bronce al terminar'],
};
function ayuda(id, alCerrar) {
  const [t, pasos, med] = AYUDA[id]; const ov = document.createElement('div'); ov.className = 'j-ayuda';
  ov.innerHTML = `<div class="j-ay-c"><div class="tag">Cómo se juega</div><h3>${t}</h3>${pasos.map(([a, b], i) => `<div class="j-ay-p"><span>${i + 1}</span><div><b>${a}</b><p>${b}</p></div></div>`).join('')}
    <div class="j-ay-m">${med}</div><button class="btn pri j-ay-ok">¡A jugar!</button></div>`;
  J.appendChild(ov); store.set('ayudaVista:' + id, 1);
  ov.querySelector('.j-ay-ok').onclick = () => { ov.remove(); sonar('tic'); alCerrar && alCerrar(); };
}
function cabecera(id, extra = '') {
  return `<div class="j-cab"><button class="j-ic" data-ay="${id}" aria-label="Cómo se juega">?</button>${extra}<span class="j-cab-d"><button class="j-ic" data-son aria-label="Sonido">${conSonido() ? '🔊' : '🔈'}</button></span></div>`;
}
function conectarCabecera(id) {
  J.querySelectorAll('[data-ay]').forEach(b => b.onclick = () => ayuda(id));
  J.querySelectorAll('[data-son]').forEach(b => b.onclick = () => { store.set('jSonido', !conSonido()); b.textContent = conSonido() ? '🔊' : '🔈'; if (!conSonido()) tensoJ.calma(); sonar('tic'); });
}
const ARTE = { sudoku: '🧩', acueducto: '💧', fruteria: '<span>🍍</span><span>🍓</span><span>🥭</span>', c4: '<i></i><i></i><i></i><i></i>', ajedrez: '<span>♞</span><span>♛</span><span>♜</span>' };
const arte = id => `<div class="j-arte j-arte-${id}" aria-hidden="true">${ARTE[id]}</div>`;
const MEDALLA = { bronce: ['Bronce', '#d08a4c'], plata: ['Plata', '#c9d3e0'], oro: ['Oro', '#ffc94d'], diamante: ['Diamante', '#7fe8ff'] };
const FIN_TONO = { bloques: '#ffb020', sudoku: '#a07cff', palabra: '#ffb020', acueducto: '#4cc3ff', fruteria: '#ff7ac6', c4: '#34e0b4', ajedrez: '#e8c48a' };
const FIN_ICONO = { bloques: '🧱', sudoku: '🧩', palabra: '🔤', acueducto: '💧', fruteria: '🍓', c4: '🔴', ajedrez: '♟️' };
/* Resumen de fin de partida (v41): veredicto claro, cuánto faltó para el récord, la escalera de medallas,
   el avance de nivel y un reto concreto para la siguiente. Todo entra animado y en orden. */
function finJuego({ id, titulo, valor, detalle, medalla, record, xp, acciones, veredicto, vsRec, stats, escalera, reto, perdio, online, seguir }) {
  tensoJ.calma();
  const ov = document.createElement('div'); ov.className = 'j-fin';
  const m = medalla && MEDALLA[medalla], tono = FIN_TONO[id] || '#4cc3ff';
  // Comparación con el récord: puntos (más es mejor) o tiempo (menos es mejor).
  let recTxt = '', recPct = null;
  if (vsRec && vsRec.antes) {
    const { actual, antes, menor, fmt = v => nf(v, 0), unidad = '' } = vsRec, dif = Math.abs(actual - antes);
    const mejor = menor ? actual < antes : actual > antes;
    if (mejor) { recTxt = `<b>${menor ? fmt(dif) + ' más rápido' : '+' + fmt(dif) + unidad}</b> que tu récord anterior (${fmt(antes)})`; recPct = 100; }
    else if (!dif) { recTxt = `<b>Igualaste</b> tu récord (${fmt(antes)})`; recPct = 100; }
    else { recTxt = menor ? `Te faltaron <b>${fmt(dif)}</b> para tu mejor tiempo (${fmt(antes)})` : `Te faltaron <b>${fmt(dif)}${unidad}</b> para tu récord (${fmt(antes)})`;
      recPct = Math.max(4, Math.min(97, menor ? antes / actual * 100 : actual / antes * 100)); }
  } else if (vsRec && !vsRec.antes) recTxt = '<b>Primera marca</b>: desde aquí empieza tu récord';
  const cerca = recPct !== null && recPct >= 85 && recPct < 100;
  const ver = veredicto || (record ? '¡Nuevo récord!' : vsRec && !vsRec.antes && !perdio ? '¡Primera marca!' : cerca ? '¡Por poquito!' : medalla === 'oro' || medalla === 'diamante' ? '¡Perfecto!' : medalla === 'plata' ? '¡Muy bien!' : medalla ? '¡Bien jugado!' : perdio ? 'Esta se escapó' : 'Buena partida');
  // Escalera de medallas: cuáles tienes y qué te falta para la siguiente.
  const orden = ['bronce', 'plata', 'oro'], ya = orden.indexOf(medalla);
  const sig = escalera && escalera.find(([k]) => orden.indexOf(k) > ya);
  const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
  const esc = escalera ? `<div class="jf-esc">${escalera.map(([k, meta]) => { const tiene = orden.indexOf(k) <= ya, es = sig && sig[0] === k;
      return `<div class="jf-md${tiene ? ' si' : ''}${es ? ' jf-prox' : ''}" style="--m:${MEDALLA[k][1]}"><span class="${tiene ? 'si' : ''}${k === medalla ? ' esta' : ''}">★</span><b>${MEDALLA[k][0]}</b><small>${tiene ? '✓ ' : ''}${mayus(meta)}</small></div>`; }).join('')}</div>
    <div class="jf-sig${sig ? '' : ' max'}">${sig ? `Siguiente: <b style="color:${MEDALLA[sig[0]][1]}">${MEDALLA[sig[0]][0].toLowerCase()}</b>` : '<b>Tienes la medalla más alta</b>'}</div>` : '';
  // Nivel de jugador: la barra sube con lo que ganaste en esta partida.
  const tot = store.get('jXP', 0), lvA = nivelDe(Math.max(0, tot - (xp || 0))), lvD = nivelDe(tot), subio = lvD.n > lvA.n;
  const pctA = subio ? 0 : (lvA.xp - lvA.desde) / (lvA.hasta - lvA.desde) * 100, pctD = (lvD.xp - lvD.desde) / (lvD.hasta - lvD.desde) * 100;
  const xpH = xp ? `<div class="jf-xp"><div class="jf-xp-t"><span class="jf-niv">Nivel ${lvD.n}</span><span class="xp-g">+${xp} XP</span><span class="faint">${subio ? '¡Subiste de nivel!' : `faltan ${nf(lvD.hasta - lvD.xp, 0)} para el ${lvD.n + 1}`}</span></div>
    <div class="jf-bar"><i style="width:${pctA}%" data-w="${pctD}"></i></div></div>` : '';
  ov.innerHTML = `<div class="j-fin-c jf" style="--t:${tono}">
    <div class="jf-top">${m ? `<div class="med-w" style="--m:${m[1]}"><i class="rayos"></i><div class="medalla"><span>★</span></div></div>` : `<div class="jf-ic${perdio ? ' triste' : ''}">${FIN_ICONO[id] || '🎮'}</div>`}</div>
    <div class="jf-ver${perdio ? ' perdio' : ''}">${ver}</div>
    <small>${titulo}${m ? ` · <b style="color:${m[1]}">medalla de ${m[0].toLowerCase()}</b>` : ''}</small>
    <div class="score">${valor}</div>${detalle ? `<div class="k">${detalle}</div>` : ''}
    ${seguir && seguir.length ? `<div class="jf-seguir"><small>Sigue jugando</small><div>${seguir.map((o, i) => `<button class="jf-op${i === 0 ? ' pri' : ''}" data-sg="${i}" style="--k:${o.k || tono}"><span class="jf-op-ic">${o.ic || '▶'}</span><span class="jf-op-tx"><b>${o.t}</b><em>${o.s || ''}</em></span></button>`).join('')}</div></div>` : ''}
    ${recTxt ? `<div class="jf-rec${record ? ' nuevo' : ''}">${recPct !== null ? `<div class="jf-bar r"><i style="width:0" data-w="${recPct}"></i><em style="left:100%">🏆</em></div>` : ''}<p>${recTxt}</p></div>` : ''}
    ${stats && stats.length ? `<div class="jf-st">${stats.map(([ic, v, l]) => `<div><span>${ic}</span><b>${v}</b><small>${l}</small></div>`).join('')}</div>` : ''}
    ${esc}${xpH}
    ${reto ? `<div class="jf-reto"><span>🎯</span><div><small>Tu reto para la próxima</small><b>${reto}</b></div></div>` : ''}
    <div class="acc2">${acciones.map((a, i) => `<button class="btn${i === 0 ? ' pri' : ''}" data-ac="${i}">${a[0]}</button>`).join('')}</div></div>`;
  // La tarjeta cubre toda la hoja debajo del título (no solo el tablero): sin doble scroll ni bordes cortados.
  const hj = J.closest('.hoja');
  if (hj) { const tp = hj.querySelector('.hoja-top'); ov.classList.add('j-fin-h'); ov.style.top = (tp ? tp.offsetHeight : 0) + 'px'; hj.appendChild(ov); }
  else J.appendChild(ov);
  // Si la acción vuelve a pintar el juego (revancha, otra partida), la tarjeta se va con el tablero viejo.
  ov.querySelectorAll('[data-sg]').forEach(b => b.onclick = () => seguir[+b.dataset.sg].fn(ov));
  ov.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { const j0 = J, c0 = J && J.firstElementChild; acciones[+b.dataset.ac][1](ov);
    if (ov.isConnected && (J !== j0 || !j0.isConnected || j0.firstElementChild !== c0)) ov.remove(); });
  if (online && online.lg) ligaFin(ov.querySelector('.jf'), online);   // puesto en el ranking, reto por enlace
  pulsar(ov);
  // Barras: arrancan después de que entra la tarjeta.
  setTimeout(() => ov.querySelectorAll('.jf-bar i[data-w]').forEach(b => { b.style.width = b.dataset.w + '%'; }), QUIETO ? 0 : 900);
  // El puntaje (o el tiempo) sube contando con un tic suave, y la medalla estalla en confeti desde donde está.
  const sc = ov.querySelector('.score'), sv = String(valor), tm = /^(\d+):(\d\d)$/.exec(sv), num = tm ? +tm[1] * 60 + +tm[2] : /^\d[\d.]*$/.test(sv) ? +sv.replace(/\./g, '') : null;
  if (num && !QUIETO) { const t0 = performance.now() + 350, dur = Math.min(1100, 300 + num * (tm ? 6 : .35)); let ult = 0; sc.textContent = tm ? '0:00' : '0';
    const paso = t => { const p = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3), v = Math.round(num * e); sc.textContent = tm ? fmtT(v) : nf(v, 0);
      if (t - ult > 85 && p > 0 && p < 1) { ult = t; sonar('cuenta', Math.floor(p * 8)); }
      if (p < 1) requestAnimationFrame(paso); else { brinco(sc, 1.2); if (record && !m) { sonar('gana'); const [x, y] = centro(sc); confeti(J, 60, x, y); } } };
    requestAnimationFrame(paso); }
  else setTimeout(() => brinco(sc, 1.15), 450);
  const med = ov.querySelector('.medalla');
  if (m) { sonar('gana'); setTimeout(() => { const [x, y] = centro(med); confeti(J, 80, x, y); chispas(x, y, [m[1], '#fff'], 18, 1.6); }, 380); }
  else if (record && (!num || QUIETO)) sonar('gana');
  else if (!perdio && !record) sonar('ok');
  if (cerca) setTimeout(() => sacudir(ov.querySelector('.jf-rec'), 3), 1700);
  if (m) { const ord = ['bronce', 'plata', 'oro', 'diamante'], prev = store.get('mejorMedalla:' + id, ''); if (ord.indexOf(medalla) > ord.indexOf(prev)) store.set('mejorMedalla:' + id, medalla); }
}
function hojaJuego(titulo, id, fn) {
  abrirHoja(titulo, c => { c.innerHTML = '<div class="juego jg" id="juego"></div>'; J = c.querySelector('#juego'); pulsar(J); temaJ = id; tensoJ.calma(); fn(); sonar('inicio'); if (!store.get('ayudaVista:' + id)) ayuda(id); },
    () => { limpiar(); limpiar = () => {}; tensoJ.calma(); temaJ = ''; pintarJuegos(); });
}

/* El ajedrez vive en su propio archivo (/ajedrez/ajedrez.js) y se descarga solo la primera vez que alguien lo abre. */
let ajedrezCarg = null;
function cargarAjedrez() {
  if (!ajedrezCarg) ajedrezCarg = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = '/ajedrez/ajedrez.js?v=' + VER; sc.onload = ok; sc.onerror = () => { ajedrezCarg = null; sc.remove(); no(); }; document.head.appendChild(sc); });
  return ajedrezCarg;
}
const jAjedrezMenuF = () => jAjedrezMenu();
function abrirAjedrez(fn, titulo = 'Ajedrez') {
  cargarAjedrez().then(() => hojaJuego(titulo, 'ajedrez', fn)).catch(() => toast('No cargó el ajedrez. Revisa la conexión e inténtalo de nuevo.'));
}

/* ---------- Portada ---------- */
// Filtros de la portada: muestran solo un tipo de juego, con un brinco al aparecer.
function filtrarJuegos(el, b) {
  if (b.classList.contains('on')) return;
  el.querySelectorAll('[data-fil]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
  const k = b.dataset.fil; let i = 0; sonar('tic');
  el.querySelectorAll('.jg-grid>[data-t]').forEach(c => { const ver = k === 'todo' || c.dataset.t.split(' ').includes(k); c.hidden = !ver; if (ver) aparece(c, i++ * 45); });
  b.scrollIntoView({ behavior: QUIETO ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
}
// Desde «En vivo contra otros»: abre el menú del juego y lleva la vista al bloque en vivo.
function irAVivo() { setTimeout(() => { const b = J && J.querySelector('.lg-c4m'); if (!b) return; b.scrollIntoView({ behavior: QUIETO ? 'auto' : 'smooth', block: 'center' }); anima(b, [{ boxShadow: '0 0 0 0 transparent' }, { boxShadow: '0 0 0 3px var(--a1)', offset: .4 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1100, easing: 'ease-out' }); }, 420); }
function pintarJuegos() {
  const el = $('#jx'); if (!el) return;
  const f = ymd(hoy0()), n = nJuego(), sd = store.get('sudHist', {})[f], pw = rvHoyAlguno();
  const rec = k => store.get('rec:' + k, 0), bq = store.get('bqJuego', null), R = retosHoy(), lv = nivelDe(store.get('jXP', 0)), rr = store.get('retosRacha', { u: '', n: 0 });
  const rachaVig = rr.u === f || rr.u === ymd(addD(hoy0(), -1)) ? rr.n : 0;
  const med = id => { const m = store.get('mejorMedalla:' + id, ''); return m ? `<span class="mini-med" style="--m:${MEDALLA[m][1]}" title="Mejor medalla: ${MEDALLA[m][0]}">★</span>` : ''; };
  const hAcu = store.get('acuHist', {})[f], hFr = store.get('frHist', {})[f];
  const jugados = [sd && sd.ok, pw, hAcu && hAcu.ok, hFr && hFr.ok].filter(Boolean).length;
  const sv = store.get('ajVivo', { g: 0, p: 0, j: 0 }), cv = store.get('c4Vivo', { g: 0, p: 0, j: 0 }), sa = store.get('ajStats', { g: 0, p: 0, j: 0 }), sc = store.get('c4Stats', { g: 0, p: 0, j: 0 });
  // Los cuatro del día, en el orden en que se proponen.
  const DIA = [
    { id: 'palabra', a: 'palabra', t: 'Enredo', d: 'Desenreda 5 palabras · 3 niveles', ok: !!pw, k: '#ffb020', k2: '#ff5a36', hecho: pw ? `Listo en ${fmtT(pw.t)}${pw.p ? '' : ' sin pistas'}` : '' },
    { id: 'sudoku', a: 'sudoku', t: 'Sudoku', d: 'Nivel medio, sin afán', ok: !!(sd && sd.ok), k: '#9b7bff', k2: '#4b3bd6', hecho: sd && sd.ok ? `Resuelto en ${fmtT(sd.t)}` : sd ? 'Sigue donde ibas' : '' },
    { id: 'acueducto', a: 'acueducto', t: 'Acueducto', d: 'Lleva el agua a todas las casas', ok: !!(hAcu && hAcu.ok), k: '#2bb8ff', k2: '#1a5fd6', hecho: hAcu && hAcu.ok ? `Listo en ${fmtT(hAcu.t)}` : '' },
    { id: 'fruteria', a: 'fruteria', t: 'Frutería', d: 'Ordena las frutas por vaso', ok: !!(hFr && hFr.ok), k: '#ff5fa8', k2: '#ff7a2e', hecho: hFr && hFr.ok ? `Lista en ${fmtT(hFr.t)}` : '' }
  ];
  const ART = {
    palabra: '<span class="jg-pl"><i class="a">E</i><i>N</i><i class="v">R</i></span>',
    sudoku: '<span class="jg-sd">' + [5, '', 3, '', 7, '', 1, '', 9].map(x => `<i>${x}</i>`).join('') + '</span>',
    acueducto: '<span class="jg-em"><span>💧</span><span>🏠</span></span>',
    fruteria: '<span class="jg-em"><span>🍍</span><span>🍓</span><span>🥭</span></span>',
    bloques: `<span class="jx-arte">${[3, 3, 0, 1, 3, 0, 1, 1, 2].map(c => `<i class="${c ? 'c' + [0, 1, 4, 2][c] : ''}"></i>`).join('')}</span>`,
    ajedrez: '<span class="jg-em jg-aj"><span>♞</span><span>♛</span></span>',
    c4: '<span class="jg-c4"><i></i><i></i><i></i><i></i></span>'
  };
  const pend = DIA.find(x => !x.ok);
  const hero = pend
    ? `<button class="jg-hero" data-a="${pend.a}" style="--k:${pend.k};--k2:${pend.k2}"><span class="jg-hero-art" aria-hidden="true">${ART[pend.id]}</span>
        <span class="jg-hero-tag">Juego del día #${n}</span><b>${pend.t}</b><small>${pend.hecho || pend.d}</small>
        <span class="jg-gente" data-jn="${pend.id}"></span>
        <span class="jg-hero-pie"><span class="jg-play">▶ ${pend.hecho ? 'Seguir' : 'Jugar ahora'}</span><span class="jg-dots" aria-label="${jugados} de 4 juegos del día">${DIA.map(x => `<i class="${x.ok ? 'ok' : ''}" style="--k:${x.k}"></i>`).join('')}</span></span></button>`
    : `<button class="jg-hero" data-a="bloques" style="--k:#34e0b4;--k2:#2b6dff"><span class="jg-hero-art" aria-hidden="true">${ART.bloques}</span>
        <span class="jg-hero-tag">¡Los 4 del día listos!</span><b>Bloques</b><small>${rec('bloques') ? 'Tu récord: ' + nf(rec('bloques'), 0) + '. ¿Lo superas?' : 'Encaja piezas y encadena combos'}</small>
        <span class="jg-hero-pie"><span class="jg-play">▶ ${bq ? 'Continuar' : 'Jugar'}</span><span class="jg-dots">${DIA.map(x => `<i class="ok" style="--k:${x.k}"></i>`).join('')}</span></span></button>`;
  const tarjeta = (o) => `<button class="jgc${o.ancho ? ' ancho' : ''}${o.ok ? ' ok' : ''}" data-a="${o.a}" data-t="${o.tipo}" style="--k:${o.k};--k2:${o.k2}">
      <span class="jg-art" aria-hidden="true">${ART[o.id]}</span><span class="jg-tags">${o.tags || ''}</span>
      <b>${o.t}${o.med ? ' ' + med(o.med) : ''}</b><small>${o.d}</small>${o.gente ? `<span class="jg-gente" data-jn="${o.id}"></span>` : ''}</button>`;
  const tag = (txt, c = '') => `<i class="jg-tag ${c}">${txt}</i>`;
  const diaTag = x => x.ok ? tag('✓ Hecho', 'ok') : tag('Hoy', 'hoy');
  const P = DIA[0], S = DIA[1], A = DIA[2], F = DIA[3];
  const cartas = [
    tarjeta({ ...P, tipo: 'dia', med: 'palabra', tags: diaTag(P), d: P.hecho || P.d, gente: 1 }),
    tarjeta({ ...S, a: 'sudokul', tipo: 'dia puz', med: 'sudoku', tags: diaTag(S), d: S.hecho || 'Del día y libre, de fácil a difícil', gente: 1 }),
    tarjeta({ ...A, a: 'acueductol', tipo: 'dia puz', med: 'acueducto', tags: diaTag(A), d: A.hecho || 'Del día y tableros libres', gente: 1 }),
    tarjeta({ ...F, a: 'fruterial', tipo: 'dia puz', med: 'fruteria', tags: diaTag(F), d: F.hecho || 'Del día y tandas libres', gente: 1 }),
    tarjeta({ id: 'bloques', a: 'bloques', t: 'Bloques', ancho: 1, tipo: 'puz', k: '#34e0b4', k2: '#2b6dff', med: 'bloques', tags: rec('bloques') ? tag('🏆 ' + nf(rec('bloques'), 0)) : tag('Sin límite'), d: bq ? 'Tienes una partida a medias' : 'Encaja piezas, completa líneas y encadena combos' }),
    tarjeta({ id: 'ajedrez', a: 'ajedrez', t: 'Ajedrez', tipo: 'clas vivo', k: '#e8b86a', k2: '#7a4a1e', med: 'ajedrez', tags: sa.j || sv.j ? tag('En vivo', 'vivo') : tag('Nuevo', 'nuevo'), d: sa.j ? `Tú ${sa.g} – ${sa.p} máquina` : 'Contra la máquina o una persona' }),
    tarjeta({ id: 'c4', a: 'c4', t: 'Conecta 4', tipo: 'clas vivo', k: '#ff4757', k2: '#2a3fd6', med: 'c4', tags: tag('En vivo', 'vivo'), d: sc.j ? `Tú ${sc.g} – ${sc.p} máquina` : 'Alinea cuatro antes que tu rival' })
  ].join('');
  el.innerHTML = `
    <div class="j-perfil"><div class="j-niv"><span>Nivel</span><b>${lv.n}</b></div>
      <div class="j-xp"><div class="j-xp-t"><span>${nf(lv.xp - lv.desde, 0)} / ${nf(lv.hasta - lv.desde, 0)} XP</span><span>🏆 ${store.get('trofeos', 0)} · 🔥 ${rachaVig}</span></div><div class="j-xp-b"><i style="width:${Math.min(100, (lv.xp - lv.desde) / (lv.hasta - lv.desde) * 100)}%"></i></div></div>
      <button class="j-ic" data-son aria-label="Sonido">${conSonido() ? '🔊' : '🔈'}</button></div>
    ${hero}
    <div class="jg-retos"><div class="jg-retos-t"><b>🎯 Retos de hoy</b><span>${R.hechos.length === 3 ? '¡Trofeo ganado!' : `${R.hechos.length} de 3 · trofeo +100 XP`}</span></div>
      <div class="jg-retos-l">${R.ids.map(id => { const r = RETOS.find(x => x.id === id), ok = R.hechos.includes(id); return `<button class="jg-reto${ok ? ' ok' : ''}" data-a="${r.j}"><span class="chk">${ok ? '✓' : ''}</span><span>${r.t}</span></button>`; }).join('')}</div></div>
    <div class="jg-fil" role="tablist" aria-label="Filtrar juegos">${[['todo', 'Todos'], ['dia', '📅 Del día'], ['vivo', '⚡ En vivo'], ['puz', '🧩 Rompecabezas'], ['clas', '♟️ Clásicos']].map(([k, t], i) => `<button role="tab" data-fil="${k}" class="${i ? '' : 'on'}" aria-selected="${!i}">${t}</button>`).join('')}</div>
    <div class="jg-grid">
      <div class="jg-vivo" data-t="vivo"><div class="jg-vivo-t"><i class="jg-pulso"></i><div><b>Juega en vivo</b><small>Contra una persona real, cada uno en su teléfono</small></div></div>
        <div class="jg-vivo-b"><button data-a="ajv"><span aria-hidden="true">♞</span>Ajedrez</button><button data-a="c4v"><span class="c4i" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Conecta 4</button></div></div>
      ${cartas}
    </div>
    ${ligaPortada()}`;
  el.onclick = e => {
    if (e.target.closest('[data-lg-ap]')) { ligaApodo().then(y => { if (y) pintarJuegos(); }); return; }
    if (e.target.closest('[data-lg-rk]')) { ligaRanking(); return; }
    if (e.target.closest('[data-lg-sem]')) { ligaRanking(null, false, 'semana'); return; }
    const fb = e.target.closest('[data-fil]'); if (fb) { filtrarJuegos(el, fb); return; }
    const s = e.target.closest('[data-son]'); if (s) { store.set('jSonido', !conSonido()); s.textContent = conSonido() ? '🔊' : '🔈'; sonar('tic'); return; }
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; metrica('juego:' + a);
    if (a === 'bloques') hojaJuego('Bloques', 'bloques', jBloques);
    else if (a === 'sudoku') hojaJuego(`Sudoku del día #${n}`, 'sudoku', () => jSudoku(true));
    else if (a === 'sudokul') hojaJuego('Sudoku', 'sudoku', () => jSudokuMenu());
    else if (a === 'palabra') hojaJuego(`Enredo del día #${n}`, 'palabra', () => jPalabra(true));
    else if (a === 'acueducto') hojaJuego(`Acueducto del día #${n}`, 'acueducto', () => jAcueducto(true));
    else if (a === 'acueductol') hojaJuego('Acueducto', 'acueducto', jAcueductoMenu);
    else if (a === 'fruteria') hojaJuego(`Frutería del día #${n}`, 'fruteria', () => jFruteria(true));
    else if (a === 'fruterial') hojaJuego('Frutería', 'fruteria', jFruteriaMenu);
    else if (a === 'c4') hojaJuego('Conecta 4', 'c4', jC4Menu);
    else if (a === 'ajedrez') abrirAjedrez(jAjedrezMenuF);
    else if (a === 'c4v') hojaJuego('Conecta 4 en vivo', 'c4', () => { jC4Menu(); irAVivo(); });
    else if (a === 'ajv') abrirAjedrez(() => { jAjedrezMenu(); irAVivo(); }, 'Ajedrez en vivo');
  };
  $('#jStats').textContent = `Nivel ${lv.n} · ${jugados}/4 del día`;
  pulsar(el);
  // La barra de XP se llena a la vista; si ganaste XP desde la última vez, se nota.
  const barra = el.querySelector('.j-xp-b i'), pct = Math.min(100, (lv.xp - lv.desde) / (lv.hasta - lv.desde) * 100);
  if (barra && !QUIETO) {
    const antes = pintarJuegos.xp, pctAntes = antes == null ? 0 : antes >= lv.desde ? (antes - lv.desde) / (lv.hasta - lv.desde) * 100 : 0;
    barra.style.width = pctAntes + '%'; void barra.offsetWidth; requestAnimationFrame(() => { barra.style.width = pct + '%'; });
    if (antes != null && lv.xp > antes) setTimeout(() => { flotarEn(barra, `+${nf(lv.xp - antes, 0)} XP`, 'xp'); brinco(el.querySelector('.j-niv'), 1.15); }, 250);
    if (antes == null) { [...el.children].forEach((h, i) => { if (!h.classList.contains('jg-grid')) aparece(h, 60 + i * 70); }); el.querySelectorAll('.jg-grid>*').forEach((h, i) => aparece(h, 260 + i * 55)); }
  }
  pintarJuegos.xp = lv.xp;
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
const BQ_HEX = ['#34e0b4', '#4cc3ff', '#ff4757', '#ffb020', '#a07cff', '#ff7ac6', '#7bd34f'];
function jBloques() {
  limpiar(); limpiar = () => {};
  const N = 8, op = tomarOp(); let enReto = !!(op && op.reto), S = enReto ? null : store.get('bqJuego', null);
  // Las piezas salen de una semilla: con la misma semilla, dos personas reciben las mismas piezas en el mismo orden (para los retos).
  const azar = T => T.sem ? mulberry32(T.sem * 977 + (T.nr = (T.nr || 0) + 1))() : Math.random();
  const nuevaPieza = T => { const pesos = BQ_FORMAS.map((f, i) => i === 10 ? .5 : f.length >= 5 ? .8 : 1); let r = azar(T) * pesos.reduce((a, b) => a + b), i = 0; while ((r -= pesos[i]) > 0) i++; return { f: BQ_FORMAS[i], c: 1 + Math.floor(azar(T) * BQ_COL) }; };
  const nuevo = (o = enReto ? op : null) => { const sem = o ? o.semilla : semAzar(), T = { g: Array(N * N).fill(0), p: [], pts: 0, combo: 0, sem, nr: 0 };
    T.p = [nuevaPieza(T), nuevaPieza(T), nuevaPieza(T)]; T.lg = ligaNueva('bloques', 'dia', sem, '', o); return T; };
  if (!S) S = nuevo(); else ligaSigue(S, 'bloques', 'dia', S.sem || 0, '', null);
  const reloj = () => { S.lg.reloj = () => S.pz || 0; };   // el rival se compara pieza a pieza
  reloj();
  const cabe = (f, r, c) => f.every(([y, x]) => r + y >= 0 && r + y < N && c + x >= 0 && c + x < N && !S.g[(r + y) * N + c + x]);
  const algunLugar = f => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (cabe(f, r, c)) return true; return false; };
  const guardar = () => { if (!enReto) store.set('bqJuego', S); };
  guardar();
  J.innerHTML = `<div class="bq">${cabecera('bloques')}<div class="bq-hud"><div><small>Puntos</small><b id="bqP">0</b></div><div class="bq-meta" id="bqM"></div><div><small>Récord</small><b id="bqR">0</b></div><div class="bq-combo" id="bqC"></div></div>
    <div class="bq-tab" id="bqT">${Array(N * N).fill(0).map((_, i) => `<i data-i="${i}"></i>`).join('')}</div>
    <div class="bq-bandeja" id="bqB"></div><button class="link-b bq-nuevo" id="bqNuevo">Empezar de nuevo</button></div>`;
  conectarCabecera('bloques'); ligaRival(S.lg, J.querySelector('.bq'));
  const tab = $('#bqT'), celdas = [...tab.children], band = $('#bqB');
  const meta = () => { const p = S.pts, m = p >= 3000 ? null : p >= 1500 ? [3000, 'oro'] : p >= 500 ? [1500, 'plata'] : [500, 'bronce'];
    $('#bqM').innerHTML = m ? `<span><b style="color:${MEDALLA[m[1]][1]}">★ ${MEDALLA[m[1]][0]}</b> a ${nf(m[0], 0)}</span><i style="width:${Math.min(100, p / m[0] * 100)}%"></i>` : '<span><b style="color:#ffc94d">★ Oro asegurado</b></span><i style="width:100%"></i>'; };
  let nuevas = true;   // piezas recién repartidas: entran saltando a la bandeja
  const pinta = () => {
    celdas.forEach((el, i) => { el.className = S.g[i] ? 'c' + S.g[i] : ''; });
    tensoJ.fijar((S.g.filter(Boolean).length / (N * N) - .35) / .4);
    ligaMarca(S.lg, S.pts);
    $('#bqP').textContent = nf(S.pts, 0); $('#bqR').textContent = nf(Math.max(store.get('rec:bloques', 0), S.pts), 0); meta();
    band.innerHTML = S.p.map((p, k) => { if (!p) return '<div class="bq-pz vacio"></div>';
      const h = Math.max(...p.f.map(a => a[0])) + 1, w = Math.max(...p.f.map(a => a[1])) + 1, ok = algunLugar(p.f);
      return `<div class="bq-pz${ok ? '' : ' no'}" data-k="${k}" style="--w:${w};--h:${h}">${p.f.map(([y, x]) => `<i class="c${p.c}" style="grid-row:${y + 1};grid-column:${x + 1}"></i>`).join('')}</div>`; }).join('');
    if (nuevas) { nuevas = false; [...band.children].forEach((el, k) => anima(el, [{ scale: .2, opacity: 0, translate: '0 30px' }, { scale: 1, opacity: 1, translate: '0 0' }], { duration: 420, delay: 80 + k * 90, fill: 'backwards' })); }
  };
  const popup = (txt, i) => { const r = celdas[i].getBoundingClientRect(), b = J.querySelector('.bq').getBoundingClientRect(), el = document.createElement('div'); el.className = 'bq-pop'; el.textContent = txt;
    el.style.left = (r.left - b.left + r.width / 2) + 'px'; el.style.top = (r.top - b.top) + 'px'; J.querySelector('.bq').appendChild(el); setTimeout(() => el.remove(), 900); };
  const apagado = on => celdas.forEach((el, i) => { if (on && S.g[i]) anima(el, [{ filter: 'none' }, { filter: 'grayscale(1) brightness(.55)' }], { duration: 260, delay: Math.floor(i / N) * 45, fill: 'forwards', easing: 'ease-out' });
    if (!on && el.getAnimations) el.getAnimations().forEach(a => a.cancel()); });
  const fin = () => {
    apagado(true); sonar('pierde'); tensoJ.calma();
    const rec = store.get('rec:bloques', 0), nuevoRec = S.pts > rec; if (nuevoRec) store.set('rec:bloques', S.pts); if (!enReto) store.set('bqJuego', null);
    const lgFin = S.lg, rivalFin = enReto && S.lg.rv;
    const medalla = S.pts >= 3000 ? 'oro' : S.pts >= 1500 ? 'plata' : S.pts >= 500 ? 'bronce' : null;
    evento('bloques_pts', { pts: S.pts }); const xp = sumarXP(10 + Math.floor(S.pts / 100) + (nuevoRec ? 20 : 0));
    metrica('juego_fin:bloques');
    const proximo = Math.max(rec, S.pts), reto = !rec || nuevoRec ? `Pasa de ${nf(Math.ceil(proximo * 1.15 / 50) * 50, 0)} puntos` : S.pts >= rec * .85 ? `Rompe tu récord: ${nf(rec + 1, 0)} puntos` : (S.mc || 0) < 3 ? 'Encadena un combo ×3' : `Llega a ${nf(Math.ceil(S.pts * 1.3 / 50) * 50, 0)} puntos`;
    setTimeout(() => finJuego({ id: 'bloques', titulo: rivalFin ? `Reto de ${esc(rivalFin.apodo)}` : 'No quedan jugadas', valor: nf(S.pts, 0), medalla, record: nuevoRec && rec > 0, xp,
      online: { lg: lgFin, info: { pts: S.pts, pz: S.pz || 0, lin: S.lin || 0, mc: S.mc || 0 } },
      vsRec: { actual: S.pts, antes: rec, unidad: ' pts' }, stats: [['🧱', S.pz || 0, 'piezas'], ['✨', S.lin || 0, 'líneas'], ['🔥', '×' + (S.mc || 0), 'mejor combo']],
      escalera: [['bronce', '500 puntos'], ['plata', '1.500 puntos'], ['oro', '3.000 puntos']], reto,
      acciones: [['Otra partida', ov => { enReto = false; J.querySelectorAll('.lg-rv').forEach(x => x.remove()); S = nuevo(); reloj(); ligaRival(S.lg, J.querySelector('.bq')); ov.remove(); apagado(false); nuevas = true; guardar(); pinta(); cascada(celdas, N, 14); }], ['Compartir', () => compartir(`Hice ${nf(S.pts, 0)} puntos en Bloques en Hoy.${medalla ? ' Medalla de ' + MEDALLA[medalla][0] + '.' : ''}\n${location.origin}/#juegos`)]] }), 650);
  };
  const colocar = (k, r, c) => {
    const p = S.p[k]; p.f.forEach(([y, x], j) => { const i = (r + y) * N + c + x; S.g[i] = p.c; celdas[i].className = 'c' + p.c;
      anima(celdas[i], [{ scale: .45 }, { scale: 1.14, offset: .55 }, { scale: 1 }], { duration: 300, delay: j * 16, easing: 'ease-out', fill: 'backwards' }); });
    S.p[k] = null; S.pts += p.f.length; S.pz = (S.pz || 0) + 1; sonar('pon', S.combo);
    const filas = [], cols = [];
    for (let i = 0; i < N; i++) { if ([...Array(N).keys()].every(j => S.g[i * N + j])) filas.push(i); if ([...Array(N).keys()].every(j => S.g[j * N + i])) cols.push(i); }
    const lineas = filas.length + cols.length, borrar = new Set();
    filas.forEach(i => { for (let j = 0; j < N; j++) borrar.add(i * N + j); }); cols.forEach(i => { for (let j = 0; j < N; j++) borrar.add(j * N + i); });
    if (lineas) {
      S.combo++; S.lin = (S.lin || 0) + lineas; S.mc = Math.max(S.mc || 0, S.combo); const ganan = lineas * 10 * lineas + (S.combo > 1 ? S.combo * 10 : 0); S.pts += ganan;
      const cc = $('#bqC'); cc.textContent = lineas > 1 ? `¡${lineas} líneas!` : S.combo > 1 ? `Combo ×${S.combo}` : '¡Línea!'; cc.classList.remove('on'); void cc.offsetWidth; cc.classList.add('on');
      [...borrar].forEach((i, j) => { if (j % 2 === 0) chispasEn(celdas[i], [BQ_HEX[S.g[i] - 1], '#fff'], 5); celdas[i].classList.add('sale'); });
      popup('+' + ganan, [...borrar][Math.floor(borrar.size / 2)]); brinco($('#bqP'), 1.3, 380);
      if (lineas > 1 || S.combo > 2) { sacudir(tab, 4 + lineas * 2); flotarEn(tab, lineas > 1 ? `¡${lineas} líneas! ${elogio()}` : elogio(), 'grande'); }
      sonar(lineas > 1 || S.combo > 1 ? 'combo' : 'ok', S.combo); evento('bloques_lineas', { n: lineas });
    } else S.combo = 0;
    evento('bloques_pts', { pts: S.pts });
    setTimeout(() => {
      borrar.forEach(i => { S.g[i] = 0; });
      if (S.p.every(x => !x)) { S.p = [nuevaPieza(S), nuevaPieza(S), nuevaPieza(S)]; nuevas = true; }
      guardar(); pinta();
      if (!S.p.some(p => p && algunLugar(p.f))) setTimeout(fin, 400);
    }, lineas ? 280 : 0);
  };
  let arr = null;
  const prev = (r, c, f, ok) => { celdas.forEach(x => x.classList.remove('pv', 'pvno', 'pvl')); if (r == null) return; f.forEach(([y, x]) => { const rr = r + y, cc = c + x; if (rr >= 0 && rr < N && cc >= 0 && cc < N) celdas[rr * N + cc].classList.add(ok ? 'pv' : 'pvno'); });
    if (ok) { const g = S.g.slice(); f.forEach(([y, x]) => { g[(r + y) * N + c + x] = 1; }); for (let i = 0; i < N; i++) { if ([...Array(N).keys()].every(j => g[i * N + j])) for (let j = 0; j < N; j++) celdas[i * N + j].classList.add('pvl'); if ([...Array(N).keys()].every(j => g[j * N + i])) for (let j = 0; j < N; j++) celdas[j * N + i].classList.add('pvl'); } } };
  const medida = () => { const a = celdas[0].getBoundingClientRect(), b = celdas[1].getBoundingClientRect(); return { o: a, p: b.left - a.left, w: a.width }; };
  // v133: la casilla de destino sale de la posición del dedo (o del cursor), no del recuadro de la pieza en pantalla.
  // Antes se movía con transform y el brinco de tamaño (scale) también escalaba ese desplazamiento: la pieza se corría
  // hacia abajo y a la derecha tanto más cuanto más lejos estaba del borde (en el computador, casi una casilla) y caía
  // en otro lugar o no cabía. Ahora se mueve con la propiedad translate, que no se escala, y la cuenta es exacta.
  const posTab = (x, y) => { const m = arr.m; return [Math.round((y - m.o.top) / m.p), Math.round((x - m.o.left) / m.p)]; };
  const calcula = () => { if (!arr) return; const [r, c] = posTab(arr.x, arr.y), p = S.p[arr.k]; if (r === arr.r && c === arr.c) return; arr.r = r; arr.c = c; arr.ok = cabe(p.f, r, c); prev(r, c, p.f, arr.ok); };
  const mover = e => { if (!arr) return; e.preventDefault();
    arr.x = e.clientX - arr.dx; arr.y = e.clientY - arr.dy; arr.g.style.translate = `${arr.x}px ${arr.y}px`;
    // la vista previa en el tablero se pinta una vez por cuadro, aunque el dedo mande muchos eventos
    if (!arr.raf) arr.raf = requestAnimationFrame(() => { if (arr) { arr.raf = 0; calcula(); } }); };
  const hc = J.closest('.hoja-c');
  const quieta = on => { if (hc) hc.classList.toggle('bq-quieta', on); document.body.classList.toggle('bq-quieta', on); };
  const soltar = () => { if (!arr) return; if (arr.raf) cancelAnimationFrame(arr.raf); arr.r = null; calcula(); const a = arr; arr = null; prev(null); quieta(false);
    document.removeEventListener('pointermove', mover); document.removeEventListener('pointerup', soltar); document.removeEventListener('pointercancel', soltar);
    const listo = () => { a.g.remove(); a.src.classList.remove('arr'); };
    if (a.ok) { a.g.remove(); a.src.style.visibility = 'hidden'; colocar(a.k, a.r, a.c); return; }   // la pieza ya no vuelve a la bandeja
    const [sx, sy] = centro(a.src), [gx, gy] = centro(a.g);
    const vuelve = anima(a.g, [{ transform: 'none', scale: 1.05, opacity: 1 }, { transform: `translate(${sx - gx}px, ${sy - gy}px)`, scale: .45, opacity: .5 }], { duration: 230, easing: 'ease-in', fill: 'forwards' });
    if (vuelve) { vuelve.onfinish = listo; setTimeout(listo, 400); } else listo(); };
  band.addEventListener('pointerdown', e => {
    const pz = e.target.closest('.bq-pz[data-k]'); if (!pz || arr || !S.p[+pz.dataset.k]) return; e.preventDefault();
    const k = +pz.dataset.k, m = medida();
    const g = document.createElement('div'); g.className = 'bq-pz bq-fant'; g.style.cssText = `--w:${pz.style.getPropertyValue('--w')};--h:${pz.style.getPropertyValue('--h')};--s:${m.w}px;gap:${m.p - m.w}px`;
    g.innerHTML = pz.innerHTML; document.body.appendChild(g);
    const w = g.offsetWidth, h = g.offsetHeight;
    arr = { k, g, src: pz, m, dx: w / 2, dy: h + (e.pointerType === 'mouse' ? -h / 2 : 46), ok: false, r: null, c: null, raf: 0 };
    pz.classList.add('arr'); mover(e); anima(g, [{ scale: .55 }, { scale: 1.06 }], { duration: 200, fill: 'forwards' }); sonar('tic');
    document.addEventListener('pointermove', mover, { passive: false }); document.addEventListener('pointerup', soltar); document.addEventListener('pointercancel', soltar);
    quieta(true);
  });
  // En el celular, el toque sobre la bandeja no debe desplazar la página ni activar gestos del sistema (atrás, inicio, recargar).
  const sinGesto = e => { if (e.cancelable) e.preventDefault(); };
  band.addEventListener('touchstart', e => { if (e.target.closest('.bq-pz[data-k]')) sinGesto(e); }, { passive: false });
  band.addEventListener('touchmove', sinGesto, { passive: false });
  const tocaMueve = e => { if (arr) sinGesto(e); };
  document.addEventListener('touchmove', tocaMueve, { passive: false });
  $('#bqNuevo').onclick = () => { if (S.pts > store.get('rec:bloques', 0)) store.set('rec:bloques', S.pts); const rv = S.lg && S.lg.rv; S = nuevo(); reloj(); if (rv && enReto) S.lg.rv = rv; J.querySelectorAll('.lg-rv').forEach(x => x.remove()); ligaRival(S.lg, J.querySelector('.bq')); guardar(); pinta(); };
  limpiar = () => { if (arr) { if (arr.raf) cancelAnimationFrame(arr.raf); arr.g.remove(); arr = null; } quieta(false); document.removeEventListener('touchmove', tocaMueve);
    document.removeEventListener('pointermove', mover); document.removeEventListener('pointerup', soltar); document.removeEventListener('pointercancel', soltar); };
  // El tablero toma el tamaño que deja libre la pantalla, para que todo quepa sin desplazar y la bandeja quede lejos del borde inferior.
  const bqEl = J.querySelector('.bq');
  const ajusta = () => { if (!hc || !bqEl.isConnected) return; const cs = getComputedStyle(hc), jc = getComputedStyle(J);
    const libre = hc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(jc.paddingTop) - parseFloat(jc.paddingBottom);
    const resto = bqEl.offsetHeight - tab.offsetHeight, w = Math.round(Math.max(240, Math.min(420, libre - resto)));
    if (Math.abs((parseFloat(bqEl.style.getPropertyValue('--bqw')) || 0) - w) > 1) bqEl.style.setProperty('--bqw', w + 'px'); };
  const ro = window.ResizeObserver ? new ResizeObserver(() => requestAnimationFrame(ajusta)) : null;
  if (ro) { ro.observe(hc || J); ro.observe(bqEl); } else window.addEventListener('resize', ajusta);
  const limpiarBase = limpiar; limpiar = () => { limpiarBase(); if (ro) ro.disconnect(); else window.removeEventListener('resize', ajusta); };
  pinta(); ajusta(); entrada(J.querySelector('.bq-tab')); cascada(celdas, N, 14);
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
  // v133: cuántas soluciones tiene (hasta lim), con máscaras de bits por fila, columna y caja. Da lo mismo que la búsqueda
  // de antes (las mismas semillas sacan los mismos tableros), pero es varias veces más rápida: el Difícil ya no congela el teléfono.
  const BITS = []; for (let m = 0; m < 512; m++) { let c = 0; for (let x = m; x; x &= x - 1) c++; BITS[m] = c; }
  const contar = (p, lim) => { let n = 0; const fr = new Int16Array(9), co = new Int16Array(9), ca = new Int16Array(9), vac = [];
    for (let i = 0; i < 81; i++) { const v = p[i], r = Math.floor(i / 9), c = i % 9, b = Math.floor(r / 3) * 3 + Math.floor(c / 3); if (v) { const bit = 1 << (v - 1); fr[r] |= bit; co[c] |= bit; ca[b] |= bit; } else vac.push(i); }
    const R = vac.map(i => Math.floor(i / 9)), Cc = vac.map(i => i % 9), B = vac.map((i, k) => Math.floor(R[k] / 3) * 3 + Math.floor(Cc[k] / 3)), usada = new Uint8Array(vac.length);
    const rec = falta => { if (!falta) { n++; return; }
      let mejor = -1, libres = 0, cuantos = 10;   // la casilla con menos opciones primero
      for (let k = 0; k < vac.length; k++) { if (usada[k]) continue; const l = ~(fr[R[k]] | co[Cc[k]] | ca[B[k]]) & 511, q = BITS[l]; if (q < cuantos) { cuantos = q; mejor = k; libres = l; if (q < 2) break; } }
      if (!cuantos) return; usada[mejor] = 1; const r = R[mejor], c = Cc[mejor], b = B[mejor];
      for (let l = libres; l && n < lim; l &= l - 1) { const bit = l & -l; fr[r] |= bit; co[c] |= bit; ca[b] |= bit; rec(falta - 1); fr[r] &= ~bit; co[c] &= ~bit; ca[b] &= ~bit; }
      usada[mejor] = 0; };
    rec(vac.length); return n; };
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
  const hd = store.get('sudHist', {})[ymd(hoy0())];
  J.innerHTML = `<div class="j-intro">${cabecera('sudoku')}${arte('sudoku')}<div class="tag">Sudoku</div><h3>Llena el tablero sin repetir</h3><p>Cada fila, columna y caja de 3×3 lleva los números del 1 al 9 sin repetir.</p>
    <button class="btn pri ac-dia" data-d>Sudoku del día #${nJuego()}<small style="display:block;font-size:11px;opacity:.85">${hd ? (hd.ok ? `Resuelto en ${fmtT(hd.t)}` : 'En curso, sigue donde ibas') : 'Nivel medio · el mismo para todos'}</small></button>
    <div class="tag" style="margin-top:22px">Libre: elige el nivel</div>
    <div class="sd-niv">${Object.entries(SUD_NIV).map(([k, v]) => `<button class="btn${k === 'medio' ? ' pri' : ''}" data-n="${k}">${v[0]}</button>`).join('')}</div></div>`;
  conectarCabecera('sudoku');
  J.querySelector('[data-d]').onclick = () => { if (J) { const h = J.closest('.hoja'), t = h && h.querySelector('.hoja-top h2'); if (t) t.textContent = `Sudoku del día #${nJuego()}`; } jSudoku(true); };
  J.querySelector('.sd-niv').onclick = e => { const b = e.target.closest('[data-n]'); if (b) jSudoku(false, b.dataset.n); };
}
function jSudoku(diaria, nivel = 'medio') {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), hist = store.get('sudHist', {}), op = tomarOp(), semD = semillaJ() * 7 + 3;
  if (op && !diaria) nivel = op.nivel || nivel;
  let S = diaria ? store.get('sudDia', null) : null;
  if (!S || S.f !== f) {
    const sem = diaria ? semD : op ? op.semilla : semAzar(), { puz, sol } = sudGenerar(mulberry32(sem), SUD_NIV[diaria ? 'medio' : nivel][1]);
    S = { f, puz, sol, val: puz.slice(), notas: {}, err: 0, pistas: 0, t: 0, niv: diaria ? 'medio' : nivel, lg: ligaNueva('sudoku', diaria ? 'dia' : 'libre', sem, diaria ? 'medio' : nivel, op) };
    if (diaria) store.set('sudDia', S);
  } else ligaSigue(S, 'sudoku', 'dia', semD, 'medio', op);
  S.lg.reloj = () => S.t;
  const rival = S.lg.m === 'reto' && S.lg.rv;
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
    ligaMarca(S.lg, llenas());
    $('#sdNt').classList.toggle('on', notas); $('#sdP').textContent = `💡 Pista (${3 - S.pistas})`; $('#sdP').disabled = S.pistas >= 3;
  };
  const medallaDe = () => S.sinLimite ? null : S.err + S.pistas === 0 ? 'oro' : S.err + S.pistas <= 1 ? 'plata' : 'bronce';
  const vacias = S.puz.filter(x => !x).length, llenas = () => S.val.filter((v, i) => !fijo(i) && v === S.sol[i]).length;
  const final = () => {
    clearInterval(iv); S.ok = true; guardar();
    const medalla = medallaDe(), nuevo = diaria ? !hist[f] : true;
    if (diaria) { if (!hist[f]) { hist[f] = { ok: true, t: S.t, err: S.err }; store.set('sudHist', hist); } } else store.set('sudLibres', store.get('sudLibres', 0) + 1);
    if (nuevo) { evento(diaria ? 'sudoku_dia' : 'sudoku_libre', { err: S.err + S.pistas, niv: S.niv }); }
    const xp = nuevo ? sumarXP({ facil: 20, medio: 35, dificil: 50 }[S.niv] + (medalla === 'oro' ? 20 : 0)) : 0;
    if (nuevo) metrica('juego_fin:sudoku');
    const kr = 'sudRec:' + (S.niv || 'medio'), rec = store.get(kr, 0), record = !!rec && S.t < rec; if (!rec || S.t < rec) store.set(kr, S.t);
    const racha = diaria ? rachaDe('sudHist') : 0;
    finJuego({ id: 'sudoku', titulo: diaria ? `Sudoku del día #${nJuego()}` : rival ? `Reto de ${esc(rival.apodo)}` : 'Sudoku ' + SUD_NIV[S.niv][0], valor: fmtT(S.t), medalla, xp, record,
      online: { lg: S.lg, info: { t: S.t, err: S.err, pistas: S.pistas, sl: S.sinLimite ? 1 : 0 } },
      vsRec: { actual: S.t, antes: rec, menor: true, fmt: fmtT }, stats: [['❌', S.err, S.err === 1 ? 'error' : 'errores'], ['💡', S.pistas, S.pistas === 1 ? 'pista' : 'pistas'], diaria ? ['🔥', racha, racha === 1 ? 'día seguido' : 'días seguidos'] : ['🎚️', SUD_NIV[S.niv][0], 'nivel']],
      escalera: [['bronce', 'resuélvelo'], ['plata', 'máximo un error o pista'], ['oro', 'sin errores ni pistas']],
      reto: medalla !== 'oro' ? 'Resuélvelo sin errores ni pistas para el oro' : diaria ? 'Vuelve mañana y alarga tu racha' : `Baja de ${fmtT(Math.max(30, Math.floor(Math.min(S.t, rec || S.t) * .9)))} en nivel ${SUD_NIV[S.niv][0].toLowerCase()}`,
      acciones: diaria ? [['Compartir', () => compartir(`Resolví el Sudoku del día #${nJuego()} en ${fmtT(S.t)}${medalla ? ' con medalla de ' + MEDALLA[medalla][0] : ''} 🧩\n${location.origin}/#juegos`)], ['Jugar uno libre', () => jSudokuMenu()]]
        : [['Otro sudoku', () => jSudokuMenu()], ['Ver tablero', ov => ov.remove()]] });
  };
  const sinVidas = () => {
    sonar('pierde'); tensoJ.calma();
    const ov = document.createElement('div'); ov.className = 'j-fin';
    ov.innerHTML = `<div class="j-fin-c"><div class="score" style="font-size:44px">💔</div><small>Se acabaron las vidas</small><div class="k">Puedes seguir sin límite de errores, pero esta partida ya no da medalla.</div>
      <div class="acc2"><button class="btn pri" data-s>Seguir jugando</button><button class="btn" data-r>${diaria ? 'Salir' : 'Otro sudoku'}</button></div></div>`;
    J.appendChild(ov);
    ov.querySelector('[data-s]').onclick = () => { S.sinLimite = true; guardar(); ov.remove(); pinta(); };
    ov.querySelector('[data-r]').onclick = () => { if (diaria) history.back(); else jSudokuMenu(); };
  };
  J.innerHTML = `<div class="sd">${cabecera('sudoku', `<span class="sd-v" id="sdV"></span>`)}<div class="sd-hud"><span>${diaria ? 'Del día · medio' : rival ? 'Reto · ' + SUD_NIV[S.niv][0] : SUD_NIV[S.niv][0]}</span><span id="sdR">${fmtT(S.t)}</span></div>
    <div class="sd-t" id="sdT"></div><div class="sd-acc"><button class="btn" id="sdNt">✎ Notas</button><button class="btn" id="sdP">💡 Pista</button><button class="btn" id="sdB">⌫ Borrar</button></div><div class="sd-n" id="sdN"></div></div>`;
  conectarCabecera('sudoku'); ligaRival(S.lg, J.querySelector('.sd'), vacias);
  const celda = i => $(`#sdT [data-i="${i}"]`);
  // Fila, columna o caja completa: una ola de luz que sale de la casilla que la cerró.
  const celebrar = i => { const listos = grupos(i).filter(g => g.every(k => S.val[k] === S.sol[k])); if (!listos.length) return;
    sonar('combo', listos.length); const r0 = Math.floor(i / 9), c0 = i % 9;
    chispasEn(celda(i), ['#34e0b4', '#4cc3ff', '#fff'], 10 + listos.length * 6, 1 + listos.length * .3);
    flotarEn(celda(i), listos.length > 1 ? `¡${listos.length === 3 ? 'Triple' : 'Doble'}! ${elogio()}` : elogio());
    [...new Set(listos.flat())].forEach(k => { const d = Math.abs(Math.floor(k / 9) - r0) + Math.abs(k % 9 - c0);
      setTimeout(() => { const b = celda(k); if (b) { b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 700); } }, 10 + d * 45); }); };
  const poner = n => {
    if (sel < 0 || fijo(sel) || S.ok) return;
    if (notas) { const a = S.notas[sel] || []; S.notas[sel] = a.includes(n) ? a.filter(x => x !== n) : [...a, n].sort(); S.val[sel] = 0; sonar('tic'); }
    else {
      if (S.val[sel] === S.sol[sel]) return;
      if (S.val[sel] === n) { sacudir(celda(sel), 4); sonar('mal'); return; }   // v133: repetir el mismo número equivocado ya no quita otra vida
      S.val[sel] = n; delete S.notas[sel];
      if (n !== S.sol[sel]) { S.err++; sonar('mal'); if (!S.sinLimite && S.err === 2) tensoJ.fijar(.95); guardar(); pinta(); sacudir(celda(sel), 5); if (!S.sinLimite) anima($$('#sdV .vida')[3 - S.err], [{ scale: 1.9 }, { scale: 1 }], 420);
        if (S.err >= 3 && !S.sinLimite) setTimeout(sinVidas, 450); return; }
      sonar('pon', n % 5); for (const k in S.notas) if (grupos(sel).flat().includes(+k)) S.notas[k] = S.notas[k].filter(x => x !== n);
      guardar(); pinta(); anima(celda(sel), [{ scale: 1.6, opacity: .2 }, { scale: 1, opacity: 1 }], 340); celebrar(sel);
      if (terminado()) { clearInterval(iv); const ult = sel; setTimeout(() => $$('#sdT button').forEach((b, k) => { const d = Math.abs(Math.floor(k / 9) - Math.floor(ult / 9)) + Math.abs(k % 9 - ult % 9); brinco(b, 1.25, 360, d * 50); }), 450); setTimeout(final, 1500); } return;
    }
    guardar(); pinta();
  };
  $('#sdT').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; sel = +b.dataset.i; pinta(); };
  $('#sdN').onclick = e => { const b = e.target.closest('[data-n]'); if (b) poner(+b.dataset.n); };
  $('#sdNt').onclick = () => { notas = !notas; pinta(); };
  $('#sdP').onclick = () => {
    if (S.pistas >= 3 || S.ok) return;
    let i = sel >= 0 && !fijo(sel) && S.val[sel] !== S.sol[sel] ? sel : S.val.findIndex((v, k) => !fijo(k) && v !== S.sol[k]); if (i < 0) return;
    S.pistas++; S.val[i] = S.sol[i]; delete S.notas[i]; sel = i; sonar('ok'); guardar(); pinta(); anima(celda(i), [{ scale: 1.6, opacity: .2 }, { scale: 1, opacity: 1 }], 340); celebrar(i); if (terminado()) setTimeout(final, 900);
  };
  $('#sdB').onclick = () => { if (sel >= 0 && !fijo(sel) && !S.ok && S.val[sel] !== S.sol[sel]) { S.val[sel] = 0; delete S.notas[sel]; guardar(); pinta(); } };
  const tecla = e => { if (/^[1-9]$/.test(e.key)) poner(+e.key); else if (e.key === 'Backspace' || e.key === 'Delete') $('#sdB').click();
    else if (e.key.startsWith('Arrow') && sel >= 0) { e.preventDefault(); sel = (sel + { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key] + 81) % 81; pinta(); } };
  document.addEventListener('keydown', tecla);
  if (!S.ok) iv = setInterval(() => { if (document.hidden) return; S.t++; $('#sdR').textContent = fmtT(S.t); if (S.t % 5 === 0) guardar(); }, 1000);
  limpiar = () => { clearInterval(iv); guardar(); document.removeEventListener('keydown', tecla); };
  pinta(); entrada($('#sdT')); cascada([...$('#sdT').children], 9, 18); if (S.ok || terminado()) final();
}

/* =========================================================
   ACUEDUCTO · gira los tubos y lleva el agua del tanque a todas las casas
   El tablero sale de un árbol al azar, así que siempre tiene solución.
   ========================================================= */
const AC_NIV = { facil: ['Fácil', 5], medio: ['Medio', 7], dificil: ['Difícil', 9] };
const AC_U = 1, AC_R = 2, AC_D = 4, AC_L = 8;
const acRot = m => ((m << 1) | (m >> 3)) & 15;                 // un giro a la derecha
const acRotN = (m, k) => { for (let i = 0; i < (k % 4 + 4) % 4; i++) m = acRot(m); return m; };
const AC_DIRS = [[AC_U, -1, 0, AC_D], [AC_R, 0, 1, AC_L], [AC_D, 1, 0, AC_U], [AC_L, 0, -1, AC_R]];
function acGenerar(n, rng) {
  // Árbol al azar desde el centro: crece por cualquier punta abierta, así sale con ramas y no un solo pasillo.
  const sol = Array(n * n).fill(0), en = Array(n * n).fill(false), src = Math.floor(n / 2) * n + Math.floor(n / 2);
  en[src] = true; let borde = [src], quedan = n * n - 1;
  while (quedan) {
    const k = Math.floor(rng() * borde.length), i = borde[k], r = Math.floor(i / n), c = i % n;
    const op = AC_DIRS.filter(([, dr, dc]) => { const rr = r + dr, cc = c + dc; return rr >= 0 && rr < n && cc >= 0 && cc < n && !en[rr * n + cc]; });
    const grado = [AC_U, AC_R, AC_D, AC_L].filter(b => sol[i] & b).length;
    if (!op.length) { borde.splice(k, 1); continue; }
    if (grado >= 3 && rng() < .85) continue;   // pocas cruces: se prefiere crecer por otra punta
    const [b, dr, dc, o] = op[Math.floor(rng() * op.length)], j = (r + dr) * n + c + dc;
    sol[i] |= b; sol[j] |= o; en[j] = true; borde.push(j); quedan--;
  }
  // Se revuelve: cada pieza queda girada al azar. Se cuenta el mínimo de toques para resolverlo.
  let base, par;
  do {
    base = sol.map(m => acRotN(m, Math.floor(rng() * 4))); par = 0;
    base.forEach((m, i) => { let k = 0; while (acRotN(m, k) !== sol[i]) k++; par += k; });
  } while (par < n * n * .55);
  return { n, src, sol, base, par };
}
function acAgua(S) {
  // Qué piezas reciben agua desde el tanque y si hay alguna boca abierta.
  const n = S.n, cur = S.base.map((m, i) => acRotN(m, S.giros[i])), con = Array(n * n).fill(false), pila = [S.src]; con[S.src] = true;
  let fuga = false;
  while (pila.length) {
    const i = pila.pop(), r = Math.floor(i / n), c = i % n;
    for (const [b, dr, dc, o] of AC_DIRS) {
      if (!(cur[i] & b)) continue;
      const rr = r + dr, cc = c + dc, j = rr * n + cc;
      if (rr < 0 || rr >= n || cc < 0 || cc >= n || !(cur[j] & o)) { fuga = true; continue; }
      if (!con[j]) { con[j] = true; pila.push(j); }
    }
  }
  return { cur, con, listo: !fuga && con.every(Boolean) };
}
function acSvg(m) {
  const brazos = [[AC_U, 'M50 50V-2'], [AC_R, 'M50 50H102'], [AC_D, 'M50 50V102'], [AC_L, 'M50 50H-2']].filter(([b]) => m & b).map(([, d]) => d).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="ac-tb" d="${brazos}"/><path class="ac-ag" d="${brazos}"/><circle class="ac-tb" cx="50" cy="50" r="13"/><circle class="ac-ag" cx="50" cy="50" r="6"/></svg>`;
}
const AC_CASA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/></svg>';
const AC_TANQUE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c3 3.6 5.5 6.6 5.5 9.6a5.5 5.5 0 0 1-11 0c0-3 2.5-6 5.5-9.6z"/></svg>';
function jAcueductoMenu() {
  const f = ymd(hoy0()), hd = store.get('acuHist', {})[f];
  J.innerHTML = `<div class="j-intro">${cabecera('acueducto')}${arte('acueducto')}<div class="tag">Acueducto</div><h3>Lleva el agua a todas las casas</h3><p>Toca los tubos para girarlos hasta que el agua del tanque llegue a cada casa sin regarse.</p>
    <button class="btn pri ac-dia" data-d>Acueducto del día #${nJuego()}<small style="display:block;font-size:11px;opacity:.85">${hd ? (hd.ok ? `Resuelto en ${fmtT(hd.t)}` : 'En curso') : '7×7 · el mismo para todos'}</small></button>
    <div class="tag" style="margin-top:22px">Libre</div>
    <div class="sd-niv">${Object.entries(AC_NIV).map(([k, v]) => `<button class="btn" data-n="${k}">${v[0]}<small style="display:block;font-size:11px;opacity:.8">${v[1]}×${v[1]}</small></button>`).join('')}</div>
    <div class="rec">${store.get('acuLibres', 0) ? `${plural(store.get('acuLibres'), 'acueducto')} libre${store.get('acuLibres') === 1 ? '' : 's'} resuelto${store.get('acuLibres') === 1 ? '' : 's'}${rachaDe('acuHist') ? ' · racha del día: ' + plural(rachaDe('acuHist'), 'día') : ''}` : (rachaDe('acuHist') ? 'Racha del día: ' + plural(rachaDe('acuHist'), 'día') : 'Aún no has jugado libre')}</div></div>`;
  conectarCabecera('acueducto');
  J.querySelector('[data-d]').onclick = () => jAcueducto(true);
  J.querySelector('.sd-niv').onclick = e => { const b = e.target.closest('[data-n]'); if (b) jAcueducto(false, b.dataset.n); };
}
function acValido(S) {
  try { const n = S.n, m = n * n, L = a => Array.isArray(a) && a.length === m;
    return Number.isInteger(n) && n >= 3 && n <= 12 && L(S.base) && L(S.sol) && L(S.giros) && Array.isArray(S.fijas) && Number.isInteger(S.src) && S.src >= 0 && S.src < m && Number.isInteger(S.par)
      && S.base.every((x, i) => Number.isInteger(x) && x > 0 && x < 16 && [0, 1, 2, 3].some(k => acRotN(x, k) === S.sol[i])) && S.giros.every(Number.isFinite); } catch (e) { return false; }
}
function jAcueducto(diaria, nivel = 'medio') {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), hist = store.get('acuHist', {}), op = tomarOp(), semD = semillaJ() * 13 + 5;
  if (op && !diaria) nivel = op.nivel || nivel;
  let S = diaria ? store.get('acuDia', null) : op ? null : store.get('acuLibre', null);
  if (diaria && (!S || S.f !== f)) S = null;
  if (!diaria && S && (S.ok || S.niv !== nivel)) S = null;
  if (S && !acValido(S)) S = null;   // v140: una partida guardada dañada no debe trabar el juego
  if (!S) {
    const sem = diaria ? semD : op ? op.semilla : semAzar(), n = diaria ? 7 : AC_NIV[nivel][1], g = acGenerar(n, mulberry32(sem));
    S = { f, niv: diaria ? 'medio' : nivel, ...g, giros: Array(n * n).fill(0), fijas: [], mov: 0, pistas: 0, t: 0, ok: false, lg: ligaNueva('acueducto', diaria ? 'dia' : 'libre', sem, diaria ? 'medio' : nivel, op) };
  } else ligaSigue(S, 'acueducto', diaria ? 'dia' : 'libre', diaria ? semD : 0, S.niv, op);
  S.lg.reloj = () => S.t;
  // En un reto (o el del día) el tablero no cambia: "empezar de nuevo" vuelve al inicio del mismo tablero.
  const rival = S.lg.m === 'reto' && S.lg.rv, unico = diaria || !!rival;
  const n = S.n, guardar = () => { if (!rival) store.set(diaria ? 'acuDia' : 'acuLibre', S); };
  let iv = null, A = acAgua(S);
  const casas = () => S.sol.map((m, i) => i !== S.src && [AC_U, AC_R, AC_D, AC_L].filter(b => m & b).length === 1 ? i : -1).filter(i => i >= 0);
  const CASAS = casas();
  const medallaDe = () => S.pistas === 0 && S.mov <= Math.ceil(S.par * 1.25) + 2 ? 'oro' : S.pistas <= 1 && S.mov <= S.par * 2 + 4 ? 'plata' : 'bronce';
  J.innerHTML = `<div class="ac">${cabecera('acueducto')}<div class="bq-hud"><div><small>Giros</small><b id="acG">0</b></div><div><small>${diaria ? `Del día #${nJuego()}` : AC_NIV[S.niv][0]}</small><b id="acT">${fmtT(S.t)}</b></div><div><small>Ideal</small><b>${S.par}</b></div></div>
    <div class="bq-meta" id="acM"></div>
    <div class="ac-t" id="acTab" style="--n:${n}">${S.base.map((m, i) => `<button class="ac-c" data-i="${i}" aria-label="Tubo ${Math.floor(i / n) + 1}-${i % n + 1}"><span class="ac-p" style="transform:rotate(${S.giros[i] * 90}deg)">${acSvg(m)}</span>${i === S.src ? `<span class="ac-o ac-tq">${AC_TANQUE}</span>` : CASAS.includes(i) ? `<span class="ac-o ac-ca">${AC_CASA}</span>` : ''}</button>`).join('')}</div>
    <p class="faint ac-ay">Toca para girar. Mantén presionado para fijar una pieza que ya está bien.</p>
    <div class="sd-acc"><button class="btn" id="acP">💡 Pista</button><button class="btn" id="acR">↺ Revolver de nuevo</button></div></div>`;
  conectarCabecera('acueducto'); ligaRival(S.lg, J.querySelector('.ac'), CASAS.length);
  const tab = $('#acTab'), celdas = [...tab.children];
  const pinta = () => {
    A = acAgua(S);
    celdas.forEach((b, i) => { b.classList.toggle('agua', A.con[i]); b.classList.toggle('fija', S.fijas.includes(i)); });
    const llenas = CASAS.filter(i => A.con[i]).length, m = medallaDe();
    ligaMarca(S.lg, llenas);
    $('#acG').textContent = S.mov;
    $('#acM').innerHTML = `<span>Casas con agua: <b>${llenas} de ${CASAS.length}</b>${S.ok ? '' : ` · vas por medalla de <b style="color:${MEDALLA[m][1]}">${MEDALLA[m][0].toLowerCase()}</b>`}</span><i style="width:${llenas / CASAS.length * 100}%"></i>`;
    $('#acP').textContent = `💡 Pista (${3 - S.pistas})`; $('#acP').disabled = S.pistas >= 3 || S.ok;
  };
  const final = (espera = 0) => {
    clearInterval(iv); S.ok = true; guardar(); pinta();
    // Espera a que el agua termine de llegar antes de celebrar.
    setTimeout(() => { tab.classList.add('lleno'); sonar('combo', 1);
      celdas.forEach((b, i) => brinco(b.firstChild, 1.18, 380, 150 + (Math.floor(i / n) + i % n) * 45));
      CASAS.forEach((i, k) => setTimeout(() => chispasEn(celdas[i], ['#7fe8ff', '#4cc3ff', '#fff'], 8), 300 + k * 80)); }, espera);
    const medalla = medallaDe(), nuevo = diaria ? !(hist[f] && hist[f].ok) : true;
    if (diaria) { if (!(hist[f] && hist[f].ok)) { hist[f] = { ok: true, t: S.t, mov: S.mov }; store.set('acuHist', hist); } }
    else { store.set('acuLibres', store.get('acuLibres', 0) + 1); store.set('acuLibre', null); }
    const kr = 'acuRec:' + n, rec = store.get(kr, 0), record = !rec || S.t < rec; if (record) store.set(kr, S.t);
    if (nuevo) evento(diaria ? 'acu_dia' : 'acu_libre', { med: medalla, n, pistas: S.pistas });
    const xp = nuevo ? sumarXP({ 5: 20, 7: 35, 9: 55 }[n] + (medalla === 'oro' ? 20 : 0)) : 0;
    metrica('juego_fin:acueducto');
    const oroMov = Math.ceil(S.par * 1.25) + 2;
    setTimeout(() => finJuego({ id: 'acueducto', titulo: diaria ? `Acueducto del día #${nJuego()}` : rival ? `Reto de ${esc(rival.apodo)}` : `Acueducto ${AC_NIV[S.niv][0]} · ${n}×${n}`, valor: fmtT(S.t), medalla, record: record && rec > 0, xp,
      online: { lg: S.lg, info: { t: S.t, pistas: Math.max(S.pistas, S.pt || 0), mov: S.mov } },
      vsRec: { actual: S.t, antes: rec, menor: true, fmt: fmtT }, stats: [['🔄', S.mov, 'giros'], ['🎯', S.par, 'ideal'], ['💡', S.pistas, S.pistas === 1 ? 'pista' : 'pistas']],
      escalera: [['bronce', 'lleva el agua a todas las casas'], ['plata', `máximo una pista y ${S.par * 2 + 4} giros`], ['oro', `sin pistas y en ${oroMov} giros o menos`]],
      reto: medalla !== 'oro' ? `Hazlo en ${oroMov} giros o menos, sin pistas` : `Baja de ${fmtT(Math.max(10, Math.floor(Math.min(S.t, rec || S.t) * .85)))}`,
      acciones: diaria ? [['Compartir', () => compartir(`Llevé el agua a todas las casas en el Acueducto del día #${nJuego()}: ${fmtT(S.t)} y ${plural(S.mov, 'giro')}${medalla ? ' · medalla de ' + MEDALLA[medalla][0] : ''} 💧\n${location.origin}/#juegos`)], ['Jugar uno libre', () => jAcueductoMenu()]]
        : [['Otro acueducto', () => jAcueducto(false, S.niv)], ['Cambiar nivel', () => jAcueductoMenu()]] }), 1300 + espera);
  };
  const girar = i => {
    if (S.ok || S.fijas.includes(i)) { if (S.fijas.includes(i)) { sonar('mal'); sacudir(celdas[i], 4); } return; }
    const antes = A.con.filter(Boolean).length, conAntes = A.con.slice();
    S.giros[i]++; S.mov++; celdas[i].firstChild.style.transform = `rotate(${S.giros[i] * 90}deg)`;
    if (S.mov === 1 && !iv) arrancar();
    pinta(); guardar();
    const ahora = A.con.filter(Boolean).length;
    // El agua avanza a la vista: cada tubo que se llena late, y cada casa que recibe agua salta.
    let casaNueva = 0, hasta = 0; const r0 = Math.floor(i / n), c0 = i % n, pasos = new Set();
    sonar('pon');
    A.con.forEach((v, k) => { if (!v || conAntes[k]) return; const d = Math.abs(Math.floor(k / n) - r0) + Math.abs(k % n - c0);
      brinco(celdas[k].firstChild, 1.14, 300, 120 + d * 40); hasta = Math.max(hasta, 160 + d * 40);
      if (!pasos.has(d) && pasos.size < 8) { pasos.add(d); const m = pasos.size; setTimeout(() => sonar('gota', m), 120 + d * 40); }
      if (CASAS.includes(k)) { casaNueva++; setTimeout(() => { saltito(celdas[k].querySelector('.ac-o'), 8); chispasEn(celdas[k], ['#7fe8ff', '#4cc3ff', '#fff'], 9); if (!A.listo) sonar('agua'); }, 160 + d * 40); } });
    if (casaNueva && !A.listo) setTimeout(() => flotarEn(tab, casaNueva > 1 ? `¡${casaNueva} casas con agua!` : '💧 ¡Llegó el agua!'), 200);
    if (A.listo) final(hasta);
  };
  const fijar = i => { if (S.ok) return; const k = S.fijas.indexOf(i); if (k >= 0) S.fijas.splice(k, 1); else S.fijas.push(i); sonar('tic'); vibrar(12); pinta(); guardar(); brinco(celdas[i], k >= 0 ? .9 : 1.1, 260); };
  // Toque corto gira; presionar medio segundo fija o suelta la pieza.
  let pr = null;
  tab.addEventListener('pointerdown', e => { const b = e.target.closest('.ac-c'); if (!b) return; const i = +b.dataset.i; pr = { i, larga: false, t: setTimeout(() => { if (pr && pr.i === i) { pr.larga = true; fijar(i); } }, 480) }; });
  const soltar = e => { if (!pr) return; clearTimeout(pr.t); const p = pr; pr = null; if (e.type === 'pointerup' && !p.larga) { const b = e.target.closest('.ac-c'); if (b && +b.dataset.i === p.i) girar(p.i); } };
  tab.addEventListener('pointerup', soltar); tab.addEventListener('pointercancel', soltar); tab.addEventListener('pointerleave', soltar);
  tab.addEventListener('contextmenu', e => e.preventDefault());
  tab.addEventListener('keydown', e => { const b = e.target.closest('.ac-c'); if (!b) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); girar(+b.dataset.i); } else if (e.key === 'f' || e.key === 'F') fijar(+b.dataset.i); });
  $('#acP').onclick = () => {
    if (S.pistas >= 3 || S.ok) return;
    // Arregla una pieza mal puesta, de preferencia junto al agua para que se note el avance.
    const mal = S.base.map((m, i) => i).filter(i => acRotN(S.base[i], S.giros[i]) !== S.sol[i]);
    if (!mal.length) return;
    const cerca = mal.filter(i => { const r = Math.floor(i / n), c = i % n; return AC_DIRS.some(([, dr, dc]) => { const rr = r + dr, cc = c + dc; return rr >= 0 && rr < n && cc >= 0 && cc < n && A.con[rr * n + cc]; }); });
    const i = (cerca.length ? cerca : mal)[0]; let k = 0; while (acRotN(S.base[i], S.giros[i] + k) !== S.sol[i]) k++;
    S.giros[i] += k; S.pistas++; S.pt = Math.max(S.pt || 0, S.pistas); if (!S.fijas.includes(i)) S.fijas.push(i);
    celdas[i].firstChild.style.transform = `rotate(${S.giros[i] * 90}deg)`; celdas[i].classList.add('pista'); setTimeout(() => celdas[i].classList.remove('pista'), 900);
    if (!iv) arrancar(); sonar('ok'); pinta(); guardar(); if (A.listo) final();
  };
  $('#acR').onclick = () => {
    if (unico && !S.ok) { S.giros = S.giros.map(() => 0); S.fijas = []; S.mov = 0; S.pistas = 0; celdas.forEach(b => { b.firstChild.style.transform = 'rotate(0deg)'; }); pinta(); guardar(); toast('Volviste al tablero inicial'); return; }
    if (unico) { jAcueductoMenu(); return; }
    // v140: sin esto, al salir se volvía a guardar el tablero viejo y «Otro tablero» cargaba el mismo.
    clearInterval(iv); limpiar = () => {}; store.set('acuLibre', null); jAcueducto(false, S.niv);
  };
  $('#acR').textContent = unico ? (S.ok ? 'Jugar uno libre' : '↺ Empezar de nuevo') : '↺ Otro tablero';
  const arrancar = () => { clearInterval(iv); iv = setInterval(() => { if (document.hidden || S.ok) return; S.t++; $('#acT').textContent = fmtT(S.t); if (S.t % 5 === 0) guardar(); }, 1000); };
  if (S.ok) tab.classList.add('lleno'); else if (S.mov) arrancar();
  guardar(); pinta(); entrada(tab); cascada(celdas, n, 26);
  limpiar = () => { clearInterval(iv); guardar(); };
}

/* =========================================================
   FRUTERÍA: ordena las frutas en vasos y prepara los jugos
   ========================================================= */
const FR_FRUTAS = [['mora', '🫐', '#6c5ce7'], ['fresa', '🍓', '#ff4d6d'], ['mango', '🥭', '#ffb020'], ['piña', '🍍', '#f6d743'], ['limón', '🍋', '#c9e85c'],
  ['uva', '🍇', '#9b5de5'], ['coco', '🥥', '#efe6d6'], ['patilla', '🍉', '#ff7a8a'], ['kiwi', '🥝', '#7ccf4a']];
const FR_NIV = { facil: ['Fácil', 5], medio: ['Medio', 7], dificil: ['Difícil', 9] };
const FR_CAP = 4;
const frLleno = v => v.length === FR_CAP && v.every(x => x === v[0]);
// Cuántas piezas iguales hay arriba del vaso.
const frArriba = v => { let k = 0; while (k < v.length && v[v.length - 1 - k] === v[v.length - 1]) k++; return k; };
// ¿Se puede pasar de a hacia b? (b puede ser la canasta, de capacidad 1)
function frPuede(a, b, capB = FR_CAP) {
  if (!a.length || frLleno(a) || b.length >= capB) return false;
  return !b.length || b[b.length - 1] === a[a.length - 1];
}
function frMover(V, i, j, capJ = FR_CAP) {
  const a = V[i], b = V[j], n = Math.min(frArriba(a), capJ - b.length);
  for (let k = 0; k < n; k++) b.push(a.pop());
  return n;
}
// Resolvedor por búsqueda en profundidad (sin canasta): garantiza que todo tablero tenga salida.
function frResolver(V0, lim = 250000) {
  const vistos = new Set(); let nodos = 0;
  const clave = V => V.map(v => v.join('')).sort().join('|');
  const dfs = V => {
    if (V.every(v => !v.length || frLleno(v))) return true;
    if (++nodos > lim) return false;
    const k = clave(V); if (vistos.has(k)) return false; vistos.add(k);
    for (let i = 0; i < V.length; i++) for (let j = 0; j < V.length; j++) {
      if (i === j || !frPuede(V[i], V[j])) continue;
      if (!V[j].length && frArriba(V[i]) === V[i].length) continue;   // mover un vaso de un solo sabor a uno vacío no sirve
      const W = V.map(v => v.slice()); frMover(W, i, j);
      if (dfs(W)) return true;
    }
    return false;
  };
  return dfs(V0.map(v => v.slice()));
}
function frGenerar(k, rng) {
  for (let t = 0; t < 400; t++) {
    const p = shuffle(Array.from({ length: k * FR_CAP }, (_, i) => i % k), rng);
    const V = Array.from({ length: k }, (_, i) => p.slice(i * FR_CAP, i * FR_CAP + FR_CAP));
    V.push([], []);
    // Que no arranque casi armado: ningún vaso con 3 iguales arriba, y ninguno ya completo.
    if (V.some(v => v.length && (frLleno(v) || frArriba(v) >= 3))) continue;
    if (frResolver(V)) return V;
  }
  return null;
}
function jFruteriaMenu() {
  const f = ymd(hoy0()), hd = store.get('frHist', {})[f];
  J.innerHTML = `<div class="j-intro">${cabecera('fruteria')}${arte('fruteria')}<div class="tag">Frutería</div><h3>Ordena las frutas y prepara los jugos</h3><p>Pasa las frutas de vaso en vaso hasta que cada vaso tenga una sola fruta. Cada vaso completo se vuelve jugo.</p>
    <button class="btn pri" data-d>Frutería del día #${nJuego()}<small style="display:block;font-size:11px;opacity:.85">${hd ? (hd.ok ? `Lista en ${fmtT(hd.t)}` : 'En curso') : '7 frutas · la misma para todos'}</small></button>
    <div class="tag" style="margin-top:22px">Libre</div>
    <div class="sd-niv">${Object.entries(FR_NIV).map(([k, v]) => `<button class="btn" data-n="${k}">${v[0]}<small style="display:block;font-size:11px;opacity:.8">${v[1]} frutas</small></button>`).join('')}</div>
    <div class="rec">${store.get('frLibres', 0) ? `${plural(store.get('frLibres'), 'tanda')} libre${store.get('frLibres') === 1 ? '' : 's'} lista${store.get('frLibres') === 1 ? '' : 's'}${rachaDe('frHist') ? ' · racha del día: ' + plural(rachaDe('frHist'), 'día') : ''}` : (rachaDe('frHist') ? 'Racha del día: ' + plural(rachaDe('frHist'), 'día') : 'Aún no has jugado libre')}</div></div>`;
  conectarCabecera('fruteria');
  J.querySelector('[data-d]').onclick = () => jFruteria(true);
  J.querySelector('.sd-niv').onclick = e => { const b = e.target.closest('[data-n]'); if (b) jFruteria(false, b.dataset.n); };
}
// v140: revisa una tanda guardada antes de usarla: vasos de máximo 4, cada fruta exactamente 4 veces (contando la canasta)
// y el tablero inicial completo, para que «Empezar de nuevo» siempre tenga a dónde volver.
function frValido(S) {
  try { const k = S.fr.length, ok = V => Array.isArray(V) && V.every(v => Array.isArray(v) && v.length <= FR_CAP && v.every(x => Number.isInteger(x) && x >= 0 && x < k));
    if (!k || !S.fr.every(i => FR_FRUTAS[i]) || !ok(S.V) || !ok(S.ini) || S.V.length !== S.ini.length || !Array.isArray(S.can) || S.can.length > 1 || !ok([S.can]) || !Array.isArray(S.hist)) return false;
    const cuenta = Array(k).fill(0); [...S.V.flat(), ...S.can].forEach(x => cuenta[x]++);
    const c0 = Array(k).fill(0); S.ini.flat().forEach(x => c0[x]++);
    return cuenta.every(n => n === FR_CAP) && c0.every(n => n === FR_CAP); } catch (e) { return false; }
}
function jFruteria(diaria, nivel = 'medio') {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), hist = store.get('frHist', {}), op = tomarOp(), semD = semillaJ() * 7 + 3;
  if (op && !diaria) nivel = op.nivel || nivel;
  let S = diaria ? store.get('frDia', null) : op ? null : store.get('frLibre', null);
  if (diaria && (!S || S.f !== f)) S = null;
  if (!diaria && S && (S.ok || S.niv !== nivel)) S = null;
  if (S && !frValido(S)) S = null;   // v140: una tanda guardada dañada no debe trabar el juego
  if (!S) {
    const sem = diaria ? semD : op ? op.semilla : semAzar(), k = diaria ? 7 : FR_NIV[nivel][1], rng = mulberry32(sem);
    const V = frGenerar(k, rng), orden = shuffle(FR_FRUTAS.map((_, i) => i), rng).slice(0, k);   // qué frutas salen hoy
    S = { f, niv: diaria ? 'medio' : nivel, ini: V, V: V.map(v => v.slice()), fr: orden, can: [], usoCan: false, desh: 0, mov: 0, t: 0, ok: false, hist: [], lg: ligaNueva('fruteria', diaria ? 'dia' : 'libre', sem, diaria ? 'medio' : nivel, op) };
  } else ligaSigue(S, 'fruteria', diaria ? 'dia' : 'libre', diaria ? semD : 0, S.niv, op);
  S.lg.reloj = () => S.t;
  const rival = S.lg.m === 'reto' && S.lg.rv, unico = diaria || !!rival;
  const guardar = () => { if (!rival) store.set(diaria ? 'frDia' : 'frLibre', S); };
  const FR = i => FR_FRUTAS[S.fr[i]];
  let iv = null, sel = null;   // sel: índice del vaso elegido, o 'c' para la canasta
  const medallaDe = () => !S.usoCan && S.desh === 0 ? 'oro' : S.desh <= 3 ? 'plata' : 'bronce';
  J.innerHTML = `<div class="fr">${cabecera('fruteria')}<div class="bq-hud"><div><small>Movidas</small><b id="frMv">0</b></div><div><small>${diaria ? `Del día #${nJuego()}` : FR_NIV[S.niv][0]}</small><b id="frT">${fmtT(S.t)}</b></div><div><small>Jugos</small><b id="frJ">0</b></div></div>
    <div class="bq-meta" id="frM"></div>
    <div class="fr-mesa" id="frMesa"></div>
    <div class="fr-can-w"><button class="fr-can" id="frCan" aria-label="Canasta"><span class="fr-can-t">Canasta</span><span class="fr-can-h" id="frCanH"></span></button><p class="faint">Guarda una fruta cuando te trabes. Usarla quita el oro.</p></div>
    <div class="sd-acc"><button class="btn" id="frD">↶ Deshacer</button><button class="btn" id="frR">↺ Empezar de nuevo</button></div></div>`;
  conectarCabecera('fruteria'); ligaRival(S.lg, J.querySelector('.fr'), S.fr.length);
  const mesa = $('#frMesa');
  const pieza = (x, cls = '') => `<i class="fr-p${cls}" style="--c:${FR(x)[2]}">${FR(x)[1]}</i>`;
  const pinta = (nuevos = null) => {
    const jugos = S.V.filter(frLleno).length, total = S.fr.length, m = medallaDe();
    mesa.style.setProperty('--n', S.V.length <= 5 ? S.V.length : Math.ceil(S.V.length / 2));
    mesa.innerHTML = S.V.map((v, i) => {
      const listo = frLleno(v), arriba = sel === i ? frArriba(v) : 0;
      return `<button class="fr-v${listo ? ' jugo' : ''}${sel === i ? ' sel' : ''}" data-v="${i}" aria-label="Vaso ${i + 1}${listo ? ': jugo de ' + FR(v[0])[0] : ''}"${listo ? ` style="--c:${FR(v[0])[2]}"` : ''}>
        ${listo ? `<span class="fr-jugo"><b>${FR(v[0])[1]}</b><small>Jugo de ${FR(v[0])[0]}</small></span>` : v.map((x, k) => pieza(x, (k >= v.length - arriba ? ' alza' : '') + (nuevos && nuevos.v === i && k >= v.length - nuevos.n ? ' cae' : ''))).join('')}</button>`;
    }).join('');
    $('#frCanH').innerHTML = S.can.length ? pieza(S.can[0], (sel === 'c' ? ' alza' : '') + (nuevos && nuevos.v === 'c' ? ' cae' : '')) : '';
    $('#frCan').classList.toggle('sel', sel === 'c');
    ligaMarca(S.lg, jugos);
    $('#frMv').textContent = S.mov; $('#frJ').textContent = `${jugos}/${total}`;
    $('#frM').innerHTML = `<span>Jugos listos: <b>${jugos} de ${total}</b>${S.ok ? '' : ` · vas por medalla de <b style="color:${MEDALLA[m][1]}">${MEDALLA[m][0].toLowerCase()}</b>`}</span><i style="width:${jugos / total * 100}%"></i>`;
    $('#frD').disabled = !S.hist.length || S.ok;
  };
  const hayJugada = () => {
    const T = [...S.V.map(v => [v, FR_CAP]), [S.can, 1]];
    return T.some(([a], i) => T.some(([b, cap], j) => i !== j && frPuede(a, b, cap)));
  };
  const final = () => {
    clearInterval(iv); S.ok = true; sel = null; guardar();
    setTimeout(() => { if (!mesa.isConnected) return; pinta(); sonar('combo', 2); [...mesa.children].forEach((g, i) => saltito(g, 18, 100 + i * 70)); }, 650);
    const medalla = medallaDe(), nuevo = diaria ? !(hist[f] && hist[f].ok) : true, k = S.fr.length;
    if (diaria) { if (nuevo) { hist[f] = { ok: true, t: S.t, mov: S.mov }; store.set('frHist', hist); } }
    else { store.set('frLibres', store.get('frLibres', 0) + 1); store.set('frLibre', null); }
    const kr = 'frRec:' + k, rec = store.get(kr, 0), record = !rec || S.t < rec; if (record) store.set(kr, S.t);
    if (nuevo) evento(diaria ? 'fr_dia' : 'fr_libre', { med: medalla, k });
    const xp = nuevo ? sumarXP({ 5: 20, 7: 35, 9: 55 }[k] + (medalla === 'oro' ? 20 : 0)) : 0;
    metrica('juego_fin:fruteria');
    setTimeout(() => finJuego({ id: 'fruteria', titulo: diaria ? `Frutería del día #${nJuego()}` : rival ? `Reto de ${esc(rival.apodo)}` : `Frutería ${FR_NIV[S.niv][0]} · ${k} frutas`, valor: fmtT(S.t), medalla, record: record && rec > 0, xp,
      online: { lg: S.lg, info: { t: S.t, desh: Math.max(S.desh, S.dt || 0), can: S.usoCan || S.uc ? 1 : 0, mov: S.mov } },
      vsRec: { actual: S.t, antes: rec, menor: true, fmt: fmtT }, stats: [['🍹', k, 'jugos'], ['👆', S.mov, 'movidas'], ['↩️', S.desh, S.desh === 1 ? 'deshacer' : 'deshechas'], ['🧺', S.usoCan ? 'Sí' : 'No', 'canasta']],
      escalera: [['bronce', 'prepara todos los jugos'], ['plata', 'deshaz máximo 3 veces'], ['oro', 'sin deshacer y sin canasta']],
      reto: medalla !== 'oro' ? 'Prepara todos los jugos sin deshacer ni usar la canasta' : `Baja de ${fmtT(Math.max(10, Math.floor(Math.min(S.t, rec || S.t) * .85)))}`,
      acciones: diaria ? [['Compartir', () => compartir(`Preparé los ${k} jugos de la Frutería del día #${nJuego()}: ${fmtT(S.t)} y ${plural(S.mov, 'movida')}${medalla ? ' · medalla de ' + MEDALLA[medalla][0] : ''} ${S.fr.map(i => FR_FRUTAS[i][1]).join('')}\n${location.origin}/#juegos`)], ['Jugar una libre', () => jFruteriaMenu()]]
        : [['Otra tanda', () => jFruteria(false, S.niv)], ['Cambiar nivel', () => jFruteriaMenu()]] }), 1200);
  };
  const tocar = d => {   // d: índice de vaso o 'c'
    if (S.ok) return;
    const vaso = x => x === 'c' ? $('#frCan') : mesa.querySelector(`[data-v="${x}"]`);
    const menea = x => anima(vaso(x), [{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '4deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], { duration: 380, easing: 'ease-out' });
    if (sel === null) {
      const src = d === 'c' ? S.can : S.V[d];
      if (!src.length || (d !== 'c' && frLleno(src))) { sonar('mal'); sacudir(vaso(d), 5); return; }
      sel = d; sonar('tic'); pinta(); menea(d); return;
    }
    if (sel === d) { sel = null; pinta(); return; }
    const a = sel === 'c' ? S.can : S.V[sel], b = d === 'c' ? S.can : S.V[d], cap = d === 'c' ? 1 : FR_CAP;
    if (!frPuede(a, b, cap)) {
      // Si el destino también tiene fruta, cambia la selección a ese vaso.
      if (d !== 'c' && S.V[d].length && !frLleno(S.V[d])) { sel = d; sonar('tic'); pinta(); menea(d); return; }
      sonar('mal'); sel = null; pinta(); sacudir(vaso(d), 6); return;
    }
    const de = sel;
    S.hist.push({ V: S.V.map(v => v.slice()), can: S.can.slice(), uso: S.usoCan }); if (S.hist.length > 60) S.hist.shift();
    const antes = S.V.filter(frLleno).length;
    const T = [...S.V, S.can], ia = sel === 'c' ? S.V.length : sel, ib = d === 'c' ? S.V.length : d;
    const n = frMover(T, ia, ib, cap);
    // Dónde estaban las frutas que se van a mover, para que vuelen de un vaso al otro.
    const desde = [...vaso(de).querySelectorAll('.fr-p')].slice(-n).reverse().map(e => e.getBoundingClientRect());
    if (d === 'c') S.usoCan = S.uc = true;
    S.mov++; sel = null; if (!iv) arrancar();
    const ahora = S.V.filter(frLleno).length;
    guardar(); pinta({ v: d, n });
    const llegan = [...vaso(d).querySelectorAll('.fr-p')].slice(-n).reverse();
    llegan.forEach((el, k) => { const o = desde[k], r = el.getBoundingClientRect(); if (!o || !el.animate || QUIETO) return; el.classList.remove('cae');
      const dx = o.left - r.left, dy = o.top - r.top;
      anima(el, [{ translate: `${dx}px ${dy}px`, scale: 1.1 }, { translate: `${dx * .45}px ${Math.min(dy, 0) * .55 - 64}px`, scale: 1.15, offset: .45 }, { translate: '0 0', scale: 1 }], { duration: 400, delay: k * 55, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' }); });
    const vuelan = llegan.length && !QUIETO && !!llegan[0].animate, cae = k => vuelan ? 370 + k * 55 : k * 60;
    if (vuelan) sonar('vuela');
    const alto = (d === 'c' ? S.can : S.V[d]).length - llegan.length;
    llegan.forEach((_, k) => setTimeout(() => sonar('pon', alto + k), cae(k)));
    setTimeout(() => {
      if (ahora > antes) {
        const b2 = vaso(d), fr = FR(S.V[d][0]); if (b2) b2.classList.add('licua');
        sonar('jugo'); chispasEn(b2, [fr[2], '#fff', fr[2]], 16, 1.3); flotarEn(b2, `¡Jugo de ${fr[0]}!`);
      } else if (llegan[0]) brinco(vaso(d), 1.05, 260);
    }, cae(Math.max(0, llegan.length - 1)) + (ahora > antes ? 90 : 0));
    if (S.V.every(v => !v.length || frLleno(v)) && !S.can.length) { final(); return; }
    if (!hayJugada()) toast(unico ? 'No quedan movidas: toca Deshacer o Empezar de nuevo' : 'No quedan movidas: toca Deshacer u Otra tanda');
  };
  mesa.onclick = e => { const b = e.target.closest('[data-v]'); if (b) tocar(+b.dataset.v); };
  $('#frCan').onclick = () => tocar('c');
  $('#frD').onclick = () => { const h = S.hist.pop(); if (!h || S.ok) return; S.V = h.V; S.can = h.can; S.usoCan = h.uso; S.desh++; S.dt = Math.max(S.dt || 0, S.desh); S.mov++; sel = null; sonar('tic'); guardar(); pinta(); };
  $('#frR').onclick = () => {
    if (unico && !S.ok) { S.V = S.ini.map(v => v.slice()); S.can = []; S.hist = []; S.mov = 0; S.desh = 0; S.usoCan = false; sel = null; guardar(); pinta(); toast('Volviste al tablero inicial'); return; }
    if (unico) { jFruteriaMenu(); return; }
    // v140: sin esto, al salir se volvía a guardar la tanda vieja y «Otra tanda» cargaba la misma. Si esa tanda se había
    // quedado sin movidas, el juego quedaba pegado para siempre en ese teléfono (reiniciar la app o borrar la caché no la quitaba).
    clearInterval(iv); limpiar = () => {}; store.set('frLibre', null); jFruteria(false, S.niv);
  };
  $('#frR').textContent = unico ? (S.ok ? 'Jugar una libre' : '↺ Empezar de nuevo') : '↺ Otra tanda';
  const arrancar = () => { clearInterval(iv); iv = setInterval(() => { if (document.hidden || S.ok) return; S.t++; $('#frT').textContent = fmtT(S.t); if (S.t % 5 === 0) guardar(); }, 1000); };
  if (!S.ok && S.mov) arrancar();
  guardar(); pinta(); entrada(mesa); [...mesa.children].forEach((g, i) => aparece(g, 60 + i * 50));
  // v140: si la tanda guardada ya no tenía movidas, se avisa al abrirla (antes parecía pegada).
  if (!S.ok && S.mov && !hayJugada()) setTimeout(() => toast(unico ? 'Esta tanda se quedó sin movidas: toca Deshacer o Empezar de nuevo' : 'Esta tanda se quedó sin movidas: toca Deshacer u Otra tanda'), 700);
  limpiar = () => { clearInterval(iv); guardar(); };
}

/* =========================================================
   CONECTA 4 contra la máquina
   ========================================================= */
const C4_NIV = { facil: ['Fácil', 2, 'bronce'], normal: ['Normal', 4, 'plata'], dificil: ['Difícil', 6, 'oro'] };
function jC4Menu() {
  const st = store.get('c4Stats', { g: 0, p: 0, e: 0, j: 0 });
  J.innerHTML = `<div class="j-intro">${cabecera('c4')}${arte('c4')}<div class="tag">Conecta 4</div><h3>Alinea cuatro antes que la máquina</h3><p>Tú juegas con las fichas verdes y empiezas. Elige qué tan difícil quieres a tu rival.</p>
    <div class="sd-niv">${Object.entries(C4_NIV).map(([k, v]) => `<button class="btn${k === 'normal' ? ' pri' : ''}" data-n="${k}">${v[0]}<small style="display:block;font-size:11px;opacity:.8">medalla ${MEDALLA[v[2]][0].toLowerCase()}</small></button>`).join('')}</div>
    <div class="rec">${st.j ? `Marcador: Tú ${st.g} – ${st.p} Máquina · empates ${st.e}` : 'Aún no has jugado'}</div>${ligaC4Menu()}</div>`;
  conectarCabecera('c4');
  J.querySelector('.sd-niv').onclick = e => { const b = e.target.closest('[data-n]'); if (b) jC4(b.dataset.n); };
  J.querySelector('.lg-c4m').onclick = e => { const b = e.target.closest('[data-lv]'); if (b) ligaDuelo(b.dataset.lv); };
  J.querySelector('.lg-c4m [data-cod]').onsubmit = e => { e.preventDefault(); const c = ligaCodLeer(e.target); if (c) ligaDuelo('unir', c); };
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
  // v133: la máquina piensa igual que antes (mismas jugadas), pero mucho más rápido: solo revisa si la última ficha hizo
  // cuatro en línea, y las 69 líneas posibles del tablero se calculan una vez. En Difícil un teléfono tardaba segundos.
  const VENT = []; for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const w = []; for (let k = 0; k < 4; k++) { const y = r + dr * k, x = c + dc * k; if (y < 0 || y >= F || x < 0 || x >= C) break; w.push(y * C + x); } if (w.length === 4) VENT.push(w); }
  const POR = Array.from({ length: C * F }, (_, i) => VENT.filter(w => w.includes(i)));
  const ganaEn = (g, i) => { const p = g[i]; return POR[i].some(w => g[w[0]] === p && g[w[1]] === p && g[w[2]] === p && g[w[3]] === p); };
  const valV = (m, o, e) => m === 4 ? 1000 : m === 3 && e === 1 ? 6 : m === 2 && e === 2 ? 2 : o === 3 && e === 1 ? -5 : 0;
  const neto = g => { let s = 0; for (let r = 0; r < F; r++) { const v = g[r * C + 3]; if (v === 2) s += 3; else if (v === 1) s -= 3; }
    for (const w of VENT) { let a = 0, b = 0; for (const i of w) { const v = g[i]; if (v === 2) a++; else if (v === 1) b++; } const e = 4 - a - b; s += valV(a, b, e) - valV(b, a, e); }
    return s; };
  const minimax = (g, d, a, b, max, u = -1) => {
    if (u >= 0 && ganaEn(g, u)) return [null, g[u] === 2 ? 1e6 + d : -1e6 - d];
    const vals = ORD.filter(c => fila(g, c) >= 0); if (!vals.length) return [null, 0]; if (!d) return [null, neto(g)];
    let mejor = vals[0], v = max ? -Infinity : Infinity;
    for (const c of vals) { const i = fila(g, c) * C + c; g[i] = max ? 2 : 1; const s = minimax(g, d - 1, a, b, !max, i)[1]; g[i] = 0;
      if (max ? s > v : s < v) { v = s; mejor = c; } if (max) a = Math.max(a, v); else b = Math.min(b, v); if (a >= b) break; }
    return [mejor, v]; };
  const st0 = store.get('c4Stats', { g: 0, p: 0, e: 0, j: 0 });
  J.innerHTML = `<div class="c4">${cabecera('c4')}<div class="c4-marc"><span class="yo">Tú <b>${st0.g}</b></span><span class="vs">${C4_NIV[niv][0]}</span><span class="el"><b>${st0.p}</b> Máquina</span></div>
    <div class="c4-msg" id="c4M">Tu turno</div>
    <div class="c4-t" id="c4T">${Array(C * F).fill(0).map((_, i) => `<i data-c="${i % C}" data-r="${Math.floor(i / C)}"></i>`).join('')}</div><div class="c4-acc" id="c4A"></div></div>`;
  conectarCabecera('c4');
  const celdas = [...$('#c4T').children];
  const pinta = linea => celdas.forEach((el, i) => { el.className = (g[i] ? 'p' + g[i] : '') + (i === ult ? ' cae' : '') + (linea && linea.includes(i) ? ' gan' : ''); if (i === ult) el.style.setProperty('--d', Math.floor(i / C) + 1); });
  const terminar = (res, linea) => { fin = true; pinta(linea);
    if (linea) setTimeout(() => linea.forEach((i, k) => setTimeout(() => chispasEn(celdas[i], res === 'g' ? ['#34e0b4', '#9cf5dc', '#fff'] : ['#ff4757', '#ffb0b8'], 7), k * 70)), 380);
    if (res === 'g') setTimeout(() => flotarEn($('#c4T'), elogio(), 'grande'), 420); else if (res === 'p') setTimeout(() => sacudir($('#c4T'), 7), 380); const st = store.get('c4Stats', { g: 0, p: 0, e: 0, j: 0 }); st.j++; st[res]++; st.r = res === 'g' ? (st.r || 0) + 1 : 0; store.set('c4Stats', st);
    evento('c4', { res, niv }); metrica('juego:c4_' + res);
    $('#c4M').textContent = res === 'g' ? '¡Ganaste!' : res === 'p' ? 'Ganó la máquina' : 'Empate';
    const xp = sumarXP(res === 'g' ? { facil: 15, normal: 30, dificil: 50 }[niv] : 5);
    const nivs = Object.keys(C4_NIV), sube = nivs[nivs.indexOf(niv) + 1];
    setTimeout(() => finJuego({ id: 'c4', titulo: `Nivel ${C4_NIV[niv][0].toLowerCase()} · marcador total`, valor: `${st.g} – ${st.p}`, perdio: res === 'p',
      veredicto: res === 'g' ? '¡Le ganaste a la máquina!' : res === 'p' ? 'La máquina ganó esta' : '¡Empate!',
      stats: [['🟢', g.filter(x => x === 1).length, 'fichas tuyas'], ['🔥', st.r, st.r === 1 ? 'victoria seguida' : 'victorias seguidas'], ['🎮', st.j, st.j === 1 ? 'partida' : 'partidas']],
      reto: res === 'g' ? (sube ? `Sube a ${C4_NIV[sube][0].toLowerCase()} y gana la medalla de ${MEDALLA[C4_NIV[sube][2]][0].toLowerCase()}` : 'Gana 3 seguidas en difícil') : `Revancha: gánale en ${C4_NIV[niv][0].toLowerCase()}`,
      medalla: res === 'g' ? C4_NIV[niv][2] : null, xp, acciones: [['Revancha', () => jC4(niv)], ['Cambiar nivel', () => jC4Menu()], ['Ver tablero', ov => ov.remove()]] }), 1300);
    if (res === 'p') sonar('pierde'); tensoJ.calma(); };
  const jugar = (c, p) => { const r = fila(g, c); if (r < 0) { sacudir(celdas[c], 4); sonar('mal'); return false; } g[r * C + c] = p; ult = r * C + c; pinta(); tensoJ.fijar(g.filter(Boolean).length / (C * 6) * 1.1);
    setTimeout(() => { sonar('pon', p === 1 ? 1 : 0); vibrar(8); }, QUIETO ? 0 : 335); return true; };
  $('#c4T').onclick = e => {
    const b = e.target.closest('[data-c]'); if (!b || fin || turno !== 1) return;
    if (!jugar(+b.dataset.c, 1)) return;
    let L = gana(g, 1); if (L) return terminar('g', L); if (!g.includes(0)) return terminar('e');
    turno = 2; $('#c4M').textContent = 'Piensa la máquina…'; $('#c4M').classList.add('piensa'); setTimeout(() => !fin && sonar('piensa'), 380);
    setTimeout(() => { if (!celdas[0].isConnected || fin) return; const [c] = minimax(g.slice(), prof, -Infinity, Infinity, true); jugar(c, 2); turno = 1; $('#c4M').textContent = 'Tu turno'; $('#c4M').classList.remove('piensa');
      L = gana(g, 2); if (L) return terminar('p', L); if (!g.includes(0)) terminar('e'); }, 650);
  };
  // Al pasar el dedo o el mouse por una columna, se ilumina donde caería la ficha.
  const marca = e => { const b = e.target.closest && e.target.closest('[data-c]'); const c = b && !fin && turno === 1 ? +b.dataset.c : -1;
    celdas.forEach((el, i) => el.classList.toggle('mira', i % C === c)); };
  $('#c4T').addEventListener('pointermove', marca); $('#c4T').addEventListener('pointerleave', () => celdas.forEach(el => el.classList.remove('mira')));
  pinta(); entrada($('#c4T')); cascada(celdas, C, 24);
}

/* =========================================================
   ENREDO DEL DÍA (v115, antes Revuelto; nombre y mesa nueva en v116): cinco palabras con las letras revueltas y una pista.
   Reemplaza a la Palabra (5 letras, 6 intentos), que costaba arrancar. Usa el mismo id ('palabra'),
   la misma semilla del día y las mismas claves (palHist, palProg) con v: 2, así no se pierde la racha.
   ========================================================= */
const RV_LARGOS = [4, 5, 5, 6, 7];
// Tres niveles del día (v117). El Medio es el de siempre: misma semilla, mismas claves y el único que cuenta para el ranking.
// Fácil y Difícil son también iguales para todos, con su propio historial; se pueden retar por enlace.
const RV_NIV = {
  facil: { n: 'Fácil', d: 'Palabras cortas con la primera letra ya puesta', largos: [4, 4, 5, 5, 5], h: 'palHist_f', p: 'palProg_f', m: 'rvMejor_f', ini: 1, o: 1, k: '#2ec27e' },
  medio: { n: 'Medio', d: 'De 4 a 7 letras. Cuenta para el ranking', largos: RV_LARGOS, h: 'palHist', p: 'palProg', m: 'rvMejor', ini: 0, o: 0, k: '#ffb020' },
  dificil: { n: 'Difícil', d: 'Palabras de 7 y 8 letras con 3 letras de más que no van', largos: [7, 8, 8, 8, 8], h: 'palHist_d', p: 'palProg_d', m: 'rvMejor_d', ini: 0, o: 2, tr: 3, k: '#ff5a5f' }
};
const RV_NIVS = ['facil', 'medio', 'dificil'];
const rvNivel = () => { const k = store.get('rvNivel', 'medio'); return RV_NIV[k] ? k : 'medio'; };
const rvHoyDe = (nv, f) => (h => h && h.v === 2 ? h : null)(store.get(RV_NIV[nv].h, {})[f || ymd(hoy0())]);
const rvHoyAlguno = () => rvHoyDe('medio') || rvHoyDe('dificil') || rvHoyDe('facil');
// La racha cuenta cualquier nivel jugado ese día (y las partidas de la Palabra vieja).
function rvRacha() {
  const H = RV_NIVS.map(k => store.get(RV_NIV[k].h, {})), ok = d => H.some(h => h[d] && h[d].ok);
  let d = hoy0(), c = 0; if (!ok(ymd(d))) d = addD(d, -1);
  while (ok(ymd(d))) { c++; d = addD(d, -1); }
  return c;
}
const rvNorm = s => s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ').toUpperCase();
const rvBonita = w => w.charAt(0).toUpperCase() + w.slice(1);
const RV_PAL = (() => { const o = []; Object.entries(RV_BANCO).forEach(([k, txt], c) => { const [ic, pista] = k.split('|'); txt.split(' ').forEach(w => o.push({ w, l: rvNorm(w), c, ic, pista })); }); return o; })();
// Revuelve sin dejar la palabra casi armada (ni empezando por su primera letra, si se puede).
function rvRevolver(l, r) {
  let mejor = null;
  for (let k = 0; k < 40; k++) {
    const a = shuffle([...l], r); if (a.join('') === l) continue;
    const fijas = a.filter((x, q) => x === l[q]).length;
    if (!mejor || fijas < mejor.f) mejor = { a, f: fijas };
    if (fijas <= Math.floor(l.length / 4) && a[0] !== l[0]) return a;
  }
  return mejor ? mejor.a : [...l].reverse();
}
// Difícil (v119): letras de más que no están en la palabra, mezcladas con las buenas.
// Salen de la semilla, así que un reto o el del día traen las mismas trampas para todos.
const RV_TRAMPA = 'AEIOURSNLTCDMPBGV';
function rvConTrampas(p, r, tr) {
  const rev = rvRevolver(p.l, r); if (!tr) return { ...p, rev };
  const ops = [...RV_TRAMPA].filter(x => !p.l.includes(x)), extra = [];
  while (extra.length < tr && ops.length) extra.push(ops.splice(Math.floor(r() * ops.length), 1)[0]);
  extra.forEach(x => rev.splice(Math.floor(r() * (rev.length + 1)), 0, x));
  return { ...p, rev, tr: extra.length };
}
// Una palabra por largo, cada una de una pista distinta.
function rvElegir(sem, largos = RV_LARGOS, tr = 0) {
  const r = mulberry32(sem), usadas = new Set(), out = [];
  for (const n of largos) {
    let ops = RV_PAL.filter(p => p.l.length === n && !usadas.has(p.c)); if (!ops.length) ops = RV_PAL.filter(p => p.l.length === n);
    const p = ops[Math.floor(r() * ops.length)]; usadas.add(p.c); out.push(p);
  }
  return out.map(p => rvConTrampas(p, r, tr));
}
// Las del día recorren cada lista en un orden fijo, de 3 en 3: una palabra no vuelve en semanas.
// Depende solo de la semilla (y del nivel): un reto del día, abierto otro día, sale igual.
const RV_ORDEN = {};
function rvPalabras(sem, nv = 'medio') {
  const NV = RV_NIV[nv] || RV_NIV.medio, L0 = NV.largos;
  const b = (sem - 1) / 13, s = String(b);
  if (!Number.isInteger(b) || !/^20\d{6}$/.test(s)) return rvElegir(sem, L0, NV.tr);
  const dia = Math.round((new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6)) - new Date(2026, 0, 1)) / 864e5);
  // Fácil y Difícil no repiten ninguna palabra del Medio de ese mismo día.
  const evita = NV.o ? new Set(rvPalabras(sem, 'medio').map(p => p.l)) : new Set();
  const usadas = new Set(), out = [], r = mulberry32(sem + NV.o * 977), vez = {};
  for (const n of L0) {
    const clave = NV.o + ':' + n;
    const L = RV_ORDEN[clave] || (RV_ORDEN[clave] = shuffle(RV_PAL.filter(p => p.l.length === n), mulberry32(7919 + n + 1000 * NV.o)));
    const k = vez[n] = (vez[n] || 0) + 1, paso = L0.filter(x => x === n).length * 3;
    let q = ((dia * paso + (k - 1) * 3) % L.length + L.length) % L.length, p = L[q];
    for (let t = 0; t < L.length && (usadas.has(p.c) || evita.has(p.l)); t++) p = L[q = (q + 1) % L.length];
    usadas.add(p.c); out.push(p);
  }
  return out.map(p => rvConTrampas(p, r, NV.tr));
}
// Un color por pista: la mesa se tiñe según la categoría.
const RV_TONOS = ['#ff8a3d', '#22c3e6', '#f5b700', '#d0884a', '#2bbf9f', '#35c759', '#d65cff', '#ff5a5f', '#6c7cff', '#3fbf6a', '#4aa8e8', '#ff6fa5', '#3d8bff', '#9b6bff', '#e8453c', '#f08c2e'];
const rvSvg = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// Un ícono dibujado por pista (v117), en el mismo orden de RV_BANCO. Reemplazan a los emojis.
const RV_CAT_ICO = [
  '<path d="M3 12h18a9 8 0 0 1-18 0z"/><path d="M9 21h6"/><path d="M8.5 8c-.8-1 .8-2 0-3.2M12 8c-.8-1 .8-2 0-3.2M15.5 8c-.8-1 .8-2 0-3.2"/>',
  '<path d="M5.5 8h13l-1.6 12.2a2 2 0 0 1-2 1.8H9.1a2 2 0 0 1-2-1.8z"/><path d="M12 8l1.8-6H17"/><path d="M6.4 13h11.2"/>',
  '<path d="M12 8.2C9.6 6.6 4.5 6.6 4.5 12.4c0 4.6 3.1 8.6 5.6 8.6 1 0 1.3-.5 1.9-.5s.9.5 1.9.5c2.5 0 5.6-4 5.6-8.6 0-5.8-5.1-5.8-7.5-4.2z"/><path d="M12 8.2c0-2.2.8-4 2.6-5.2"/><path d="M11.6 6.4C10.2 4.4 8 4 6.8 4.6c.6 1.8 2.8 2.8 4.8 1.8z"/>',
  '<path d="M12 12.5c-3 0-5.5 3.2-5.5 5.4 0 1.6 1.4 2.6 3 2.2 1-.3 1.6-.6 2.5-.6s1.5.3 2.5.6c1.6.4 3-.6 3-2.2 0-2.2-2.5-5.4-5.5-5.4z"/><circle cx="5.2" cy="10.2" r="1.8"/><circle cx="9.3" cy="5.8" r="1.9"/><circle cx="14.7" cy="5.8" r="1.9"/><circle cx="18.8" cy="10.2" r="1.8"/>',
  '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 9.6V20h13V9.6"/><path d="M10 20v-5.5h4V20"/>',
  '<circle cx="12" cy="12" r="9"/><path d="m12 7.5 3.6 2.6-1.4 4.2H9.8l-1.4-4.2z"/><path d="M12 7.5V3.2M15.6 10.1l4.1-1.4M14.2 14.3l2.6 3.6M9.8 14.3l-2.6 3.6M8.4 10.1 4.3 8.7"/>',
  '<path d="M9 18V5.5l11-2.3v12.6"/><path d="M9 9.6l11-2.3"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="15.8" r="3"/>',
  '<path d="M12 21.5s-7-6.1-7-11.6a7 7 0 0 1 14 0c0 5.5-7 11.6-7 11.6z"/><circle cx="12" cy="9.8" r="2.6"/>',
  '<path d="M8.5 3.5 3 6.3l1.9 4.6 2.8-1.1V20.5h8.6V9.8l2.8 1.1L21 6.3l-5.5-2.8c-.5 1.6-1.8 2.6-3.5 2.6s-3-1-3.5-2.6z"/>',
  '<path d="M2.5 20 9 9.5l3.6 5.6 2.6-3.6L21.5 20z"/><circle cx="17" cy="5.8" r="2.4"/>',
  '<rect x="3" y="7" width="18" height="13.5" rx="2.2"/><path d="M8.8 7V5.2A2.2 2.2 0 0 1 11 3h2a2.2 2.2 0 0 1 2.2 2.2V7"/><path d="M3 12.8h18M10.5 12.8v1.6h3v-1.6"/>',
  '<circle cx="12" cy="4.6" r="2.4"/><path d="M5.5 9h13M12 9v5.5M12 14.5 8.5 21M12 14.5l3.5 6.5"/>',
  '<path d="M3.5 11.2 20.5 3.5l-7.7 17-2-7.3z"/>',
  '<path d="M2.5 5h6a3.5 3.5 0 0 1 3.5 3.5V20a2.8 2.8 0 0 0-2.8-2.8H2.5z"/><path d="M21.5 5h-6A3.5 3.5 0 0 0 12 8.5V20a2.8 2.8 0 0 1 2.8-2.8h6.7z"/>',
  '<path d="M10 3.5 11.6 8a3 3 0 0 0 1.9 1.9L18 11.5l-4.5 1.6a3 3 0 0 0-1.9 1.9L10 19.5 8.4 15a3 3 0 0 0-1.9-1.9L2 11.5l4.5-1.6A3 3 0 0 0 8.4 8z"/><path d="M18.5 2.5v4M16.5 4.5h4M19 16.5v3.5M17.2 18.2h3.6"/>',
  '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'
];
const rvCat = p => rvSvg(RV_CAT_ICO[p.c] || RV_CAT_ICO[0], 2);
const RV_ICO = {
  mez: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>',
  pis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/></svg>',
  bor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5H9l-7 7 7 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zM17 9l-6 6M11 9l6 6"/></svg>',
  rel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
  sube: rvSvg('<path d="M4 20h4v-6h4v-6h4V4h4"/><path d="M4 12l6-6M10 6H6M10 6v4"/>', 2.2),
  sig: rvSvg('<path d="M5 12h14M13 6l6 6-6 6"/>', 2.4),
  comp: rvSvg('<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>', 2.2),
  otra: rvSvg('<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>', 2.2),
  ok: rvSvg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.8),
  copa: rvSvg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>', 2),
  reto: rvSvg('<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6M16 16l4 4M19 21l2-2"/><path d="M9.5 6.5 6 3H3v3l3.5 3.5"/>', 2),
  fant: rvSvg('<path d="M5 21V11a7 7 0 0 1 14 0v10l-2.3-1.8L14.3 21 12 19.2 9.7 21l-2.4-1.8z"/><path d="M9.5 10.5v1M14.5 10.5v1"/>', 2.2),
  fuego: rvSvg('<path d="M12 22c4 0 7-2.8 7-6.8 0-4.6-4-6.7-4.6-11.2-2.6 1.6-4 4.2-3.9 7-1.4-.8-2.3-2.2-2.5-3.7C6 9.3 5 11.7 5 15.2 5 19.2 8 22 12 22z"/>', 2),
  letras: rvSvg('<path d="M4 18 8 6l4 12M5.5 14h5M14 18V6h3.5a3 3 0 0 1 0 6H14h4a3 3 0 0 1 0 6z"/>', 2),
  libre: rvSvg('<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>', 2)
};
const RV_LIGA_IC = { trofeo: RV_ICO.copa, retar: RV_ICO.reto, fantasma: RV_ICO.fant };
// La ficha vuela de la repisa a su casilla (se salta si la persona pidió menos movimiento).
function rvVuelo(de, el, letra, listo) {
  if (!de || !el || !Element.prototype.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return listo();
  const a = el.getBoundingClientRect(), v = document.createElement('span');
  v.className = 'rv-vuela'; v.textContent = letra;
  Object.assign(v.style, { left: de.left + 'px', top: de.top + 'px', width: de.width + 'px', height: de.height + 'px', borderRadius: getComputedStyle(el).borderRadius, fontSize: getComputedStyle(el).fontSize });
  document.body.appendChild(v);
  const dx = a.left - de.left, dy = a.top - de.top, k = a.width / de.width;
  let an; try { an = v.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx / 2}px,${dy / 2 - 18}px) scale(${(1 + k) / 2 * 1.08}) rotate(-4deg)`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(${k})` }], { duration: 230, easing: 'cubic-bezier(.3,.7,.4,1)' }); } catch (e) { v.remove(); return listo(); }
  let hecho = false; const fin = () => { if (hecho) return; hecho = true; v.remove(); listo(); };
  an.onfinish = fin; setTimeout(fin, 400);
}
// Cuánto falta para las palabras de mañana.
const rvFalta = () => { const s = Math.max(60, Math.round((addD(hoy0(), 1) - new Date()) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${m} min` : `${m} min`; };
// El siguiente nivel para proponer: el más difícil que sigue, y si no, el que falte.
function rvSiguiente(nv, diaria) {
  const i = RV_NIVS.indexOf(nv), orden = [...RV_NIVS.slice(i + 1), ...RV_NIVS.slice(0, i).reverse()];
  return diaria ? orden.find(k => !rvHoyDe(k)) || null : RV_NIVS[i + 1] || null;
}
function jPalabra(diaria, nivelPedido) {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), n = nJuego(), op = tomarOp(), semD = semillaJ() * 13 + 1;
  let nv = (op && op.nivel) || nivelPedido || rvNivel(); if (!RV_NIV[nv]) nv = 'medio';
  const NV = RV_NIV[nv], hist = store.get(NV.h, {}), cuenta = diaria && nv === 'medio';   // solo el Medio del día entra al ranking
  const sem = diaria ? semD : op ? op.semilla : semAzar(), P = rvPalabras(sem, nv), N = P.length;
  const hoyH = diaria && hist[f] && hist[f].v === 2 ? hist[f] : null;   // una partida de la Palabra vieja no cuenta como jugada
  const prog = store.get(NV.p, null), enProg = diaria && !hoyH && prog && prog.v === 2 && prog.fecha === f && prog.s === sem && prog.i < N;
  let lg = hoyH ? hoyH.lg || null : enProg ? prog.lg || null : null;
  if (!lg && !hoyH) { lg = ligaNueva('palabra', cuenta ? 'dia' : 'libre', sem, nv === 'medio' ? '' : nv, op); if (enProg && (prog.i || prog.t)) lg.x = 1; }
  else if (lg && op && op.reto && !lg.r && !hoyH) { lg.r = op.reto; lg.rv = op.rival; }
  if (lg) ligaFicha(lg);
  const rival = lg && lg.m === 'reto' && lg.rv;
  { const h = J.closest('.hoja'), t = h && h.querySelector('.hoja-top h2'); if (t) t.textContent = diaria ? `Enredo del día #${n}` : rival ? `Reto de ${rival.apodo}` : 'Enredo libre'; }
  // El reloj arranca con la primera letra (no mientras se lee cómo se juega) y se guarda al salir.
  let i = hoyH ? N : enProg ? prog.i : 0, pw = hoyH ? (hoyH.w || []).slice() : enProg ? prog.pw.slice() : [], base = enProg ? prog.t || 0 : 0, desde = 0, corre = false, fin = !!hoyH, tFin = hoyH ? hoyH.t : 0, espera = false;
  let fichas = [], puestas = [], fijas = new Set(), dadas = new Set(), pistasPal = 0, tick = 0;
  const reloj = () => fin ? tFin : base + (corre ? (Date.now() - desde) / 1000 : 0);
  const arrancar = () => { if (!corre && !fin) { corre = true; desde = Date.now(); } };
  if (lg) lg.reloj = reloj;
  const guardar = () => { if (diaria && !fin) store.set(NV.p, { v: 2, fecha: f, s: sem, i, pw, hp: pistasPal, t: Math.round(reloj()), lg }); };
  const libresJ = () => puestas.some((k, j) => k >= 0 && !fijas.has(j));
  const borrar = () => puestas.forEach((k, j) => { if (k >= 0 && !fijas.has(j)) { fichas[k].u = false; puestas[j] = -1; } });
  const fijar = (pide = true) => {   // pista: pone en su sitio la siguiente letra que falta, de izquierda a derecha
    const p = P[i], j = [...p.l].findIndex((_, q) => !fijas.has(q)); if (j < 0) return -1;
    borrar(); const k = fichas.findIndex(x => !x.u && x.l === p.l[j]);
    fichas[k].u = true; puestas[j] = k; fijas.add(j); if (pide) pistasPal++; else dadas.add(j); return j;
  };
  const nueva = hp => { const p = P[i]; fichas = p.rev.map(l => ({ l, u: false })); puestas = Array(p.l.length).fill(-1); fijas = new Set(); dadas = new Set(); pistasPal = 0; if (NV.ini) fijar(false); for (let q = 0; q < (hp || 0); q++) fijar(); };
  const totalPistas = () => pw.reduce((a, b) => a + (b || 0), 0);
  const pintaHud = () => {
    const d = J.querySelector('.rv-prog'); if (d) d.innerHTML = P.map((q, k) => `<i style="flex:${q.l.length}" class="${k < i ? (pw[k] ? 'a' : 'v') : k === i && !fin ? 'act' : ''}"></i>`).join('');
    const t = J.querySelector('.rv-t b'); if (t) t.textContent = fmtT(Math.floor(reloj()));
  };
  // Selector de nivel: en el del día muestra cuáles ya jugaste hoy.
  const selector = () => rival ? '' : `<div class="rv-niv" role="tablist" aria-label="Nivel">${RV_NIVS.map(k => { const h = diaria && rvHoyDe(k);
    return `<button role="tab" aria-selected="${k === nv}" class="${k === nv ? 'on' : ''}${h ? ' hecho' : ''}" data-nv="${k}" style="--k:${RV_NIV[k].k}"><i>${h ? RV_ICO.ok : ''}</i>${RV_NIV[k].n}</button>`; }).join('')}</div>`;
  const irNivel = k => { if (!RV_NIV[k] || (k === nv && !fin)) return; store.set('rvNivel', k); sonar('tic'); metrica('palabra:nivel:' + k); jPalabra(diaria, k); };
  const pintaTab = anim => {
    const p = P[i], T = J.querySelector('.rv-tab'); if (!T || !p) return;
    const cur = puestas.indexOf(-1);
    const ac = RV_TONOS[p.c % RV_TONOS.length]; T.style.setProperty('--ac', ac); J.querySelector('.rv').style.setProperty('--ac', ac);
    T.innerHTML = `<div class="rv-pista"><span class="rv-ic">${rvCat(p)}</span><div><small>Palabra ${i + 1} de ${N}${p.tr ? ` · <em class="rv-sobra">sobran ${p.tr}</em>` : ''}</small><b>${p.pista}</b></div><span class="rv-lt">${p.l.length}<small>letras</small></span></div>
      <div class="rv-sl" style="--n:${p.l.length}">${puestas.map((k, j) => `<button class="rv-c${k >= 0 ? ' llena' : ''}${fijas.has(j) ? ' fija' : ''}${dadas.has(j) ? ' dada' : ''}${j === cur ? ' cur' : ''}" data-s="${j}" aria-label="${k >= 0 ? 'Quitar la ' + fichas[k].l : 'Casilla ' + (j + 1)}">${k >= 0 ? fichas[k].l : ''}</button>`).join('')}</div>
      <div class="rv-fi${fichas.length > 8 ? ' dos' : ''}" style="--n:${fichas.length > 8 ? Math.ceil(fichas.length / 2) : fichas.length}">${fichas.map((x, k) => `<button class="rv-f${x.u ? ' usada' : ''}" data-f="${k}" style="--r:${(k * 37 + i * 11) % 7 - 3}deg"${x.u ? ' disabled aria-hidden="true"' : ''}>${x.u ? '' : x.l}</button>`).join('')}</div>
      <div class="rv-acc"><button class="rv-b" data-x="mez"><span>${RV_ICO.mez}</span>Revolver</button><button class="rv-b pis" data-x="pis"><span>${RV_ICO.pis}${pistasPal ? `<em>${pistasPal}</em>` : ''}</span>Pista</button><button class="rv-b" data-x="bor"${libresJ() ? '' : ' disabled'}><span>${RV_ICO.bor}</span>Borrar</button></div>
      ${i ? `<div class="rv-hechas">${P.slice(0, i).map((q, k) => `<span class="${pw[k] ? 'a' : ''}" style="--ac:${RV_TONOS[q.c % RV_TONOS.length]}">${rvCat(q)}${rvBonita(q.w)}</span>`).join('')}</div>` : ''}`;
    if (anim) { entrada(T.querySelector('.rv-pista')); cascada([...T.querySelectorAll('.rv-f')], 9, 35); }
  };
  const casilla = j => J.querySelectorAll('.rv-c')[j];
  const poner = k => {
    if (fin || espera || !fichas[k] || fichas[k].u) return; const j = puestas.indexOf(-1); if (j < 0) return;
    const ori = J.querySelector(`[data-f="${k}"]`), de = ori && ori.getBoundingClientRect();
    arrancar(); fichas[k].u = true; puestas[j] = k; sonar('tic'); pintaTab();
    const c = casilla(j); if (c) c.classList.add('llega');
    rvVuelo(de, c, fichas[k].l, () => { if (c && c.isConnected) { c.classList.remove('llega'); brinco(c, 1.15, 200); } });
    revisar();
  };
  const quitar = j => { if (fin || espera || fijas.has(j) || !(puestas[j] >= 0)) return; fichas[puestas[j]].u = false; puestas[j] = -1; sonar('borra'); pintaTab(); };
  const mezclar = () => {
    if (fin || espera) return; arrancar();
    const orden = shuffle(fichas.map((_, k) => k)), pos = []; orden.forEach((k, q) => { pos[k] = q; });
    fichas = orden.map(k => fichas[k]); puestas = puestas.map(k => k >= 0 ? pos[k] : -1);
    sonar('borra'); pintaTab(); J.querySelectorAll('.rv-f:not(.usada)').forEach((el, q) => saltito(el, 12, q * 30));
  };
  const pista = () => {
    if (fin || espera) return; arrancar(); const j = fijar(); if (j < 0) return;
    sonar('voltea', j % 5, 'a'); pintaTab(); brinco(casilla(j), 1.25, 300); guardar(); revisar();
  };
  const revisar = () => {
    if (puestas.includes(-1)) return;
    const p = P[i], hecha = puestas.map(k => fichas[k].l).join('');
    if (hecha === p.l) return resuelta();
    espera = true; sonar('mal'); const sl = J.querySelector('.rv-sl'); if (sl) { sl.classList.add('mal'); sacudir(sl, 8); flotarEn(sl, 'Así no es. Prueba otro orden'); }
    setTimeout(() => { espera = false; if (fin || P[i] !== p) return; borrar(); pintaTab(); }, 700);
  };
  const resuelta = () => {
    espera = true; pw[i] = pistasPal; ligaMarca(lg, i + 1); const usadas = pistasPal, w = P[i].w;
    const C = [...J.querySelectorAll('.rv-c')], sl = J.querySelector('.rv-sl'), dur = C.length * 90, T = J.querySelector('.rv-tab');
    if (T) T.classList.add('gana');
    C.forEach((el, j) => setTimeout(() => { el.classList.add('ok'); sonar('voltea', j % 5, 'v'); }, j * 90));
    setTimeout(() => { if (sl && sl.isConnected) { flotarEn(sl, usadas ? `¡${rvBonita(w)}!` : elogio(), 'grande'); const [x, y] = centro(sl); confeti(J, 30, x, y); } sonar('combo', i); }, dur + 120);
    i++; pistasPal = 0; pintaHud();
    if (i >= N) { setTimeout(terminar, dur + 1000); return; }
    guardar();
    setTimeout(() => { if (fin || !J.querySelector('.rv-tab')) return; nueva(0); espera = false; pintaTab(true); }, dur + 950);
  };
  const stats = () => { const H = RV_NIVS.map(k => store.get(RV_NIV[k].h, {})), jug = H.reduce((a, h) => a + Object.values(h).filter(x => x && x.v === 2).length, 0);
    const v = Object.values(hist).filter(h => h && h.v === 2), mj = store.get(NV.m, 0);
    return `<div class="rv-st"><div><b>${jug}</b><small>jugados</small></div><div><b>${rvRacha()}</b><small>días seguidos</small></div><div><b>${mj ? fmtT(mj) : '–'}</b><small>mejor en ${NV.n}</small></div><div><b>${v.filter(h => !h.p).length}</b><small>sin pistas</small></div></div>`; };
  const pintaFin = () => {
    const pistas = totalPistas(), t = tFin, sig = rival ? null : rvSiguiente(nv, diaria), SG = sig && RV_NIV[sig];
    const cta = SG ? `<button class="rv-sig" data-nv="${sig}" style="--k:${SG.k}"><span class="rv-sig-ic">${RV_ICO.sube}</span><span class="rv-sig-tx"><small>${diaria ? 'Sigue con el' : 'Practica en'}</small><b>Nivel ${SG.n}</b><em>${SG.d}</em></span><i>${RV_ICO.sig}</i></button>`
      : diaria && !rival ? `<button class="rv-sig listo" data-otra><span class="rv-sig-ic">${RV_ICO.otra}</span><span class="rv-sig-tx"><small>Hiciste los 3 niveles de hoy</small><b>Jugar otro enredo</b><em>${NV.n}, con palabras al azar. Las del día vuelven en ${rvFalta()}</em></span><i>${RV_ICO.sig}</i></button>` : '';
    const niveles = diaria && !rival ? `<div class="rv-nvs">${RV_NIVS.map(k => { const h = rvHoyDe(k), es = k === nv;
      return `<button class="${es ? 'es' : ''}${h ? ' hecho' : ''}" data-nv="${k}" style="--k:${RV_NIV[k].k}"${es ? ' disabled' : ''}><small>${RV_NIV[k].n}</small><b>${h ? fmtT(h.t) : 'Jugar'}</b><em>${es ? 'Este' : h ? (h.p ? plural(h.p, 'pista') : 'sin pistas') : 'pendiente'}</em></button>`; }).join('')}</div>` : '';
    const lista = `<div class="rv-lista">${P.map((q, k) => `<div class="rv-pal" style="--ac:${RV_TONOS[q.c % RV_TONOS.length]}"><span>${rvCat(q)}</span><div><b>${rvBonita(q.w)}</b><small>${q.pista}</small></div><em class="${pw[k] ? 'a' : ''}">${pw[k] ? plural(pw[k], 'pista') : 'Sin ayuda'}</em></div>`).join('')}</div>`;
    J.innerHTML = `<div class="pl rv">${cabecera('palabra')}<div class="pl-fin rv-fin">
      <div class="rv-res" style="--k:${NV.k}"><div class="rv-res-top"><span class="rv-nv">${NV.n}</span><small>${diaria ? `Enredo del día #${n}` : rival ? `Reto de ${esc(rival.apodo)}` : 'Enredo libre'}</small></div>
        <b>${fmtT(t)}</b><span>${N} palabras · ${pistas ? plural(pistas, 'pista') : 'sin pistas'}</span>
        <div class="rv-cuad">${P.map((_, k) => `<i class="${pw[k] ? 'a' : ''}"></i>`).join('')}</div></div>
      ${cta}
      <div class="rv-acc2">${diaria ? `<button class="btn pri" id="plComp">${RV_ICO.comp}Compartir</button>` : ''}${SG || !diaria || rival ? `<button class="btn${diaria ? '' : ' pri'}" id="plOtra">${RV_ICO.otra}Otro enredo ${NV.n}</button>` : ''}</div>
      <div class="lg-fin rv-lg"></div>
      ${niveles ? `<h4 class="rv-h">Tus niveles de hoy</h4>${niveles}` : ''}
      <h4 class="rv-h">Tus palabras</h4>${lista}
      ${diaria ? stats() : ''}</div></div>`;
    conectarCabecera('palabra');
    const box = J.querySelector('.rv-lg');
    if (lg && lg.ti) ligaFin(J.querySelector('.pl-fin'), { lg, info: lg.ti, ic: RV_LIGA_IC }); else if (box) box.remove();
    if ($('#plComp')) $('#plComp').onclick = () => compartir(`🧶 Enredo del día #${n} · ${NV.n} en Hoy.\n⏱ ${fmtT(t)} · ${pistas ? `💡 ${plural(pistas, 'pista')}` : 'sin pistas'}\n${P.map((_, k) => pw[k] ? '🟨' : '🟩').join('')}\n${location.origin}/#juegos`);
    if ($('#plOtra')) $('#plOtra').onclick = () => jPalabra(false, nv);
    J.querySelector('.rv-fin').addEventListener('click', e => { if (e.target.closest('[data-otra]')) { sonar('tic'); return jPalabra(false, nv); } const b = e.target.closest('[data-nv]'); if (b && !b.disabled) irNivel(b.dataset.nv); });
    entrada(J.querySelector('.rv-res')); cascada([...J.querySelectorAll('.rv-cuad i')], 9, 70);
    const s = J.querySelector('.rv-sig'); if (s) setTimeout(() => s.isConnected && brinco(s, 1.04, 420), 700);
  };
  // v133: lo que queda guardado al terminar va aparte, para guardarlo también si la persona sale justo después de la
  // última palabra (antes se perdía el resultado y, al volver, el Enredo del día quedaba trabado en la palabra 6 de 5).
  let antesFin = 0;
  const guardarFin = () => {
    if (fin) return false;
    tFin = Math.max(1, Math.round(reloj())); fin = true; clearInterval(iv);
    const t = tFin, pistas = totalPistas(); antesFin = store.get(NV.m, 0);
    metrica('juego:palabra' + (diaria ? '_dia' : '') + (nv === 'medio' ? '' : '_' + nv));
    if (lg) { lg.ti = { t, pal: N, pistas, ok: 1 }; lg.reloj = () => t; }
    if (diaria) { hist[f] = { v: 2, ok: true, t, p: pistas, w: pw.slice(), lg }; store.set(NV.h, hist); store.set(NV.p, null); evento('palabra_dia', { ok: true, p: pistas, nivel: nv }); if (!antesFin || t < antesFin) store.set(NV.m, t); }
    if (lg && lg.tk && cuenta) ligaEnviar(lg, lg.ti).catch(() => {});
    return true;
  };
  const terminar = () => {
    if (!guardarFin()) return; limpiar();
    const t = tFin, pistas = totalPistas(), antes = antesFin;
    pintaFin();
    const medalla = !pistas ? 'oro' : pistas <= 2 ? 'plata' : 'bronce', xp = sumarXP((diaria ? 30 : 10) + Math.max(0, 5 - pistas) * 4 + (nv === 'dificil' ? 10 : 0)), rp = diaria ? rvRacha() : 0;
    const sig = rival ? null : rvSiguiente(nv, diaria), SG = sig && RV_NIV[sig];
    const otra = ov => { ov.remove(); sonar('tic'); jPalabra(false, nv); }, subir = ov => { ov.remove(); irNivel(sig); };
    const opOtra = { t: `Otro enredo ${NV.n}`, s: 'Mismo nivel, palabras nuevas', k: NV.k, ic: RV_ICO.otra, fn: otra };
    const opSig = SG && { t: diaria ? `${SG.n} del día` : `Subir a ${SG.n}`, s: diaria ? 'Te falta este nivel hoy' : SG.d, k: SG.k, ic: RV_ICO.sube, fn: subir };
    const seguir = opSig ? [opSig, opOtra] : [opOtra];
    const acciones = [[seguir[0].t, seguir[0].fn], ['Ver resultado', ov => ov.remove()]];
    finJuego({ id: 'palabra', titulo: diaria ? `Enredo del día #${n} · ${NV.n}` : rival ? `Reto de ${esc(rival.apodo)}` : `Enredo libre · ${NV.n}`, valor: fmtT(t), detalle: pistas ? `con ${plural(pistas, 'pista')}` : 'sin pistas', medalla, xp,
      record: diaria && antes > 0 && t < antes, vsRec: diaria ? { actual: t, antes, menor: true, fmt: fmtT } : undefined, online: lg && { lg, info: lg.ti, ic: RV_LIGA_IC },
      stats: [[RV_ICO.pis, pistas, pistas === 1 ? 'pista' : 'pistas'], diaria ? [RV_ICO.fuego, rp, rp === 1 ? 'día seguido' : 'días seguidos'] : [RV_ICO.letras, N, 'palabras'], [RV_ICO.ok, pw.filter(x => !x).length, 'sin ayuda']],
      escalera: [['bronce', 'termínalo'], ['plata', 'con 2 pistas o menos'], ['oro', 'sin pistas']],
      reto: diaria && !sig ? `Mañana hay palabras nuevas${rp ? ` y tu racha llega a ${rp + 1} días` : ''}` : pistas ? 'Hazlo sin pistas y te llevas el oro' : `Bájale de ${fmtT(t)}`,
      acciones, seguir });
  };
  if (fin) { pintaFin(); return; }
  J.innerHTML = `<div class="pl rv">${cabecera('palabra', `<span class="rv-hud"><span class="rv-prog"></span><span class="rv-t">${RV_ICO.rel}<b>0:00</b></span></span>`)}${selector()}<div class="rv-tab"></div></div>`;
  conectarCabecera('palabra'); nueva(enProg ? prog.hp : 0); pintaHud(); pintaTab(true);
  if (lg) ligaRival(lg, J.querySelector('.rv'), N);
  J.onclick = e => {
    if (fin) return; const b = e.target.closest('button'); if (!b || !J.contains(b)) return;
    if (b.dataset.nv !== undefined) irNivel(b.dataset.nv);
    else if (b.dataset.f !== undefined) poner(+b.dataset.f);
    else if (b.dataset.s !== undefined) quitar(+b.dataset.s);
    else if (b.dataset.x === 'mez') mezclar();
    else if (b.dataset.x === 'pis') pista();
    else if (b.dataset.x === 'bor' && !espera) { borrar(); sonar('borra'); pintaTab(); }
  };
  // Con teclado: cada letra toma su ficha, Borrar quita la última y la barra espaciadora revuelve.
  const fisica = e => {
    if (fin || espera || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.j-ayuda,.j-fin')) return;
    const k = rvNorm(e.key || '');
    if (e.key === 'Backspace') { e.preventDefault(); for (let j = puestas.length - 1; j >= 0; j--) if (puestas[j] >= 0 && !fijas.has(j)) { quitar(j); break; } }
    else if (e.key === ' ') { e.preventDefault(); mezclar(); }
    else if (/^[A-ZÑ]$/.test(k)) { const q = fichas.findIndex(x => !x.u && x.l === k); if (q >= 0) poner(q); else { sonar('mal'); sacudir(J.querySelector('.rv-fi'), 5); } }
  };
  document.addEventListener('keydown', fisica);
  const iv = setInterval(() => { if (!J || !J.querySelector('.rv-t b')) return; pintaHud(); if (corre && ++tick % 5 === 0) guardar(); }, 1000);
  limpiar = () => { document.removeEventListener('keydown', fisica); clearInterval(iv); if (i >= N) guardarFin(); else guardar(); };
}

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
