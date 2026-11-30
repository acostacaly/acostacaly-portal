'use strict';
/* =========================================================
   Hoy · Juegos con la actualidad (v10) — se carga al abrir la pestaña Juegos
   Palabra del día · Titulares del día · El dólar de mañana · ¿Cuál se leyó más?
   ========================================================= */
const PALABRAS = 'ABEJA ABONO ACERO ACTOR AGUJA ALAMO ALDEA ALETA ALTAR ALZAR AMIGO ANCHO ANGEL ANIMO ANTES APODO ARBOL ARENA AREPA ARETE ARROZ ASADO ASTRO ATAJO ATLAS AUDAZ AUTOR AVENA AVISO AYUDA BAHIA BALON BANCO BANDA BARCO BARRO BELLO BICHO BINGO BOLSA BOMBA BORDE BRAZO BREVE BRISA BROMA BRUJA BUENA BUQUE BURRO CABLE CABRA CACAO CAIDA CALDO CALLE CALMA CALOR CAMPO CANAL CANOA CANTO CAPAZ CARNE CARRO CARTA CASCO CAUSA CAZAR CEBRA CERCA CERDO CESTA CHICO CHIVA CICLO CIELO CIFRA CINCO CIRCO CLARO CLASE CLAVE CLIMA COBRE COCHE COFRE COLOR COMER CORAL CORTE COSTA CREMA CRUCE CUERO CUEVA CULPA CURSO DANZA DEBIL DECIR DELTA DESEO DIOSA DISCO DOLOR DONDE DOSIS DRAMA DUCHA DUEÑO DULCE DUQUE ENANO ENERO ENVIO ERROR ETAPA EXITO EXTRA FALDA FALSO FALTA FANGO FAROL FAUNA FELIZ FERIA FIBRA FICHA FIERA FINCA FIRMA FLACO FLORA FONDO FORMA FRESA FRUTA FUEGO GAFAS GALLO GANAR GARZA GASTO GENTE GLOBO GOLPE GORDO GORRA GRADO GRANO GRASA GRAVE GRITO GRUPO GUAPO HABIL HACER HACHA HIELO HIMNO HOGAR HONGO HORNO HOTEL HUEVO HUMOR IGUAL JABON JARRA JAULA JOVEN JUEGO JUGAR JULIO JUNIO JUNTO JUSTO LABIO LAPIZ LARGO LATIR LAVAR LECHE LEJOS LENTO LEONA LETRA LIBRO LIDER LIMON LINEA LISTO LLAMA LLAVE LLENO LOCAL LUCHA LUGAR LUNES MADRE MANGO MARCO MAREO MARZO MAYOR MEDIO MEJOR MENOR MENTA MENTE METAL METRO MIEDO MIRAR MISMO MITAD MOLER MONTE MORAL MORIR MOSCA MOTOR MOVER MUCHO MUJER MUNDO MUSEO MUSGO NACER NADAR NAIPE NARIZ NEGRO NIEVE NOCHE NORTE NOVIA NUEVO NUNCA OLIVA ORDEN OREJA OTOÑO PADRE PAGAR PALMA PANAL PAPEL PARAR PARCE PARED PARTE PASAR PASTA PATIO PAUSA PAVOR PECHO PEDAL PEGAR PEINE PELEA PENAL PERLA PERRO PESCA PIANO PICAR PIEZA PILAR PINTA PINZA PISTA PLACA PLANO PLATA PLATO PLAYA PLAZA PLUMA POBRE PODER POEMA POETA POLLO POLVO PONER PRADO PRESA PRIMA PRISA PULPO PUNTO QUESO RADIO RAMPA RAZON RECTA REGLA REINA RELOJ REMAR RENTA RESTO RIFLE RIVAL ROBAR ROBLE RODAR ROLLO RONDA ROSAL RUANA RUBIO RUEDA RUIDO RUMBO SABIO SABOR SACAR SALIR SALSA SALTO SALUD SANTO SAUCE SECAR SELVA SERIE SEÑAL SEÑOR SIGLO SIGNO SILLA SOBRE SORDO SUAVE SUBIR SUCIO SUDOR SUELO SUEÑO TABLA TALLA TALLO TANGO TARDE TAREA TECHO TECLA TEJER TELAR TEMOR TENAZ TENIS TENOR TERCO TIBIO TIGRE TINTA TINTO TIRAR TOCAR TOMAR TONTO TORRE TORTA TOSCO TOTAL TRAGO TRAJE TRAMA TRAPO TRATO TRAZO TRIBU TRIGO TROPA TRUCO TUMBA TURNO UNIDO UNTAR USADO VAGON VALLE VALOR VAPOR VEJEZ VELOZ VENTA VERDE VIAJE VICIO VIDEO VIEJO VIGOR VIOLA VIRUS VISOR VISTA VIUDO VIVIR VOLAR VOTAR YEGUA YERNO ZANJA ZARPA ZORRO ZURDO'.split(' ');
let J = null, limpiar = () => {}, JG = null;
const FEED_N = k => (FEEDS[k] && FEEDS[k].n) || k;
(() => { const hoy = 'c:juegos-' + ymd(hoy0()); try { Object.keys(localStorage).forEach(k => { if (k.startsWith('portal:c:juegos-') && k !== 'portal:' + hoy) localStorage.removeItem(k); }); } catch {} })();
async function datosJuegos() {
  if (JG && JG.fecha === ymd(hoy0())) return JG;
  try { const d = await datos('juegos-' + ymd(hoy0()), 'juegos.php', 30); if (d && d.fecha === ymd(hoy0())) JG = d; } catch {}
  return JG;
}
function hojaJuego(titulo, fn, alCerrar) {
  abrirHoja(titulo, c => { c.innerHTML = '<div class="juego" id="juego"></div>'; J = c.querySelector('#juego'); fn(); },
    () => { limpiar(); limpiar = () => {}; alCerrar && alCerrar(); pintarJuegos(); });
}
const compartir = async txt => { metrica('juego_compartir'); if (navigator.share) { try { await navigator.share({ text: txt }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } porWhatsApp(txt); };

/* ---------- Portada de Juegos ---------- */
async function pintarJuegos() {
  const el = $('#jx'); if (!el) return;
  if (!el.dataset.ok) el.innerHTML = '<span class="skel" style="height:190px;border-radius:22px"></span><span class="skel" style="height:150px;border-radius:22px"></span>';
  await datosJuegos(); el.dataset.ok = 1;
  const n = nJuego(), f = ymd(hoy0());
  const pH = store.get('palHist', {})[f], tH = store.get('titHist', {})[f], rp = rachaDe('palHist', h => h.ok), rt = rachaDe('titHist', () => true);
  const tit = JG ? JG.titulares || [] : [];
  el.innerHTML = `
    <div class="reto jx-c" id="jcPal"><div class="tag">Palabra del día #${n}</div>
      <h3>${pH ? (pH.ok ? `La sacaste en ${plural(pH.t, 'intento')}` : 'Hoy se escapó') : 'La palabra que está en las noticias'}</h3>
      <p>${pH ? 'Mañana hay otra. Abre el resultado para ver en qué titulares apareció.' : 'Cinco letras, seis intentos. Es una palabra que hoy usan varios medios en sus titulares.'}</p>
      <div class="fila"><span class="rach">${rp ? `Racha: ${plural(rp, 'día')}` : 'Juega a diario y suma racha'}</span><button class="btn pri" data-a="pal">${pH ? 'Ver resultado' : 'Jugar'}</button></div></div>
    <div class="reto jx-c alt" id="jcTit"><div class="tag">Titulares del día #${n}</div>
      <h3>${tH ? `${tH.ok.filter(Boolean).length} de ${tH.ok.length} titulares` : '¿Qué palabra falta?'}</h3>
      <p>${tH ? 'Repasa los titulares completos y ábrelos si te interesa alguno.' : tit.length ? `${tit.length} titulares reales de hoy con una palabra borrada. Elige la correcta entre cuatro.` : 'Se arma con las noticias de hoy. Si no aparece, vuelve en unos minutos.'}</p>
      <div class="fila"><span class="rach">${rt ? `Racha: ${plural(rt, 'día')}` : 'Un intento al día'}</span><button class="btn pri" data-a="tit" ${!tH && !tit.length ? 'disabled' : ''}>${tH ? 'Ver resultado' : 'Jugar'}</button></div></div>
    <div class="cardx jx-dol" id="jcDol"></div>
    <div class="p-tit sub"><h2>Practica</h2><span class="s">sin límite</span></div>
    <div class="jgrid">
      <button class="jc" data-a="wiki"><span class="ic">Wk</span><b>¿Cuál se leyó más?</b><small>Lo más visto ayer en Wikipedia</small><span class="r">${store.get('rec:wiki', 0) ? 'Récord ' + store.get('rec:wiki', 0) : 'Sin récord'}</span></button>
      <button class="jc" data-a="titp"><span class="ic">__</span><b>Titulares</b><small>Con las noticias de las últimas horas</small><span class="r">${store.get('rec:titp', 0) ? 'Récord ' + store.get('rec:titp', 0) + '/10' : 'Sin récord'}</span></button>
      <button class="jc" data-a="palp"><span class="ic">Ab</span><b>Palabra libre</b><small>Una palabra al azar</small><span class="r">${store.get('rec:palabra', 0) ? 'Mejor: ' + plural(store.get('rec:palabra', 0), 'intento') : 'Sin récord'}</span></button>
    </div>`;
  el.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'pal') hojaJuego(`Palabra del día #${n}`, () => jPalabra(true));
    else if (a === 'palp') hojaJuego('Palabra libre', () => jPalabra(false));
    else if (a === 'tit') hojaJuego(`Titulares del día #${n}`, () => jTitulares(true));
    else if (a === 'titp') hojaJuego('Titulares · práctica', () => jTitulares(false));
    else if (a === 'wiki') hojaJuego('¿Cuál se leyó más?', jWiki); };
  pintarDolar();
  const jug = Object.keys(store.get('palHist', {})).length + Object.keys(store.get('titHist', {})).length + store.get('dolarH', []).length;
  $('#jStats').textContent = jug ? `${plural(jug, 'partida')} jugadas` : 'Con las noticias de hoy';
}
function rachaDe(clave, ok) { const h = store.get(clave, {}); let d = hoy0(), c = 0; if (!h[ymd(d)]) d = addD(d, -1); while (h[ymd(d)] && ok(h[ymd(d)])) { c++; d = addD(d, -1); } return c; }

