/* =========================================================
   JUEGOS (módulo aparte, se carga al abrir la pestaña)
   ========================================================= */
const VER = 132;
const nJuego = () => diaN(hoy0()) - diaN(new Date(2026, 10, 30)) + 1;
let juegosCarg = null;
function cargarJuegos() {
  if (!juegosCarg) juegosCarg = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = '/juegos.js?v=' + VER; sc.onload = ok; sc.onerror = () => { juegosCarg = null; sc.remove(); no(); }; document.head.appendChild(sc); });
  return juegosCarg;
}
function abrirJuegosTab() { cargarJuegos().then(() => pintarJuegos()).catch(() => { $('#jx').innerHTML = '<p class="err">No cargaron los juegos. Revisa la conexión e inténtalo de nuevo.</p>'; }); }
document.addEventListener('tab', e => { if (e.detail === 'p-juegos') abrirJuegosTab(); });

/* =========================================================
   MÁS: HERRAMIENTAS, MONEDAS, AJUSTES
   ========================================================= */
const H = {};
/*@@HERR@@*/
function pintarAjustes() {
  const t = document.documentElement.dataset.theme;
  $('#masC').innerHTML = `
    <div class="sec-t" style="margin-top:4px">Apariencia</div>
    <div class="seg" id="ajTema"><button data-t="dark" class="${t === 'dark' ? 'on' : ''}">Oscuro</button><button data-t="light" class="${t === 'light' ? 'on' : ''}">Claro</button></div>
    <div class="sec-t">Pantalla</div>
    <label class="chk res" style="padding:12px 14px"><input type="checkbox" id="ajCinta" ${cintaOn() ? 'checked' : ''}> Mostrar la cinta de datos en la parte de abajo</label>
    <div class="sec-t">Ubicación del clima</div>
    <div class="res"><div class="det" style="margin:0">${ciudad ? `Ciudad actual: <b>${esc(ciudad.nombre)}</b>` : 'Aún no eliges ciudad.'}</div><div class="pie" style="margin-top:12px"><button class="btn" id="ajCiu">Cambiar ciudad</button><button class="btn" id="ajGeo">Usar mi ubicación</button></div></div>
    <div class="sec-t">App</div>
    <div class="res"><div class="det" style="margin:0">Instálala en tu celular o computador para abrirla como una app.</div><div class="pie" style="margin-top:12px"><button class="btn pri" id="ajInst">Instalar</button></div><div class="leyenda-c" id="ajInstN" style="margin-top:8px"></div></div>
    <div class="sec-t">Datos</div>
    <div class="res"><div class="det" style="margin:0">Tus guardadas, récords y preferencias se guardan solo en este navegador.</div><div class="pie" style="margin-top:12px"><button class="btn" id="ajBorrar">Borrar mis datos</button></div></div>`;
  $('#ajTema').onclick = e => { const b = e.target.closest('button'); if (!b) return; ponerTema(b.dataset.t); $$('#ajTema button').forEach(x => x.classList.toggle('on', x === b)); pintarGrafico(); };
  $('#ajCinta').onchange = e => { store.set('cinta', e.target.checked); aplicarCinta(); pintarCinta(); };
  $('#ajCiu').onclick = abrirCiudad;
  $('#ajGeo').onclick = () => pedirUbicacion(ok => { if (ok) { toast('Ubicación actualizada'); pintarAjustes(); } });
  $('#ajInst').onclick = async () => {
    if (promptInstalar) { promptInstalar.prompt(); await promptInstalar.userChoice; promptInstalar = null; return; }
    $('#ajInstN').textContent = /iphone|ipad/i.test(navigator.userAgent) ? 'En iPhone: toca Compartir y luego «Agregar a inicio».' : 'Usa el menú del navegador: «Instalar app» o «Agregar a pantalla de inicio».';
  };
  let armado = false;
  $('#ajBorrar').onclick = e => {
    if (!armado) { armado = true; e.target.textContent = 'Toca otra vez para confirmar'; setTimeout(() => { armado = false; if (e.target.isConnected) e.target.textContent = 'Borrar mis datos'; }, 4000); return; }
    try { Object.keys(localStorage).filter(k => k.startsWith('portal:')).forEach(k => localStorage.removeItem(k)); } catch (e) { fallo(e); }
    toast('Datos borrados'); setTimeout(() => location.reload(), 600);
  };
}
// --- Monedas (calculadora multi-moneda con análisis) ---
const nomMoneda = (() => { let dn = null; try { dn = new Intl.DisplayNames(['es'], { type: 'currency' }); } catch (e) { fallo(e); } return c => { const u = c.toUpperCase(); try { const n = dn && dn.of(u); return n && n !== u ? n : u; } catch { return u; } }; })();
const calc = { monto: store.get('cMonto', '100'), base: store.get('cBase', 'usd'), destinos: store.get('cDest', ['cop', 'eur', 'mxn', 'gbp', 'brl']) };
const FX_DIAS = [30, 26, 22, 18, 14, 10, 7, 4, 1];
let fxm = null;
const fxRecorte = j => { const m = {}; MONEDAS.forEach(c => { if (j.usd && j.usd[c]) m[c] = j.usd[c]; }); return { fecha: j.date, m }; };
async function fxDia(tag) {
  for (const u of [`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${tag}/v1/currencies/usd.json`, `https://${tag}.currency-api.pages.dev/v1/currencies/usd.json`]) { try { return fxRecorte(await getJSON(u, 8000)); } catch (e) { fallo(e); } }
  throw new Error('fx');
}
async function cargarFXM() {
  const hoy = hoy0();
  let ultimo = store.get('fx:latest', null);
  if (!ultimo || Date.now() - ultimo.t > 3 * 3600e3) { try { ultimo = { t: Date.now(), d: await fxDia('latest') }; store.set('fx:latest', ultimo); } catch (e) { fallo(e); } }
  const hist = await Promise.all(FX_DIAS.map(async k => { const tag = ymd(addD(hoy, -k)), c = store.get('fx:' + tag, null); if (c) return c; try { const d = await fxDia(tag); store.set('fx:' + tag, d); return d; } catch { return null; } }));
  try { Object.keys(localStorage).filter(k => /^portal:fx:\d{4}-/.test(k) && k.slice(10) < ymd(addD(hoy, -40))).forEach(k => localStorage.removeItem(k)); } catch (e) { fallo(e); }
  fxm = { ultimo: ultimo && ultimo.d, hist: hist.filter(Boolean) };
}
function tasaM(code, snap) { if (code === 'usd') return 1; if (code === 'cop' && trm) { const t = trmEn(snap.fecha); if (t) return t; } return snap.m[code]; }
async function pintarMonedas() {
  $('#masC').innerHTML = `<div class="fila"><input class="campo mono" id="cMonto" inputmode="decimal" style="width:150px;font-size:18px"><select class="campo" id="cBase" style="flex:1;min-width:180px"></select></div>
    <div class="chipsm" id="cChips"></div><div id="cTabla"><span class="skel" style="height:160px;margin-top:14px"></span></div><div class="analisis" id="cAnalisis"></div><div class="leyenda-c" id="cLeyenda" style="margin-top:8px"></div>`;
  const ctrl = () => {
    $('#cBase').innerHTML = MONEDAS.map(c => `<option value="${c}"${c === calc.base ? ' selected' : ''}>${c.toUpperCase()} · ${esc(nomMoneda(c))}</option>`).join('');
    $('#cMonto').value = calc.monto;
    const libres = MONEDAS.filter(c => c !== calc.base && !calc.destinos.includes(c));
    $('#cChips').innerHTML = calc.destinos.filter(c => c !== calc.base).map(c => `<span class="chm">${c.toUpperCase()}<button type="button" data-q="${c}" aria-label="Quitar">×</button></span>`).join('') +
      `<select class="campo" id="cAdd" style="font-size:12px;padding:6px 8px;border-radius:99px"><option value="">+ Añadir moneda</option>${libres.map(c => `<option value="${c}">${c.toUpperCase()} · ${esc(nomMoneda(c))}</option>`).join('')}</select>`;
    $('#cAdd').onchange = e => { if (e.target.value) { calc.destinos.push(e.target.value); store.set('cDest', calc.destinos); ctrl(); render(); } };
  };
  $('#cChips').onclick = e => { const b = e.target.closest('button[data-q]'); if (!b) return; calc.destinos = calc.destinos.filter(c => c !== b.dataset.q); store.set('cDest', calc.destinos); ctrl(); render(); };
  $('#cMonto').oninput = e => { calc.monto = e.target.value; store.set('cMonto', calc.monto); render(); };
  $('#cBase').onchange = e => { calc.base = e.target.value; store.set('cBase', calc.base); ctrl(); render(); };
  const render = () => {
    if (!$('#cTabla')) return;
    if (!fxm || !fxm.ultimo) { $('#cTabla').innerHTML = fxm ? '<p class="err" style="margin-top:14px">No se pudieron cargar las tasas.</p>' : '<span class="skel" style="height:160px;margin-top:14px"></span>'; return; }
    const B = calc.base, monto = parseMonto(calc.monto), U = fxm.ultimo;
    const cross = (snap, c) => { const tb = tasaM(B, snap), tc = tasaM(c, snap); return tb && tc ? tc / tb : NaN; };
    const hist = fxm.hist.slice().sort((a, b) => a.fecha < b.fecha ? -1 : 1);
    const haceK = k => { const f = ymd(addD(hoy0(), -k)); return hist.filter(s => s.fecha <= f).pop() || hist[0]; };
    const filas = calc.destinos.filter(c => c !== B).map(c => { const now = cross(U, c), h7 = haceK(7), h30 = haceK(30);
      return { c, now, eq: monto * now, v7: h7 ? (now / cross(h7, c) - 1) * 100 : NaN, v30: h30 ? (now / cross(h30, c) - 1) * 100 : NaN }; });
    const pv = v => isFinite(v) ? `<span class="${v > 0.005 ? 'pos' : v < -0.005 ? 'neg' : ''}">${v > 0 ? '+' : v < 0 ? '−' : ''}${nf(Math.abs(v))} %</span>` : '<span class="faint">—</span>';
    $('#cTabla').innerHTML = filas.length ? `<table class="tabla"><thead><tr><th>Moneda</th><th>Equivale</th><th>7 días</th><th>30 días</th></tr></thead><tbody>${filas.map(f =>
      `<tr><td><b>${f.c.toUpperCase()}</b><small>${esc(nomMoneda(f.c))}</small></td><td>${nfAuto(f.eq)}</td><td>${pv(f.v7)}</td><td>${pv(f.v30)}</td></tr>`).join('')}</tbody></table>` : '<p class="err" style="margin-top:14px">Añade al menos una moneda.</p>';
    const ok = filas.filter(f => isFinite(f.v30)); let txt = '';
    if (ok.length === 1) txt = `En 30 días, 1 ${B.toUpperCase()} pasó de <b>${nfAuto(ok[0].now / (1 + ok[0].v30 / 100))}</b> a <b>${nfAuto(ok[0].now)} ${ok[0].c.toUpperCase()}</b> (${pv(ok[0].v30)}).`;
    else if (ok.length > 1) { const s = ok.slice().sort((a, b) => b.v30 - a.v30), mx = s[0], mn = s[s.length - 1];
      txt = mn.v30 > 0 ? `En 30 días, el <b>${B.toUpperCase()}</b> se fortaleció frente a todas; más frente al <b>${mx.c.toUpperCase()}</b> (${pv(mx.v30)}).`
        : mx.v30 < 0 ? `En 30 días, el <b>${B.toUpperCase()}</b> se debilitó frente a todas; más frente al <b>${mn.c.toUpperCase()}</b> (${pv(mn.v30)}).`
        : `En 30 días, el <b>${B.toUpperCase()}</b> ganó más frente al <b>${mx.c.toUpperCase()}</b> (${pv(mx.v30)}) y perdió más frente al <b>${mn.c.toUpperCase()}</b> (${pv(mn.v30)}).`; }
    $('#cAnalisis').innerHTML = txt;
    $('#cLeyenda').textContent = `Positivo: el ${B.toUpperCase()} compra más de esa moneda. Tasas de mercado de cierre diario (${U.fecha}); COP con la TRM oficial.`;
  };
  ctrl(); render();
  if (!fxm) { await cargarFXM(); render(); }
}

/* =========================================================
   BIENVENIDA (primera vez) Y ARRANQUE
   ========================================================= */
function bienvenida() {
  store.set('bienv', 1);
  {
    // si ya dio permiso, refresca su ubicación sin preguntar
    if (ciudad && ciudad.geo && navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then(p => { if (p.state === 'granted') pedirUbicacion(); }).catch(() => {});
    return;
  }
  const b = $('#bienv'); b.hidden = false;
  const cerrar = () => { store.set('bienv', 1); b.hidden = true; };
  $('#bUbic').onclick = () => { $('#bUbic').textContent = 'Buscando tu ubicación…'; pedirUbicacion(() => cerrar()); };
  $('#bCiudad').onclick = () => { cerrar(); abrirCiudad(); };
  $('#bLuego').onclick = cerrar;
}

pintarCats(); pintarMazo(); pintarDato(true);
tic(); setInterval(tic, 1000);
bienvenida();