/* ---------- Palabra del día (sale de los titulares de hoy) ---------- */
function jPalabra(diaria) {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), n = nJuego(), hist = store.get('palHist', {});
  const pal = diaria && JG && JG.palabra ? JG.palabra : null;
  const sol = diaria ? (hist[f] && hist[f].p) || (pal && pal.p) || PALABRAS[((n * 97) % PALABRAS.length + PALABRAS.length) % PALABRAS.length] : PALABRAS[Math.floor(Math.random() * PALABRAS.length)];
  const prog = store.get('palProg', null);
  let filas = diaria && hist[f] ? hist[f].f.slice() : diaria && prog && prog.fecha === f && prog.p === sol ? prog.f.slice() : [], act = '', fin = diaria && !!hist[f];
  const eval_ = g => { const r = Array(5).fill('n'), q = sol.split(''); for (let k = 0; k < 5; k++) if (g[k] === q[k]) { r[k] = 'v'; q[k] = null; }
    for (let k = 0; k < 5; k++) if (r[k] !== 'v') { const j = q.indexOf(g[k]); if (j >= 0) { r[k] = 'a'; q[j] = null; } } return r; };
  const TEC = ['QWERTYUIOP', 'ASDFGHJKLÑ', '⏎ZXCVBNM⌫'];
  const ej = () => { const l = (pal && pal.ej) || (hist[f] && hist[f].ej) || []; if (!diaria || !l.length) return '';
    return `<div class="pl-ej"><div class="lbl"><span>${pal && pal.medios > 1 ? `Hoy la usan ${pal.medios} medios` : 'Dónde apareció hoy'}</span></div>${l.map(x => `<a href="${esc(x.u)}" target="_blank" rel="noopener"><b>${esc(x.t).replace(new RegExp('(' + sol.split('').map(c => '[' + c + ({ A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'ÚÜ' }[c] || '') + ']').join('') + ')', 'i'), '<mark>$1</mark>')}</b><small>${esc(FEED_N(x.src))}</small></a>`).join('')}</div>`; };
  const pinta = () => {
    const est = {}; filas.forEach(g => eval_(g).forEach((r, k) => { const l = g[k], o = { v: 3, a: 2, n: 1 }; if (!est[l] || o[r] > o[est[l]]) est[l] = r; }));
    const rows = [...Array(6).keys()].map(k => { const g = filas[k], e = g ? eval_(g) : null, t = g || (k === filas.length && !fin ? act.padEnd(5) : '     ');
      return `<div class="pl-f">${[...Array(5).keys()].map(j => `<span class="pl-c ${e ? 'e-' + e[j] : t[j].trim() ? 'llena' : ''}">${t[j].trim()}</span>`).join('')}</div>`; }).join('');
    const gano = filas.length && filas[filas.length - 1] === sol;
    J.innerHTML = `<div class="pl"><div class="pl-g">${rows}</div>
      ${fin ? `<div class="pl-fin"><b>${gano ? '¡Bien!' : `Era <span class="mono">${sol}</span>`}</b><span>${gano ? `La encontraste en ${plural(filas.length, 'intento')}.` : 'Se acabaron los intentos.'}</span>
        <div class="acc2">${diaria ? '<button class="btn pri" id="plComp">Compartir resultado</button>' : ''}<button class="btn" id="plOtra">${diaria ? 'Practicar con otra' : 'Otra palabra'}</button></div></div>${ej()}` : ''}
      ${fin ? '' : `<div class="pl-t">${TEC.map(r => `<div>${[...r].map(l => `<button data-l="${l}" class="${l === '⏎' || l === '⌫' ? 'esp' : ''} ${est[l] ? 'e-' + est[l] : ''}">${l === '⏎' ? 'Enviar' : l}</button>`).join('')}</div>`).join('')}</div>`}</div>`;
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
        if (diaria) { hist[f] = { ok: gano, t: filas.length, f: filas, p: sol, ej: pal ? pal.ej : [] }; store.set('palHist', hist); store.set('palProg', null); }
        else if (gano) { const rec = store.get('rec:palabra', 0); if (!rec || filas.length < rec) store.set('rec:palabra', filas.length); }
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

/* ---------- Titulares: completa la palabra que falta ---------- */
const VACIAS = new Set('para como pero porque cuando donde desde hasta entre sobre tras ante contra este esta estos estas esos esas aquel otro otra otros otras todo toda todos todas cada mismo misma solo tambien además ademas aunque según segun mientras luego antes después despues ahora hace tiene tienen tuvo había habia haber sería seria puede pueden dijo dice dicen durante fueron están estan estar sido siendo cuál cual cuales quién quien quienes mucho mucha muchos muchas pocos menos mayor nueva nuevo nuevas nuevos primer primera último ultimo última ultima horas semana millones parte casos video fotos esto allí aquí será serán'.split(' '));
const RE_CAND = /(?<=\s)[a-záéíóúüñ]{5,}(?=[\s,.:;?!»”"']|$)/g;
function armarTitulares(cant, rng) {
  const lim = Date.now() - 36 * 3600e3, vistos = new Set();
  const notas = shuffle(todasNotas.filter(x => x.title && x.title.length > 40 && x.date && x.date > lim && !vistos.has(x.title) && vistos.add(x.title)), rng);
  const bolsa = [...new Set(notas.flatMap(x => x.title.match(RE_CAND) || []).filter(w => !VACIAS.has(w)))];
  const out = [], usadosG = new Set();
  for (const x of notas) {
    if (out.length >= cant) break;
    const g = grupoDe.get(x.link); if (g && usadosG.has(g)) continue;
    const cs = (x.title.match(RE_CAND) || []).filter(w => !VACIAS.has(w)); if (!cs.length) continue;
    const ok = cs.sort((a, b) => b.length - a.length)[0], fin = _norm(ok).slice(-2);
    let dis = bolsa.filter(w => _norm(w) !== _norm(ok) && !cs.includes(w) && Math.abs(w.length - ok.length) <= 3 && _norm(w).slice(-2) === fin);
    if (dis.length < 3) dis = bolsa.filter(w => _norm(w) !== _norm(ok) && !cs.includes(w) && Math.abs(w.length - ok.length) <= 2);
    if (dis.length < 3) continue;
    if (g) usadosG.add(g);
    out.push({ t: x.title.replace(new RegExp('(?<=\\s)' + ok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[\\s,.:;?!»”"\']|$)'), '_____'), ok, ops: shuffle([ok, ...shuffle(dis, rng).slice(0, 3)], rng), u: x.link, src: x.src, img: x.image });
  }
  return out;
}
function jTitulares(diaria) {
  limpiar(); limpiar = () => {};
  const f = ymd(hoy0()), n = nJuego(), hist = store.get('titHist', {});
  const qs = diaria ? (hist[f] ? hist[f].q : (JG && JG.titulares || []).map(q => ({ ...q, src: FEED_N(q.src) }))) : armarTitulares(10, Math.random);
  if (!qs.length) { J.innerHTML = '<p class="err" style="padding:30px 10px">Todavía no hay suficientes titulares. Vuelve en unos minutos.</p>'; return; }
  const resumen = res => `<div class="tt-res">${qs.map((q, i) => `<a href="${esc(q.u)}" target="_blank" rel="noopener" class="tt-r ${res[i] ? 'ok' : 'no'}"><span class="tt-ico">${res[i] ? '✓' : '✕'}</span><span><b>${esc(q.t).replace('_____', `<mark>${esc(q.ok)}</mark>`)}</b><small>${esc(q.src)}</small></span></a>`).join('')}</div>`;
  const fin = res => {
    const pts = res.filter(Boolean).length;
    if (diaria) { if (!hist[f]) { hist[f] = { ok: res, q: qs }; store.set('titHist', hist); } }
    else { const rec = store.get('rec:titp', 0); if (pts > rec) store.set('rec:titp', pts); }
    metrica('juego:titulares' + (diaria ? '_dia' : ''));
    J.innerHTML = `<div class="fin"><div class="score">${pts}<span class="de">/${qs.length}</span></div><div class="k">${diaria ? `Titulares del día #${n}` : 'Práctica'} · ${pts === qs.length ? '¡perfecto!' : pts >= qs.length * .6 ? 'bien informado' : 'toca leer más noticias'}</div>
      <div class="acc2">${diaria ? '<button class="btn pri" id="ttComp">Compartir resultado</button>' : '<button class="btn pri" id="ttOtra">Otra ronda</button>'}</div></div>
      <div class="lbl" style="margin:22px 0 8px"><span>Los titulares completos</span></div>${resumen(res)}`;
    if ($('#ttComp')) $('#ttComp').onclick = () => compartir(`Titulares del día #${n} en Hoy.: ${pts}/${qs.length}\n${res.map(r => r ? '🟩' : '🟥').join('')}\n${location.origin}/#juegos`);
    if ($('#ttOtra')) $('#ttOtra').onclick = () => jTitulares(false);
  };
  if (diaria && hist[f]) return fin(hist[f].ok);
  let k = 0; const res = [];
  const sig = () => {
    if (k >= qs.length) return fin(res);
    const q = qs[k];
    J.innerHTML = `<div class="j-hud"><span>Titular ${k + 1} de ${qs.length}</span><span>${res.filter(Boolean).length} aciertos</span></div>
      <div class="tt-q">${q.img ? `<div class="tt-img" style="background-image:${cssUrl(q.img)}"></div>` : ''}<p>${esc(q.t).replace('_____', '<span class="hueco">_____</span>')}</p><small>${esc(q.src)}</small></div>
      <div class="tv-o">${q.ops.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="ttSig"></div>`;
    J.querySelector('.tv-o').onclick = e => {
      const b = e.target.closest('button'), box = J.querySelector('.tv-o'); if (!b || box.classList.contains('listo')) return;
      box.classList.add('listo'); const bien = q.ops[+b.dataset.i] === q.ok; res.push(bien);
      box.querySelectorAll('button').forEach((x, j) => { if (q.ops[j] === q.ok) x.classList.add('bien'); else if (x === b) x.classList.add('mal'); });
      J.querySelector('.hueco').outerHTML = `<mark>${esc(q.ok)}</mark>`;
      $('#ttSig').innerHTML = `<div class="tt-acc"><a class="btn" href="${esc(q.u)}" target="_blank" rel="noopener">Leer la noticia ↗</a><button class="btn pri" id="ttNext">${k + 1 < qs.length ? 'Siguiente' : 'Ver resultado'}</button></div>`;
      $('#ttNext').onclick = () => { k++; sig(); }; $('#ttNext').focus();
    };
  };
  sig();
}

/* ---------- El dólar de mañana ---------- */
function resolverDolar() {
  const P = store.get('dolarP', null); if (!P || !trm || !trm.length) return null;
  const nuevas = trm.filter(r => r.de > P.de); if (!nuevas.length) return null;
  const e = nuevas[nuevas.length - 1], ok = P.pick === 'sube' ? e.v > P.v : e.v < P.v;
  const H = store.get('dolarH', []); H.push({ de: e.de, base: P.v, v: e.v, pick: P.pick, ok }); store.set('dolarH', H.slice(-120)); store.set('dolarP', null);
  return { ok, e, P };
}
function pintarDolar() {
  const el = $('#jcDol'); if (!el) return;
  if (!trm || !trm.length) { el.innerHTML = '<div class="lbl"><span>El dólar de mañana</span></div><p class="faint" style="font-size:13.5px">Esperando la TRM…</p>'; return; }
  const r = resolverDolar(); if (r) toast(r.ok ? `¡Acertaste! La TRM ${r.e.v > r.P.v ? 'subió' : 'bajó'} a $${nf(r.e.v)}` : `Esta vez no: la TRM quedó en $${nf(r.e.v)}`);
  const P = store.get('dolarP', null), H = store.get('dolarH', []), ac = H.filter(x => x.ok).length, u = trm[0], ult = H[H.length - 1];
  let rch = 0; for (let i = H.length - 1; i >= 0 && H[i].ok; i--) rch++;
  el.innerHTML = `<div class="lbl"><span>El dólar de mañana</span><span class="faint">${H.length ? `${ac} de ${H.length} aciertos${rch > 1 ? ` · racha ${rch}` : ''}` : 'pronóstico diario'}</span></div>
    ${P ? `<p class="dl-p">Dijiste que la TRM <b class="${P.pick === 'sube' ? 'up' : 'dn'}">${P.pick === 'sube' ? 'sube ▲' : 'baja ▼'}</b> frente a <b>$${nf(P.v)}</b>.</p><p class="faint" style="font-size:12.5px;margin-top:4px">Se resuelve sola cuando la Superfinanciera publique la siguiente TRM (normalmente esta tarde o el próximo día hábil).</p>`
      : `<p class="dl-p">La última TRM publicada es <b>$${nf(u.v)}</b>${u.de > ymd(hoy0()) ? ' (rige mañana)' : ''}. ¿La siguiente será mayor o menor?</p>
      <div class="dl-b"><button class="btn" data-p="sube"><span class="up">▲</span> Sube</button><button class="btn" data-p="baja"><span class="dn">▼</span> Baja</button></div>`}
    ${ult && !P ? `<p class="faint" style="font-size:12px;margin-top:8px">Último: dijiste ${ult.pick} y quedó en $${nf(ult.v)} ${ult.ok ? '· acertaste' : '· fallaste'}.</p>` : ''}`;
  el.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; store.set('dolarP', { de: u.de, v: u.v, pick: b.dataset.p, t: Date.now() }); metrica('juego:dolar'); toast('Pronóstico guardado'); pintarDolar(); };
}

/* ---------- ¿Cuál se leyó más? (Wikipedia, ayer) ---------- */
async function jWiki() {
  limpiar(); limpiar = () => {};
  J.innerHTML = '<span class="skel" style="height:260px"></span>';
  let lista = [];
  try { const s = await datos('social', 'social.php', 20); lista = (s.wiki || []).filter(x => x.v > 0); } catch {}
  if (lista.length < 4) { J.innerHTML = '<p class="err" style="padding:30px 10px">No se pudo traer lo más leído de Wikipedia. Intenta más tarde.</p>'; return; }
  let racha = 0, a = lista[Math.floor(Math.random() * lista.length)], usados = new Set([a.t]);
  const otro = () => { const l = lista.filter(x => !usados.has(x.t) && x.v !== a.v); if (!l.length) return null; const b = l[Math.floor(Math.random() * l.length)]; usados.add(b.t); return b; };
  const wurl = t => 'https://es.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
  const fin = gano => {
    const rec = store.get('rec:wiki', 0), nuevo = racha > rec; if (nuevo) store.set('rec:wiki', racha); metrica('juego:wiki');
    J.innerHTML += `<div class="fin" style="padding-top:18px"><div class="score">${racha}</div><div class="k">${gano ? '¡Las acertaste todas!' : 'seguidas'} · ${nuevo ? '<span style="color:var(--accent)">¡nuevo récord!</span>' : 'récord: ' + rec}</div><div class="acc2"><button class="btn pri" id="wkOtra">Otra vez</button></div></div>`;
    $('#wkOtra').onclick = jWiki;
  };
  const ronda = () => {
    const b = otro(); if (!b) return fin(true);
    const par = Math.random() < .5 ? [a, b] : [b, a];
    J.innerHTML = `<div class="j-hud"><span>Lo más leído ayer en Wikipedia en español</span><span>${racha} seguidas</span></div><p class="wk-q">¿Cuál tuvo más visitas?</p>
      <div class="wk">${par.map((x, i) => `<button class="wk-o" data-i="${i}"><b>${esc(x.t)}</b><span class="wk-v" hidden>${nf(x.v, 0)} visitas</span></button>`).join('<span class="wk-vs">vs</span>')}</div>`;
    J.querySelector('.wk').onclick = e => {
      const o = e.target.closest('.wk-o'), box = J.querySelector('.wk'); if (!o || box.classList.contains('listo')) return;
      box.classList.add('listo'); const sel = par[+o.dataset.i], otra = par[1 - o.dataset.i], bien = sel.v > otra.v;
      box.querySelectorAll('.wk-o').forEach((x, j) => { x.querySelector('.wk-v').hidden = false; x.classList.add(par[j].v >= Math.max(a.v, b.v) ? 'bien' : 'mal'); });
      box.insertAdjacentHTML('afterend', `<p class="wk-l"><a href="${esc(wurl(sel.t))}" target="_blank" rel="noopener">Ver “${esc(sel.t)}” en Wikipedia ↗</a></p>`);
      if (bien) { racha++; a = sel; setTimeout(ronda, 1300); } else setTimeout(() => fin(false), 900);
    };
  };
  ronda();
}
