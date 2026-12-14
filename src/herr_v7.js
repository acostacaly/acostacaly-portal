// --- Días hábiles ---
let habModo = 'entre';
H.habiles = () => {
  const h = hoy0();
  $('#herr').innerHTML = `
    <div class="seg" id="habSeg"><button data-m="entre" class="${habModo === 'entre' ? 'on' : ''}">Entre dos fechas</button><button data-m="sumar" class="${habModo === 'sumar' ? 'on' : ''}">Sumar días hábiles</button></div>
    ${habModo === 'entre' ? `
    <div class="fila"><label>Desde<input type="date" class="campo" id="hb1" value="${ymd(h)}"></label><label>Hasta<input type="date" class="campo" id="hb2" value="${ymd(addD(h, 30))}"></label>
      <label style="flex-direction:row;align-items:center;gap:7px;padding-bottom:9px"><input type="checkbox" id="hbSig" checked style="accent-color:var(--accent)"> Contar desde el día siguiente</label></div>`
    : `<div class="fila"><label>Fecha inicial<input type="date" class="campo" id="hb1" value="${ymd(h)}"></label><label>Días hábiles<input type="number" class="campo" id="hbN" value="10" min="1" max="1000" style="width:110px"></label></div>`}
    <div class="res" id="hbRes"></div>
    <div class="leyenda-c">Descuenta sábados, domingos y festivos de Colombia (Ley Emiliani y Semana Santa incluidas).</div>`;
  $('#habSeg').onclick = e => { const b = e.target.closest('button'); if (b) { habModo = b.dataset.m; H.habiles(); } };
  $$('#herr input').forEach(i => i.addEventListener('input', calcHabiles));
  calcHabiles();
};
function calcHabiles() {
  const out = $('#hbRes'), v1 = $('#hb1').value; if (!v1) return;
  const d1 = deYmd(v1);
  if (habModo === 'entre') {
    const v2 = $('#hb2').value; if (!v2) return;
    let a = d1, b = deYmd(v2), inv = false; if (b < a) { [a, b] = [b, a]; inv = true; }
    const ini = $('#hbSig').checked ? addD(a, 1) : a;
    let hab = 0, fs = 0; const fest = [];
    for (let d = ini; diaN(d) <= diaN(b); d = addD(d, 1)) { const f = festivoDe(d); if (finde(d)) fs++; else if (f) fest.push({ d, n: f }); else hab++; }
    const cal = Math.max(0, diaN(b) - diaN(ini) + 1);
    out.innerHTML = `<div class="big">${hab}<small>${hab === 1 ? 'día hábil' : 'días hábiles'}</small></div>
      <div class="det">${inv ? 'Fechas invertidas. ' : ''}Del <b>${fCortaA(ini)}</b> al <b>${fCortaA(b)}</b>: ${plural(cal, 'día')} calendario, ${plural(fs, 'día')} de fin de semana${fest.length ? ` y ${plural(fest.length, 'festivo')}: ${fest.map(f => `${esc(f.n)} (${f.d.getDate()} ${MES_C[f.d.getMonth()]})`).join(', ')}` : ', sin festivos entre semana'}.</div>`;
  } else {
    const n = Math.max(0, Math.min(1000, parseInt($('#hbN').value) || 0));
    let d = d1, c = 0; const fest = [];
    while (c < n) { d = addD(d, 1); const f = festivoDe(d); if (finde(d)) continue; if (f) { fest.push({ d, n: f }); continue; } c++; }
    out.innerHTML = `<div class="big">${cap(fCortaA(d))}</div>
      <div class="det">${plural(n, 'día hábil', 'días hábiles')} después del ${fCortaA(d1)} (${plural(diaN(d) - diaN(d1), 'día')} calendario)${fest.length ? `. Se saltan ${plural(fest.length, 'festivo')}: ${fest.map(f => `${esc(f.n)} (${f.d.getDate()} ${MES_C[f.d.getMonth()]})`).join(', ')}` : ''}.</div>`;
  }
}

// --- IVA y porcentajes ---
let ivaModo = 'iva';
H.iva = () => {
  $('#herr').innerHTML = `
    <div class="seg" id="ivaSeg"><button data-m="iva" class="${ivaModo === 'iva' ? 'on' : ''}">IVA</button><button data-m="pct" class="${ivaModo === 'pct' ? 'on' : ''}">Porcentajes</button></div>
    ${ivaModo === 'iva' ? `
    <div class="fila"><label>Valor<input class="campo" id="ivV" inputmode="decimal" value="100000" style="width:160px;font-family:var(--mono)"></label>
      <label>Tarifa<select class="campo" id="ivT"><option value="19">19 %</option><option value="5">5 %</option><option value="0">0 %</option><option value="x">Otra…</option></select></label>
      <label id="ivXl" hidden>Tarifa %<input class="campo" id="ivX" inputmode="decimal" value="8" style="width:80px"></label>
      <label>El valor<select class="campo" id="ivM"><option value="sin">no incluye IVA</option><option value="con">ya incluye IVA</option></select></label></div>
    <div class="res" id="ivRes"></div>` : `
    <div class="res"><div class="fila" style="align-items:center;gap:8px;font-size:14px">¿Cuánto es <input class="campo" id="p1a" value="15" style="width:70px"> % de <input class="campo" id="p1b" value="250000" style="width:120px"> ? <b class="mono" id="p1r" style="font-size:17px"></b></div></div>
    <div class="res"><div class="fila" style="align-items:center;gap:8px;font-size:14px"><input class="campo" id="p2a" value="45000" style="width:110px"> ¿qué % es de <input class="campo" id="p2b" value="300000" style="width:120px"> ? <b class="mono" id="p2r" style="font-size:17px"></b></div></div>
    <div class="res"><div class="fila" style="align-items:center;gap:8px;font-size:14px">Variación de <input class="campo" id="p3a" value="3500" style="width:100px"> a <input class="campo" id="p3b" value="3618" style="width:100px"> <b class="mono" id="p3r" style="font-size:17px"></b></div></div>`}`;
  $('#ivaSeg').onclick = e => { const b = e.target.closest('button'); if (b) { ivaModo = b.dataset.m; H.iva(); } };
  $$('#herr input, #herr select').forEach(i => i.addEventListener('input', calcIva));
  calcIva();
};
function calcIva() {
  if (ivaModo === 'iva') {
    const v = parseMonto($('#ivV').value), sel = $('#ivT').value; $('#ivXl').hidden = sel !== 'x';
    const t = (sel === 'x' ? parseMonto($('#ivX').value) : +sel) / 100, con = $('#ivM').value === 'con';
    const base = con ? v / (1 + t) : v, iva = base * t, total = base + iva;
    $('#ivRes').innerHTML = `<div class="big">$${nf(total, 2)}<small>total con IVA</small></div>
      <div class="det">Base: <b>$${nf(base, 2)}</b> · IVA (${nf(t * 100, t * 100 % 1 ? 2 : 0)} %): <b>$${nf(iva, 2)}</b></div>`;
  } else {
    const g = id => parseMonto($(id).value);
    $('#p1r').textContent = '= ' + nfAuto(g('#p1a') / 100 * g('#p1b'));
    $('#p2r').textContent = g('#p2b') ? '= ' + nf(g('#p2a') / g('#p2b') * 100) + ' %' : '';
    const a = g('#p3a'), b = g('#p3b'); $('#p3r').textContent = a ? `= ${b >= a ? '+' : '−'}${nf(Math.abs((b / a - 1) * 100))} %` : '';
  }
}

// --- Contraseña ---
const clave = { len: 20, may: true, min: true, num: true, sim: true, amb: true };
H.clave = () => {
  $('#herr').innerHTML = `
    <div class="res"><div class="pw" id="pw"></div><div class="fuerza"><i id="pwF"></i></div><div class="det" id="pwD"></div></div>
    <div class="fila"><label style="flex:1;min-width:200px">Longitud: <b class="mono" id="pwLv" style="color:var(--text)">${clave.len}</b><input type="range" id="pwL" min="8" max="64" value="${clave.len}" style="accent-color:var(--accent)"></label></div>
    <div class="fila" style="gap:14px;font-size:13px">${[['may', 'Mayúsculas'], ['min', 'Minúsculas'], ['num', 'Números'], ['sim', 'Símbolos'], ['amb', 'Evitar ambiguos (O0l1)']].map(([k, n]) =>
      `<label style="flex-direction:row;align-items:center;gap:6px;color:var(--text);font-size:13px"><input type="checkbox" data-k="${k}" ${clave[k] ? 'checked' : ''} style="accent-color:var(--accent)">${n}</label>`).join('')}</div>
    <div class="pie" style="padding-top:0"><button class="btn pri" id="pwOtra">Generar otra</button><button class="btn" id="pwCopiar">Copiar</button></div>
    <div class="leyenda-c">Se genera en tu navegador con criptografía segura. No se envía ni se guarda.</div>`;
  $('#pwL').oninput = e => { clave.len = +e.target.value; $('#pwLv').textContent = clave.len; genClave(); };
  $$('#herr input[data-k]').forEach(i => i.onchange = () => { clave[i.dataset.k] = i.checked; genClave(); });
  $('#pwOtra').onclick = genClave; $('#pwCopiar').onclick = () => copiar($('#pw').textContent);
  genClave();
};
function genClave() {
  let set = '';
  if (clave.may) set += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; if (clave.min) set += 'abcdefghijklmnopqrstuvwxyz';
  if (clave.num) set += '0123456789'; if (clave.sim) set += '!@#$%&*?-_=+.:;';
  if (clave.amb) set = set.replace(/[O0Il1]/g, '');
  if (!set) { $('#pw').textContent = 'Elige al menos un tipo de carácter'; return; }
  const out = [], lim = 256 - (256 % set.length), buf = new Uint8Array(1);
  while (out.length < clave.len) { crypto.getRandomValues(buf); if (buf[0] < lim) out.push(set[buf[0] % set.length]); }
  $('#pw').textContent = out.join('');
  const bits = Math.round(clave.len * Math.log2(set.length));
  const [et, w, col] = bits < 50 ? ['Débil', 25, 'var(--bad)'] : bits < 75 ? ['Aceptable', 50, 'var(--accent)'] : bits < 100 ? ['Fuerte', 78, 'var(--ok)'] : ['Muy fuerte', 100, 'var(--ok)'];
  $('#pwF').style.width = w + '%'; $('#pwF').style.background = col;
  $('#pwD').innerHTML = `<b>${et}</b> · ${bits} bits de entropía`;
}

// --- QR ---
let qrLib = null;
function cargarQRLib() {
  if (qrLib) return qrLib;
  return (qrLib = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; s.onload = () => ok(window.qrcode); s.onerror = mal; document.head.appendChild(s); }));
}
H.qr = () => {
  $('#herr').innerHTML = `
    <div class="fila"><label style="flex:1;min-width:220px">Enlace o texto<input class="campo" id="qrT" value="${esc(store.get('qrT', 'https://'))}" style="font-size:14px"></label></div>
    <div class="qr-box"><canvas id="qrC" width="330" height="330"></canvas>
      <div style="display:flex;flex-direction:column;gap:8px"><span class="muted" style="font-size:13px;max-width:240px">El código se genera en tu navegador. Sirve para enlaces, WhatsApp (https://wa.me/57…), wifi o cualquier texto.</span>
      <div class="pie" style="padding-top:0"><button class="btn pri" id="qrDesc">Descargar PNG</button></div></div></div>`;
  let t; $('#qrT').oninput = () => { clearTimeout(t); t = setTimeout(dibujarQR, 200); };
  $('#qrDesc').onclick = () => { const a = document.createElement('a'); a.download = 'codigo-qr.png'; a.href = $('#qrC').toDataURL('image/png'); a.click(); };
  dibujarQR();
};
async function dibujarQR() {
  const txt = $('#qrT').value, cv = $('#qrC'); store.set('qrT', txt);
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (!txt.trim()) return;
  try {
    const qrcode = await cargarQRLib();
    if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs['UTF-8']) qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const q = qrcode(0, 'M'); q.addData(txt); q.make();
    const n = q.getModuleCount(), m = 2, sz = Math.floor(cv.width / (n + m * 2)), off = Math.floor((cv.width - sz * n) / 2);
    ctx.fillStyle = '#111';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(off + c * sz, off + r * sz, sz, sz);
  } catch { ctx.fillStyle = '#999'; ctx.font = '14px sans-serif'; ctx.fillText('Texto demasiado largo', 90, 165); }
}

// --- Hora mundial (personalizable) ---
const tzLocal = Intl.DateTimeFormat().resolvedOptions().timeZone;
const sinTilde = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const nomCiudad = tz => { const c = CIUDADES.find(c => c[1] === tz); return c ? c[0] : tz.split('/').pop().replace(/_/g, ' '); };
let relojes = (() => {
  const r = store.get('relojes2', null); if (Array.isArray(r)) return r;
  const v = store.get('relojes', ['America/New_York', 'Europe/Madrid', 'America/Mexico_City', 'America/Argentina/Buenos_Aires', 'Europe/London', 'Asia/Tokyo']);
  return v.map(tz => ({ tz, n: nomCiudad(tz) }));
})();
const rjCfg = { h24: store.get('rj24', false), hoy: store.get('rjHoy', true) };
let rjDesp = 0, rjEdit = false;
const guardarRelojes = () => { store.set('relojes2', relojes); relojesTick(); };
function offMin(tz, d = new Date()) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d);
  const g = t => +p.find(x => x.type === t).value;
  return Math.round((Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - Math.floor(d.getTime() / 60000) * 60000) / 60000);
}
const horaEn = (tz, d) => d.toLocaleTimeString('es-CO', { timeZone: tz, hour: 'numeric', minute: '2-digit', hourCycle: rjCfg.h24 ? 'h23' : 'h12' });
const horaDec = (tz, d) => { const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', hour: 'numeric', minute: 'numeric' }).formatToParts(d); return +p.find(x => x.type === 'hour').value % 24 + +p.find(x => x.type === 'minute').value / 60; };
const estadoH = h => h >= 8 && h < 18 ? ['s-lab', 'horario laboral'] : h >= 6 && h < 22 ? ['s-dia', 'de día'] : ['s-noche', 'de noche'];
const difTxt = (tz, d) => { const m = offMin(tz, d) - offMin(tzLocal, d), a = Math.abs(m); return m === 0 ? 'misma hora' : (m > 0 ? '+' : '−') + Math.floor(a / 60) + ' h' + (a % 60 ? ' ' + (a % 60) + ' min' : ''); };
const diaRel = (tz, d) => {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(d), base = new Intl.DateTimeFormat('en-CA', { timeZone: tzLocal }).format(rjDesp ? d : new Date());
  const wd = d.toLocaleDateString('es-CO', { timeZone: tz, weekday: 'short' }).replace('.', '');
  return f > base ? `${wd} · mañana` : f < base ? `${wd} · ayer` : wd;
};
function momentoPlan() {
  const now = new Date(); if (!rjDesp) return now;
  const b = new Date(now); b.setSeconds(0, 0); b.setMinutes(b.getMinutes() < 30 ? 0 : 30);
  return new Date(b.getTime() + rjDesp * 60000);
}
H.mundo = () => {
  $('#herr').innerHTML = `
    <div class="rj-top"><div class="seg" id="rjFmt"><button data-f="12" class="${rjCfg.h24 ? '' : 'on'}">12 h</button><button data-f="24" class="${rjCfg.h24 ? 'on' : ''}">24 h</button></div>
      <button class="btn${rjEdit ? ' pri' : ''}" id="rjEd">${rjEdit ? 'Listo' : 'Editar'}</button></div>
    <div class="relojes${rjEdit ? ' editando' : ''}" id="rjs"></div>
    <div class="res rj-plan"><div class="rj-plan-t"><span>Planear una hora</span><b id="rjPlanT">Ahora</b></div>
      <input type="range" id="rjPlan" min="-720" max="720" step="30" value="${rjDesp}">
      <div class="leyenda-c">Mueve la barra para ver qué hora será en cada ciudad. <span class="rj-ley s-lab">horario laboral</span> <span class="rj-ley s-dia">de día</span> <span class="rj-ley s-noche">de noche</span></div>
      <button class="link-b" id="rjAhora"${rjDesp ? '' : ' hidden'}>Volver a la hora actual</button></div>
    <div class="sec-t">Añadir ciudad</div>
    <input class="campo" id="rjBus" placeholder="Busca una ciudad o un país" autocomplete="off" style="width:100%">
    <div class="rj-res" id="rjRes"></div>
    <label class="chk"><input type="checkbox" id="rjHoy" ${rjCfg.hoy ? 'checked' : ''}> Mostrar mis relojes en la sección Hoy</label>`;
  $('#rjFmt').onclick = e => { const b = e.target.closest('button'); if (!b) return; rjCfg.h24 = b.dataset.f === '24'; store.set('rj24', rjCfg.h24); $$('#rjFmt button').forEach(x => x.classList.toggle('on', x === b)); relojesTick(); };
  $('#rjEd').onclick = () => { rjEdit = !rjEdit; H.mundo(); };
  $('#rjPlan').oninput = e => { rjDesp = +e.target.value; $('#rjAhora').hidden = !rjDesp; relojesTick(); };
  $('#rjAhora').onclick = () => { rjDesp = 0; $('#rjPlan').value = 0; $('#rjAhora').hidden = true; relojesTick(); };
  $('#rjHoy').onchange = e => { rjCfg.hoy = e.target.checked; store.set('rjHoy', rjCfg.hoy); relojesTick(); };
  $('#rjBus').oninput = buscarRel;
  $('#rjRes').onclick = e => {
    const b = e.target.closest('button[data-tz]'); if (!b) return;
    if (relojes.some(r => r.tz === b.dataset.tz && r.n === b.dataset.n)) { toast('Ya está en tu lista'); return; }
    relojes.push({ tz: b.dataset.tz, n: b.dataset.n }); guardarRelojes(); toast(`${b.dataset.n} añadida`);
    $('#rjBus').value = ''; buscarRel();
  };
  $('#rjs').onclick = e => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const i = +b.dataset.i, a = b.dataset.a;
    if (a === 'x') relojes.splice(i, 1);
    else if (a === 'up' && i > 0) [relojes[i - 1], relojes[i]] = [relojes[i], relojes[i - 1]];
    else if (a === 'dn' && i < relojes.length - 1) [relojes[i + 1], relojes[i]] = [relojes[i], relojes[i + 1]];
    else if (a === 'ren') {
      const c = b.closest('.rj').querySelector('.c');
      c.innerHTML = `<input class="rj-ren" value="${esc(relojes[i].n)}" maxlength="28">`;
      const inp = c.querySelector('input'); inp.focus(); inp.select();
      const fin = () => { const v = inp.value.trim(); if (v) relojes[i].n = v; inp.remove(); guardarRelojes(); };
      inp.onkeydown = ev => { if (ev.key === 'Enter') inp.blur(); if (ev.key === 'Escape') { inp.value = relojes[i].n; inp.blur(); } };
      inp.onblur = fin; return;
    }
    guardarRelojes();
  };
  buscarRel(); relojesTick();
};
let zonasIANA = null;
function buscarRel() {
  const q = sinTilde($('#rjBus') ? $('#rjBus').value.trim() : ''), out = $('#rjRes'); if (!out) return;
  if (!q) { out.innerHTML = `<div class="leyenda-c">Sugeridas: ${CIUDADES.filter(c => !relojes.some(r => r.tz === c[1])).slice(0, 8).map(c => `<button class="rj-sug" data-tz="${c[1]}" data-n="${esc(c[0])}">${esc(c[0])}</button>`).join('')}</div>`; return; }
  const now = new Date();
  let res = CIUDADES.filter(c => sinTilde(c[0]).includes(q) || sinTilde(c[2]).includes(q) || sinTilde(c[1].replace(/_/g, ' ')).includes(q)).map(c => ({ n: c[0], tz: c[1], p: c[2] }));
  if (res.length < 12) {
    if (!zonasIANA) { try { zonasIANA = Intl.supportedValuesOf('timeZone'); } catch { zonasIANA = []; } }
    zonasIANA.filter(z => sinTilde(z.replace(/_/g, ' ')).includes(q) && !res.some(r => r.tz === z)).slice(0, 12 - res.length)
      .forEach(z => res.push({ n: z.split('/').pop().replace(/_/g, ' '), tz: z, p: z.split('/')[0] }));
  }
  out.innerHTML = res.length ? res.slice(0, 14).map(r => `<button class="rj-op" data-tz="${r.tz}" data-n="${esc(r.n)}"><span><b>${esc(r.n)}</b><small>${esc(r.p)}</small></span><span class="mono">${horaEn(r.tz, now)} <small>${difTxt(r.tz, now)}</small></span></button>`).join('')
    : '<div class="leyenda-c">No encontré esa ciudad. Prueba con la capital del país o en inglés.</div>';
}
function tarjetaRel(r, i, d, local) {
  const [st, stT] = estadoH(horaDec(r.tz, d));
  const ctl = !local && rjEdit ? `<div class="rj-ctl"><button data-a="up" data-i="${i}" aria-label="Subir">↑</button><button data-a="dn" data-i="${i}" aria-label="Bajar">↓</button><button data-a="ren" data-i="${i}" aria-label="Renombrar">✎</button><button data-a="x" data-i="${i}" aria-label="Quitar">×</button></div>` : '';
  return `<div class="rj ${st}${local ? ' local' : ''}" title="${stT}">${ctl}<div class="c">${local ? 'Tu hora · ' : ''}${esc(r.n)}</div><div class="h">${horaEn(r.tz, d)}</div>
    <div class="o"><span class="rpt"></span>${local ? diaRel(r.tz, d) : `${difTxt(r.tz, d)} · ${diaRel(r.tz, d)}`}</div></div>`;
}
function relojesTick() {
  const d = momentoPlan();
  const cont = $('#rjs');
  if (cont && !cont.querySelector('.rj-ren')) {
    cont.innerHTML = tarjetaRel({ tz: tzLocal, n: nomCiudad(tzLocal) }, -1, d, true) + relojes.map((r, i) => tarjetaRel(r, i, d, false)).join('');
    const t = $('#rjPlanT');
    if (t) t.textContent = rjDesp ? `${horaEn(tzLocal, d)} tu hora · ${rjDesp > 0 ? 'en' : 'hace'} ${nf(Math.abs(rjDesp) / 60, rjDesp % 60 ? 1 : 0)} h` : 'Ahora';
  }
  const hr = $('#hRel'); if (!hr) return;
  if (!rjCfg.hoy || !relojes.length) { hr.hidden = true; return; }
  hr.hidden = false;
  const now = new Date();
  hr.innerHTML = `<div class="lbl"><span>Hora en el mundo</span><span><button class="link-b" id="hRelEd" style="margin:0">Personalizar</button></span></div>
    <div class="hrel">${relojes.slice(0, 6).map(r => { const [st] = estadoH(horaDec(r.tz, now)); return `<div class="hr ${st}"><span class="n"><span class="rpt"></span>${esc(r.n)}</span><span class="t">${horaEn(r.tz, now)}</span><span class="o">${difTxt(r.tz, now)}</span></div>`; }).join('')}</div>`;
  $('#hRelEd').onclick = () => abrirHerr('mundo');
}

// --- Crédito (cuota fija) ---
const cre = store.get('cre', { m: '20000000', t: '24', tipo: 'ea', n: '36' });
H.prestamo = () => {
  $('#herr').innerHTML = `
    <div class="fila"><label>Monto<input class="campo mono" id="crM" inputmode="decimal" value="${esc(cre.m)}" style="width:170px"></label>
      <label>Tasa %<input class="campo mono" id="crT" inputmode="decimal" value="${esc(cre.t)}" style="width:90px"></label>
      <label>Tipo de tasa<select class="campo" id="crTipo"><option value="ea"${cre.tipo === 'ea' ? ' selected' : ''}>efectiva anual (E.A.)</option><option value="mv"${cre.tipo === 'mv' ? ' selected' : ''}>mensual vencida (M.V.)</option></select></label>
      <label>Plazo (meses)<input class="campo mono" id="crN" inputmode="numeric" value="${esc(cre.n)}" style="width:90px"></label></div>
    <div class="res" id="crRes"></div><div id="crTab"></div>
    <div class="leyenda-c">Cuota fija (sistema francés). No incluye seguros, cuota de manejo ni otros cargos que cobre la entidad.</div>`;
  $$('#herr input, #herr select').forEach(i => i.addEventListener('input', calcPrestamo));
  calcPrestamo();
};
function calcPrestamo() {
  cre.m = $('#crM').value; cre.t = $('#crT').value; cre.tipo = $('#crTipo').value; cre.n = $('#crN').value; store.set('cre', cre);
  const P = parseMonto(cre.m), t = parseMonto(cre.t) / 100, n = Math.min(600, Math.max(1, parseInt(cre.n) || 0));
  const i = cre.tipo === 'ea' ? Math.pow(1 + t, 1 / 12) - 1 : t, ea = cre.tipo === 'ea' ? t : Math.pow(1 + t, 12) - 1;
  if (!P) { $('#crRes').innerHTML = '<div class="det" style="margin:0">Escribe el monto del crédito.</div>'; $('#crTab').innerHTML = ''; return; }
  const cuota = i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n, total = cuota * n;
  $('#crRes').innerHTML = `<div class="big">$${nf(cuota, 0)}<small>cuota mensual</small></div>
    <div class="det">Pagas en total <b>$${nf(total, 0)}</b>, de los cuales <b>$${nf(total - P, 0)}</b> son intereses (${nf((total / P - 1) * 100, 1)} % sobre el monto).<br>Tasa equivalente: <b>${nf(i * 100, 3)} % M.V.</b> · <b>${nf(ea * 100, 2)} % E.A.</b></div>`;
  let s = P; const anos = [];
  for (let k = 1; k <= n; k++) { const int = s * i, ab = cuota - int; s -= ab; const a = Math.ceil(k / 12); if (!anos[a]) anos[a] = { int: 0, ab: 0 }; anos[a].int += int; anos[a].ab += ab; anos[a].s = Math.max(0, s); }
  $('#crTab').innerHTML = `<table class="tabla"><thead><tr><th>Año</th><th>Intereses</th><th>Abono a capital</th><th>Saldo</th></tr></thead><tbody>${anos.map((a, k) => a ? `<tr><td><b>${k}</b></td><td>$${nf(a.int, 0)}</td><td>$${nf(a.ab, 0)}</td><td>$${nf(a.s, 0)}</td></tr>` : '').join('')}</tbody></table>`;
}

// --- 4 por mil (GMF) ---
const UVT = { 2025: 49799, 2026: 52374 };
const gmf = store.get('gmf', { m: 'cobro', v: '1000000', ex: false, ya: '0' });
H.gmf = () => {
  const y = new Date().getFullYear(), yU = UVT[y] ? y : Math.max(...Object.keys(UVT).map(Number)), tope = 350 * UVT[yU];
  $('#herr').innerHTML = `
    <div class="seg" id="gmSeg"><button data-m="cobro" class="${gmf.m === 'cobro' ? 'on' : ''}">¿Cuánto me cobran?</button><button data-m="max" class="${gmf.m === 'max' ? 'on' : ''}">¿Cuánto puedo sacar?</button></div>
    <div class="fila"><label>${gmf.m === 'cobro' ? 'Valor del retiro o transferencia' : 'Saldo disponible'}<input class="campo mono" id="gmV" inputmode="decimal" value="${esc(gmf.v)}" style="width:180px"></label></div>
    <label class="chk"><input type="checkbox" id="gmEx" ${gmf.ex ? 'checked' : ''}> Sale de mi cuenta marcada como exenta</label>
    <div class="fila" id="gmYaF"${gmf.ex ? '' : ' hidden'}><label>Lo que ya moviste este mes desde esa cuenta<input class="campo mono" id="gmYa" inputmode="decimal" value="${esc(gmf.ya)}" style="width:180px"></label></div>
    <div class="res" id="gmRes"></div>
    <div class="leyenda-c">El GMF es de $4 por cada $1.000 que salen de tu cuenta (0,4 %). Una cuenta marcada como exenta no paga hasta 350 UVT al mes: <b>$${nf(tope, 0)}</b> en ${yU}${yU !== y ? ' (cuando la DIAN fije la UVT de ' + y + ' se actualiza)' : ''}. Entre cuentas del mismo titular en el mismo banco no se cobra.</div>`;
  $('#gmSeg').onclick = e => { const b = e.target.closest('button'); if (b) { gmf.m = b.dataset.m; store.set('gmf', gmf); H.gmf(); } };
  $('#gmEx').onchange = e => { gmf.ex = e.target.checked; $('#gmYaF').hidden = !gmf.ex; calcGmf(tope); };
  $$('#gmV, #gmYa').forEach(i => i.addEventListener('input', () => calcGmf(tope)));
  calcGmf(tope);
};
function calcGmf(tope) {
  gmf.v = $('#gmV').value; gmf.ya = $('#gmYa').value; store.set('gmf', gmf);
  const v = parseMonto(gmf.v), libre = gmf.ex ? Math.max(0, tope - parseMonto(gmf.ya)) : 0, o = $('#gmRes');
  if (!v) { o.innerHTML = '<div class="det" style="margin:0">Escribe un valor.</div>'; return; }
  if (gmf.m === 'cobro') {
    const grav = Math.max(0, v - libre), imp = grav * 0.004;
    o.innerHTML = `<div class="big">$${nf(imp, 0)}<small>de 4 por mil</small></div>
      <div class="det">Salen de tu cuenta <b>$${nf(v + imp, 0)}</b> en total.${gmf.ex ? (grav ? ` De ese movimiento, <b>$${nf(Math.min(v, libre), 0)}</b> quedan exentos y <b>$${nf(grav, 0)}</b> pagan el impuesto.` : ' Todo el movimiento queda dentro de tu exención del mes.') : ''}</div>`;
  } else {
    // saldo = x + 0,004·(x − libre) cuando x supera lo exento
    const x = v <= libre ? v : (v + 0.004 * libre) / 1.004;
    o.innerHTML = `<div class="big">$${nf(Math.floor(x), 0)}<small>puedes sacar</small></div>
      <div class="det">Con un saldo de $${nf(v, 0)}, el 4 por mil sería de <b>$${nf(v - Math.floor(x), 0)}</b>.</div>`;
  }
}

// --- Unidades ---
const UNI = {
  longitud: { n: 'Longitud', u: { mm: ['milímetros', 0.001], cm: ['centímetros', 0.01], m: ['metros', 1], km: ['kilómetros', 1000], in: ['pulgadas', 0.0254], ft: ['pies', 0.3048], yd: ['yardas', 0.9144], mi: ['millas', 1609.344] } },
  peso: { n: 'Peso', u: { g: ['gramos', 0.001], kg: ['kilogramos', 1], t: ['toneladas', 1000], lb: ['libras', 0.45359237], oz: ['onzas', 0.028349523], arr: ['arrobas (12,5 kg)', 12.5] } },
  temp: { n: 'Temperatura', u: { c: ['grados Celsius'], f: ['grados Fahrenheit'], k: ['kelvin'] } },
  volumen: { n: 'Volumen', u: { ml: ['mililitros', 0.001], l: ['litros', 1], m3: ['metros cúbicos', 1000], gal: ['galones (EE. UU.)', 3.785411784], floz: ['onzas líquidas', 0.0295735296], taza: ['tazas (240 ml)', 0.24] } },
  area: { n: 'Área', u: { m2: ['metros cuadrados', 1], km2: ['kilómetros cuadrados', 1e6], ha: ['hectáreas', 1e4], fan: ['fanegadas (6.400 m²)', 6400], ft2: ['pies cuadrados', 0.09290304], acre: ['acres', 4046.8564224] } },
  velocidad: { n: 'Velocidad', u: { kmh: ['km/h', 1 / 3.6], ms: ['m/s', 1], mph: ['millas/h', 0.44704], kn: ['nudos', 0.514444] } },
  datos: { n: 'Datos', u: { kb: ['kilobytes', 1e3], mb: ['megabytes', 1e6], gb: ['gigabytes', 1e9], tb: ['terabytes', 1e12] } },
};
const uni = store.get('uni', { cat: 'longitud', v: '1', de: 'km', a: 'mi' });
const aBase = (cat, k, v) => cat === 'temp' ? (k === 'c' ? v : k === 'f' ? (v - 32) * 5 / 9 : v - 273.15) : v * UNI[cat].u[k][1];
const deBase = (cat, k, v) => cat === 'temp' ? (k === 'c' ? v : k === 'f' ? v * 9 / 5 + 32 : v + 273.15) : v / UNI[cat].u[k][1];
H.unidades = () => {
  const U = UNI[uni.cat].u; if (!U[uni.de]) uni.de = Object.keys(U)[0]; if (!U[uni.a]) uni.a = Object.keys(U)[1];
  const ops = sel => Object.entries(U).map(([k, [n]]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${n}</option>`).join('');
  $('#herr').innerHTML = `<div class="tit-cats" id="unCat" style="margin-top:0">${Object.entries(UNI).map(([k, c]) => `<button data-c="${k}" class="${k === uni.cat ? 'on' : ''}">${c.n}</button>`).join('')}</div>
    <div class="fila"><label>Valor<input class="campo mono" id="unV" inputmode="decimal" value="${esc(uni.v)}" style="width:140px"></label><label style="flex:1;min-width:150px">De<select class="campo" id="unDe">${ops(uni.de)}</select></label>
      <button class="btn" id="unSw" aria-label="Intercambiar" style="height:42px">⇄</button><label style="flex:1;min-width:150px">A<select class="campo" id="unA">${ops(uni.a)}</select></label></div>
    <div class="res" id="unRes"></div><div id="unTab"></div>`;
  $('#unCat').onclick = e => { const b = e.target.closest('button'); if (b) { uni.cat = b.dataset.c; uni.de = ''; uni.a = ''; store.set('uni', uni); H.unidades(); } };
  $('#unSw').onclick = () => { [uni.de, uni.a] = [uni.a, uni.de]; store.set('uni', uni); H.unidades(); };
  $$('#herr input, #herr select').forEach(i => i.addEventListener('input', calcUnidades));
  calcUnidades();
};
function calcUnidades() {
  uni.v = $('#unV').value; uni.de = $('#unDe').value; uni.a = $('#unA').value; store.set('uni', uni);
  const v = parseMonto(uni.v), b = aBase(uni.cat, uni.de, v), U = UNI[uni.cat].u, fmt = x => Math.abs(x) >= 1e9 || (Math.abs(x) < 1e-4 && x) ? x.toExponential(4).replace('.', ',') : nf(x, Math.abs(x) >= 100 ? 2 : Math.abs(x) >= 1 ? 4 : 6).replace(/,?0+$/, '');
  $('#unRes').innerHTML = `<div class="big">${fmt(deBase(uni.cat, uni.a, b))}<small>${U[uni.a][0]}</small></div><div class="det">${fmt(v)} ${U[uni.de][0]}</div>`;
  $('#unTab').innerHTML = `<table class="tabla"><tbody>${Object.entries(U).filter(([k]) => k !== uni.de).map(([k, [n]]) => `<tr><td>${n}</td><td>${fmt(deBase(uni.cat, k, b))}</td></tr>`).join('')}</tbody></table>`;
}

/* =========================================================
   SALUD: CALCULADORAS
   ========================================================= */
const SC = { bajo: '#4cc3ff', ok: '#34e0b4', med: '#ffc857', alto: '#ff8a3d', mal: '#ff4757' };
const perfil = Object.assign({ edad: '', sexo: '', peso: '', talla: '' }, store.get('salud:perfil', {}));
const guardarPerfil = () => store.set('salud:perfil', perfil);
const num = s => { const n = parseMonto(s); return n > 0 ? n : NaN; };
const nota = '<div class="leyenda-c">Orientativo, con rangos de referencia de la OMS, ADA, AHA y KDIGO. Quien interpreta tus resultados es tu médico, con tu historia clínica.</div>';
// barra de colores con marcador: segs = [[límite superior, etiqueta, color], …]
function escala(v, segs, lo, hi, dec = 0) {
  const cl = x => Math.min(hi, Math.max(lo, x)), pc = x => (cl(x) - lo) / (hi - lo) * 100;
  let prev = lo, seg = segs[segs.length - 1];
  for (const s of segs) if (v < s[0]) { seg = s; break; }
  const barras = segs.map(s => { const w = pc(Math.min(s[0], hi)) - pc(prev); prev = Math.min(s[0], hi); return w > 0 ? `<i style="width:${w}%;background:${s[2]}"></i>` : ''; }).join('');
  const marcas = segs.slice(0, -1).filter(s => s[0] > lo && s[0] < hi).map(s => `<span style="left:${pc(s[0])}%">${nf(s[0], dec)}</span>`).join('');
  return { seg, html: `<div class="esc"><div class="esc-b">${barras}</div>${isFinite(v) ? `<b class="esc-m" style="left:${pc(v)}%"></b>` : ''}<div class="esc-l">${marcas}</div></div>` };
}
const pill = (t, c) => `<span class="cat-p" style="--c:${c}">${t}</span>`;
const resBloque = (val, uni, e, det) => `<div class="res"><div class="big" style="color:${e.seg[2]}">${val}<small>${uni}</small></div>${pill(e.seg[1], e.seg[2])}${e.html}${det ? `<div class="det">${det}</div>` : ''}</div>`;
const campoP = (k, et, w = 90, extra = '') => `<label>${et}<input class="campo mono" data-p="${k}" inputmode="decimal" value="${esc(perfil[k])}" style="width:${w}px" ${extra}></label>`;
const campoSexo = () => `<label>Sexo<select class="campo" data-p="sexo"><option value="">Elegir</option><option value="f"${perfil.sexo === 'f' ? ' selected' : ''}>Mujer</option><option value="m"${perfil.sexo === 'm' ? ' selected' : ''}>Hombre</option></select></label>`;
function enlazar(cont, calc) {
  cont.querySelectorAll('input, select').forEach(i => i.addEventListener('input', () => { if (i.dataset.p) { perfil[i.dataset.p] = i.value; guardarPerfil(); } calc(); }));
  calc();
}
// registro de lecturas (presión y glucosa)
function registro(clave, fila, vacio) {
  const r = store.get('salud:reg:' + clave, []);
  return `<div class="sec-t">Mis lecturas</div>${r.length ? `<div class="reg">${r.slice().reverse().map((x, i) => `<div class="rg"><span class="f">${new Date(x.t).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>${fila(x)}<button data-del="${r.length - 1 - i}" aria-label="Borrar">×</button></div>`).join('')}</div>` : `<div class="leyenda-c">${vacio}</div>`}`;
}
function regGuardar(clave, x) { const r = store.get('salud:reg:' + clave, []); r.push(Object.assign({ t: Date.now() }, x)); store.set('salud:reg:' + clave, r.slice(-60)); }
function regBorrar(clave, i) { const r = store.get('salud:reg:' + clave, []); r.splice(i, 1); store.set('salud:reg:' + clave, r); }

const SALUD = {
  imc: { t: 'Índice de masa corporal', d: 'Peso y estatura', ic: '<path d="M12 4a2 2 0 1 0 0 .01M7 9h10l-1.5 5.5H13L14 21h-4l1-6.5H8.5z"/>' },
  presion: { t: 'Presión arterial', d: 'Clasifica y guarda tus lecturas', ic: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M6.5 12h3l1.5-2.5 2 5 1.5-2.5h3"/>' },
  glucosa: { t: 'Glucosa y HbA1c', d: 'Ayunas, posprandial y A1c', ic: '<path d="M12 3.5s-5.5 6.2-5.5 10.2a5.5 5.5 0 0 0 11 0C17.5 9.7 12 3.5 12 3.5z"/>' },
  lipidos: { t: 'Colesterol y triglicéridos', d: 'Perfil lipídico completo', ic: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="2"/><circle cx="12" cy="16" r="3.5"/>' },
  renal: { t: 'Función renal', d: 'Filtración glomerular (TFG)', ic: '<path d="M9 4c-3 0-5 3-5 7s2 9 5 9c2 0 2.5-2 2.5-4V8C11.5 6 11 4 9 4zM15 4c3 0 5 3 5 7s-2 9-5 9c-2 0-2.5-2-2.5-4V8c0-2 .5-4 2.5-4z"/>' },
  corazon: { t: 'Frecuencia cardíaca', d: 'FC máxima y zonas de entreno', ic: '<path d="M3.5 12h4l2-5 3 10 2.5-6 1.5 1h4"/>' },
  energia: { t: 'Gasto de energía', d: 'Metabolismo basal y diario', ic: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>' },
  agua: { t: 'Hidratación', d: 'Agua diaria sugerida', ic: '<path d="M6 4h12l-1.5 15.5a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M6.6 10h10.8"/>' },
  ciclo: { t: 'Ciclo menstrual', d: 'Tu periodo, días fértiles y próxima fecha', ic: '<path d="M12 3.5s-5 5.8-5 9.5a5 5 0 0 0 10 0c0-3.7-5-9.5-5-9.5z"/><path d="M9.8 14.2a2.4 2.4 0 0 0 2.2 1.6"/>' },
  embarazo: { t: 'Embarazo', d: 'Fecha probable de parto', ic: '<circle cx="12" cy="5.5" r="2"/><path d="M10 9h3.5a4 4 0 0 1 1.5 7.7V21h-5v-5l-1-1.5z"/>' },
};

// Consejos de salud que rotan en la portada de Salud (datos de OMS, OPS, AHA, ADA y MinSalud de Colombia).
// Algunos invitan a usar la calculadora relacionada.
const TIPS_SALUD = [
  ['La presión arterial ideal en adultos es menor de 120/80 mmHg. Desde 130/80 ya se considera elevada.', 'AHA', 'presion'],
  ['Mídete la presión al menos una vez al año si eres adulto; cada 3 a 6 meses si ya te dijeron que está alta.', 'OPS', 'presion'],
  ['En ayunas, una glucosa normal está por debajo de 100 mg/dL. Entre 100 y 125 es prediabetes.', 'ADA', 'glucosa'],
  ['Desde los 35 años (o antes si tienes sobrepeso) conviene medir la glucosa cada 3 años.', 'ADA', 'glucosa'],
  ['El colesterol LDL ("malo") deseable es menor de 100 mg/dL; el HDL, mayor de 40 en hombres y de 50 en mujeres.', 'AHA', 'lipidos'],
  ['Un perfil lipídico cada 4 a 6 años es lo recomendado para adultos sanos; más seguido si hay riesgo.', 'AHA', 'lipidos'],
  ['Un IMC entre 18,5 y 24,9 se considera saludable, aunque no distingue músculo de grasa.', 'OMS', 'imc'],
  ['Una cintura mayor de 90 cm en hombres o 80 cm en mujeres aumenta el riesgo cardiovascular (referencia latinoamericana).', 'MinSalud', 'imc'],
  ['Los adultos necesitan entre 150 y 300 minutos de actividad física moderada a la semana.', 'OMS', 'corazon'],
  ['Para calcular tus zonas de entrenamiento, la frecuencia cardíaca máxima estimada es 208 − 0,7 × tu edad.', 'Tanaka', 'corazon'],
  ['En reposo, un corazón adulto late entre 60 y 100 veces por minuto. Los deportistas pueden estar por debajo de 60.', 'AHA', 'corazon'],
  ['La sed y el color de la orina son buenas guías: amarillo claro suele indicar buena hidratación.', 'OMS', 'agua'],
  ['Menos de 5 gramos de sal al día (una cucharadita) ayuda a prevenir la hipertensión.', 'OMS', 'presion'],
  ['Menos del 10 % de las calorías diarias deberían venir de azúcares añadidos; idealmente menos del 5 %.', 'OMS', 'energia'],
  ['Comer al menos 400 g de frutas y verduras al día (unas 5 porciones) reduce el riesgo de enfermedades crónicas.', 'OMS', null],
  ['Los adultos necesitan de 7 a 9 horas de sueño. Dormir menos de 6 de forma habitual afecta el corazón y el ánimo.', 'AASM', 'reloj'],
  ['La función renal se mide con la creatinina y la TFG. Si tienes diabetes o hipertensión, revísala cada año.', 'KDIGO', 'renal'],
  ['La citología se recomienda desde los 25 años; la prueba de VPH, cada 5 años entre los 30 y 65.', 'MinSalud', null],
  ['La mamografía se recomienda cada 2 años entre los 50 y 69 años.', 'MinSalud', null],
  ['El tamizaje de cáncer de colon se recomienda desde los 50 años (prueba de sangre oculta en heces cada 2 años).', 'MinSalud', null],
  ['Una consulta de control con medicina general cada año ayuda a detectar a tiempo hipertensión, diabetes y colesterol alto.', 'MinSalud', null],
  ['La vacuna contra la influenza se recomienda cada año para mayores de 60, embarazadas y personas con enfermedades crónicas.', 'OPS', null],
  ['Visita al odontólogo cada 6 meses y cambia tu cepillo de dientes cada 3 meses.', 'MinSalud', null],
  ['Un ciclo menstrual normal dura entre 21 y 35 días, y el sangrado entre 2 y 7 días.', 'ACOG', 'ciclo'],
  ['La hemoglobina A1c resume tu glucosa de los últimos 3 meses: menos de 5,7 % es normal.', 'ADA', 'glucosa'],
  ['Durante el embarazo se recomiendan al menos 8 controles prenatales.', 'OMS', 'embarazo'],
  ['El consumo de alcohol no tiene un nivel totalmente seguro; menos es mejor para la salud.', 'OMS', null],
  ['Lavarse las manos con agua y jabón durante 20 segundos es de las medidas más efectivas contra infecciones.', 'OMS', null],
];
function tipsSalud(cont) {
  let i = Math.floor(Math.random() * TIPS_SALUD.length), tm = null;
  const pinta = () => {
    const [t, f, calc] = TIPS_SALUD[i];
    cont.innerHTML = `<div class="tip-s"><div class="tip-h"><span class="tip-ic">✚</span><b>¿Sabías que…?</b><span class="tip-n">${i + 1}/${TIPS_SALUD.length}</span><span class="tip-nav"><button data-d="-1" aria-label="Anterior">‹</button><button data-d="1" aria-label="Siguiente">›</button></span></div>
      <p>${esc(t)}</p><div class="tip-pie"><small>Fuente: ${esc(f)}</small>${calc && SALUD[calc] ? `<button class="tip-ir" data-s="${calc}">${esc(SALUD[calc].t)} ›</button>` : calc === 'reloj' ? '<button class="tip-ir" data-r="1">Calcular a qué hora despertar ›</button>' : ''}</div></div>`;
    cont.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { i = (i + +b.dataset.d + TIPS_SALUD.length) % TIPS_SALUD.length; pinta(); reinicia(); });
    const ir = cont.querySelector('.tip-ir'); if (ir) ir.onclick = () => { metrica('salud_tip'); ir.dataset.r ? abrirReloj('sueno') : abrirCalcSalud(ir.dataset.s); };
  };
  const reinicia = () => { clearInterval(tm); tm = setInterval(() => { if (!document.body.contains(cont)) return clearInterval(tm); i = (i + 1) % TIPS_SALUD.length; pinta(); }, 9000); };
  pinta(); reinicia();
}
function abrirSalud() {
  abrirHoja('Salud', c => {
    c.innerHTML = `<div id="tipS"></div><div class="res perfil-s"><div class="lbl" style="margin-bottom:10px"><span>Tus datos</span><span class="faint" style="font-size:11px">quedan solo en este dispositivo</span></div>
      <div class="fila">${campoP('edad', 'Edad', 70)}${campoSexo()}${campoP('peso', 'Peso (kg)', 90)}${campoP('talla', 'Estatura (cm)', 100)}</div></div>
      <div class="lanz">${Object.entries(SALUD).map(([k, s]) => `<button class="lt" data-s="${k}" style="--c:${SC.ok}"><span class="lt-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${s.ic}</svg></span><b>${s.t}</b><small>${s.d}</small></button>`).join('')}</div>${nota}`;
    c.querySelectorAll('[data-p]').forEach(i => i.addEventListener('input', () => { perfil[i.dataset.p] = i.value; guardarPerfil(); }));
    c.querySelector('.lanz').onclick = e => { const b = e.target.closest('[data-s]'); if (b) abrirCalcSalud(b.dataset.s); };
    tipsSalud(c.querySelector('#tipS'));
  });
}
function abrirCalcSalud(id) {
  metrica('salud:' + id);
  abrirHoja(SALUD[id].t, c => { c.innerHTML = '<div class="herr" id="sx"></div>'; CS[id](c.querySelector('#sx')); });
  try { marcaHojaHx({ t: SALUD[id].t, ic: SALUD[id].ic, c: HERR_INFO.salud.c }); } catch {}
}
const CS = {};
CS.imc = el => {
  el.innerHTML = `<div class="fila">${campoP('peso', 'Peso (kg)')}${campoP('talla', 'Estatura (cm)', 100)}${campoP('edad', 'Edad', 70)}</div><div id="sxR"></div>${nota}`;
  enlazar(el, () => {
    const p = num(perfil.peso), t = num(perfil.talla) / 100, e = num(perfil.edad), o = $('#sxR');
    if (!p || !t) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Escribe tu peso y tu estatura.</div></div>'; return; }
    const imc = p / (t * t);
    if (e < 18) { o.innerHTML = `<div class="res"><div class="big">${nf(imc, 1)}<small>kg/m²</small></div><div class="det">En menores de 18 años el IMC se interpreta con las tablas de percentiles de la OMS según edad y sexo; los rangos de adultos no aplican.</div></div>`; return; }
    const es = escala(imc, [[18.5, 'Bajo peso', SC.bajo], [25, 'Normal', SC.ok], [30, 'Sobrepeso', SC.med], [35, 'Obesidad grado I', SC.alto], [40, 'Obesidad grado II', SC.mal], [Infinity, 'Obesidad grado III', SC.mal]], 15, 42, 1);
    o.innerHTML = resBloque(nf(imc, 1), 'kg/m²', es, `Para ${nf(t * 100, 0)} cm, el rango normal (IMC 18,5 a 24,9) va de <b>${nf(18.5 * t * t, 1)}</b> a <b>${nf(24.9 * t * t, 1)} kg</b>.<br>El IMC no distingue músculo de grasa: en deportistas y en mayores de 65 años puede dar una lectura engañosa.`);
  });
};
CS.presion = el => {
  const pinta = () => {
    el.innerHTML = `<div class="fila"><label>Sistólica (alta)<input class="campo mono" id="psS" inputmode="numeric" placeholder="120" style="width:110px"></label><label>Diastólica (baja)<input class="campo mono" id="psD" inputmode="numeric" placeholder="80" style="width:110px"></label><label>Pulso (opcional)<input class="campo mono" id="psP" inputmode="numeric" placeholder="70" style="width:100px"></label></div>
      <div id="sxR"></div><div class="pie"><button class="btn pri" id="psG" disabled>Guardar lectura</button></div>
      ${registro('presion', x => `<span class="v mono">${x.s}/${x.d}${x.p ? ` <small>${x.p} ppm</small>` : ''}</span>${pill(catPresion(x.s, x.d)[0], catPresion(x.s, x.d)[1])}`, 'Guarda tus lecturas para ver el promedio y cómo evolucionan.')}
      <div id="psProm"></div>
      <div class="leyenda-c">Mide en reposo, sentado y con la espalda apoyada. Toma dos lecturas con un minuto de diferencia.</div>${nota}`;
    const calc = () => {
      const s = num($('#psS').value), d = num($('#psD').value), o = $('#sxR'); $('#psG').disabled = !(s && d);
      if (!s || !d) { o.innerHTML = ''; return; }
      const [cat, col, det] = catPresion(s, d);
      const eS = escala(s, [[90, '', SC.bajo], [120, '', SC.ok], [130, '', SC.med], [140, '', SC.alto], [180, '', SC.mal], [Infinity, '', SC.mal]], 70, 200);
      const eD = escala(d, [[60, '', SC.bajo], [80, '', SC.ok], [90, '', SC.alto], [120, '', SC.mal], [Infinity, '', SC.mal]], 40, 130);
      o.innerHTML = `<div class="res"><div class="big" style="color:${col}">${s}/${d}<small>mmHg</small></div>${pill(cat, col)}
        <div class="esc-t">Sistólica</div>${eS.html}<div class="esc-t">Diastólica</div>${eD.html}
        <div class="det">${det}<br>Presión de pulso: <b>${s - d} mmHg</b> · presión arterial media: <b>${nf((s + 2 * d) / 3, 0)} mmHg</b>.</div></div>`;
    };
    el.querySelectorAll('input').forEach(i => i.addEventListener('input', calc));
    $('#psG').onclick = () => { regGuardar('presion', { s: +num($('#psS').value), d: +num($('#psD').value), p: num($('#psP').value) || 0 }); toast('Lectura guardada'); pinta(); };
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { regBorrar('presion', +b.dataset.del); pinta(); });
    const r = store.get('salud:reg:presion', []);
    if (r.length > 1) { const u = r.slice(-7), mS = u.reduce((a, x) => a + x.s, 0) / u.length, mD = u.reduce((a, x) => a + x.d, 0) / u.length, [c, col] = catPresion(mS, mD);
      $('#psProm').innerHTML = `<div class="res"><div class="det" style="margin:0">Promedio de tus últimas ${u.length} lecturas: <b class="mono">${nf(mS, 0)}/${nf(mD, 0)} mmHg</b> ${pill(c, col)}</div></div>`; }
    calc();
  };
  pinta();
};
function catPresion(s, d) {
  if (s > 180 || d > 120) return ['Crisis hipertensiva', SC.mal, '<b>Repite la medición en 5 minutos.</b> Si sigue igual o tienes dolor de pecho, falta de aire, visión borrosa, debilidad o dificultad para hablar, ve a urgencias de inmediato.'];
  if (s >= 140 || d >= 90) return ['Hipertensión estadio 2', SC.alto, 'Valor alto. Si se repite en varias mediciones, consulta a tu médico pronto.'];
  if (s >= 130 || d >= 80) return ['Hipertensión estadio 1', SC.med, 'Por encima de lo recomendado. Vale la pena controlarla y comentarla en tu próxima consulta.'];
  if (s >= 120) return ['Elevada', SC.med, 'La sistólica está un poco alta; la diastólica está bien.'];
  if (s < 90 || d < 60) return ['Baja', SC.bajo, 'Presión baja. Si te mareas, te desmayas o te sientes débil, coméntalo con tu médico.'];
  return ['Normal', SC.ok, 'Tu presión está en el rango normal.'];
}
let gluModo = 'ayunas', gluUni = store.get('gluUni', 'mg');
const GLU = {
  ayunas: { n: 'En ayunas', segs: [[70, 'Baja (hipoglucemia)', SC.bajo], [100, 'Normal', SC.ok], [126, 'Prediabetes', SC.med], [Infinity, 'Rango de diabetes', SC.mal]], lo: 40, hi: 200 },
  post: { n: '2 h después de comer', segs: [[70, 'Baja (hipoglucemia)', SC.bajo], [140, 'Normal', SC.ok], [200, 'Prediabetes', SC.med], [Infinity, 'Rango de diabetes', SC.mal]], lo: 40, hi: 300 },
  a1c: { n: 'HbA1c', segs: [[5.7, 'Normal', SC.ok], [6.5, 'Prediabetes', SC.med], [Infinity, 'Rango de diabetes', SC.mal]], lo: 4, hi: 10 },
};
CS.glucosa = el => {
  const pinta = () => {
    const a1c = gluModo === 'a1c';
    el.innerHTML = `<div class="seg" id="gluM">${Object.entries(GLU).map(([k, g]) => `<button data-m="${k}" class="${k === gluModo ? 'on' : ''}">${g.n}</button>`).join('')}</div>
      <div class="fila"><label>${a1c ? 'Hemoglobina glicosilada (%)' : 'Glucosa'}<input class="campo mono" id="glV" inputmode="decimal" placeholder="${a1c ? '5,4' : gluUni === 'mg' ? '92' : '5,1'}" style="width:130px"></label>
        ${a1c ? '' : `<div class="seg" id="gluU"><button data-u="mg" class="${gluUni === 'mg' ? 'on' : ''}">mg/dL</button><button data-u="mmol" class="${gluUni === 'mmol' ? 'on' : ''}">mmol/L</button></div>`}</div>
      <div id="sxR"></div><div class="pie"><button class="btn pri" id="glG" disabled>Guardar lectura</button></div>
      ${registro('glucosa', x => `<span class="v mono">${x.m === 'a1c' ? nf(x.v, 1) + ' %' : nf(x.v, 0) + ' mg/dL'} <small>${GLU[x.m].n.toLowerCase()}</small></span>${pill(escala(x.v, GLU[x.m].segs, GLU[x.m].lo, GLU[x.m].hi).seg[1], escala(x.v, GLU[x.m].segs, GLU[x.m].lo, GLU[x.m].hi).seg[2])}`, 'Guarda tus mediciones para ver cómo evolucionan.')}${nota}`;
    let mg = NaN;
    const calc = () => {
      const v = num($('#glV').value), o = $('#sxR'), g = GLU[gluModo]; $('#glG').disabled = !v;
      if (!v) { o.innerHTML = ''; return; }
      mg = a1c ? v : gluUni === 'mmol' ? v * 18.016 : v;
      const e = escala(mg, g.segs, g.lo, g.hi, a1c ? 1 : 0);
      let det = '';
      if (a1c) det = `Equivale a una glucosa promedio de <b>${nf(28.7 * v - 46.7, 0)} mg/dL</b> (${nf((28.7 * v - 46.7) / 18.016, 1)} mmol/L) en los últimos 2 a 3 meses.`;
      else det = gluUni === 'mmol' ? `${nf(v, 1)} mmol/L = <b>${nf(mg, 0)} mg/dL</b>.` : `${nf(v, 0)} mg/dL = <b>${nf(v / 18.016, 1)} mmol/L</b>.`;
      if (e.seg[1].startsWith('Baja')) det += '<br><b>Si tienes síntomas</b> (temblor, sudor, confusión), come o bebe 15 g de azúcar de acción rápida y vuelve a medir en 15 minutos. Si no mejora, busca atención.';
      if (e.seg[1].startsWith('Rango de diabetes')) det += '<br>Un solo resultado no confirma diabetes: el diagnóstico requiere repetir la prueba otro día. Consulta a tu médico.';
      if (e.seg[1] === 'Prediabetes') det += '<br>La prediabetes suele revertirse con cambios de hábitos. Coméntalo en tu próxima consulta.';
      o.innerHTML = resBloque(a1c ? nf(v, 1) : nf(gluUni === 'mmol' ? v : mg, gluUni === 'mmol' ? 1 : 0), a1c ? '%' : gluUni === 'mmol' ? 'mmol/L' : 'mg/dL', e, det);
    };
    $('#gluM').onclick = e => { const b = e.target.closest('button'); if (b) { gluModo = b.dataset.m; pinta(); } };
    if ($('#gluU')) $('#gluU').onclick = e => { const b = e.target.closest('button'); if (b) { gluUni = b.dataset.u; store.set('gluUni', gluUni); pinta(); } };
    $('#glV').oninput = calc;
    $('#glG').onclick = () => { regGuardar('glucosa', { m: gluModo, v: mg }); toast('Lectura guardada'); pinta(); };
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { regBorrar('glucosa', +b.dataset.del); pinta(); });
    calc();
  };
  pinta();
};
let lipUni = store.get('lipUni', 'mg');
CS.lipidos = el => {
  const pinta = () => {
    el.innerHTML = `<div class="seg" id="lpU"><button data-u="mg" class="${lipUni === 'mg' ? 'on' : ''}">mg/dL</button><button data-u="mmol" class="${lipUni === 'mmol' ? 'on' : ''}">mmol/L</button></div>
      <div class="fila"><label>Colesterol total<input class="campo mono" id="lpCT" inputmode="decimal" style="width:110px"></label><label>HDL (bueno)<input class="campo mono" id="lpHDL" inputmode="decimal" style="width:100px"></label>
        <label>LDL (malo)<input class="campo mono" id="lpLDL" inputmode="decimal" placeholder="opcional" style="width:100px"></label><label>Triglicéridos<input class="campo mono" id="lpTG" inputmode="decimal" style="width:100px"></label>${campoSexo()}</div>
      <div id="sxR"></div>${nota}`;
    const calc = () => {
      const k = lipUni === 'mmol' ? 38.67 : 1, kt = lipUni === 'mmol' ? 88.57 : 1;
      const ct = num($('#lpCT').value) * k, hdl = num($('#lpHDL').value) * k, tg = num($('#lpTG').value) * kt; let ldl = num($('#lpLDL').value) * k, calcL = false;
      if (!ldl && ct && hdl && tg && tg < 400) { ldl = ct - hdl - tg / 5; calcL = true; }
      const fm = (v, t) => lipUni === 'mmol' ? nf(v / (t ? 88.57 : 38.67), 2) : nf(v, 0), u = lipUni === 'mmol' ? 'mmol/L' : 'mg/dL';
      const bloques = [];
      if (ct) bloques.push(['Colesterol total', fm(ct), escala(ct, [[200, 'Deseable', SC.ok], [240, 'Límite alto', SC.med], [Infinity, 'Alto', SC.mal]], 120, 320)]);
      if (ldl) bloques.push([`LDL${calcL ? ' (calculado)' : ''}`, fm(ldl), escala(ldl, [[100, 'Óptimo', SC.ok], [130, 'Casi óptimo', SC.ok], [160, 'Límite alto', SC.med], [190, 'Alto', SC.alto], [Infinity, 'Muy alto', SC.mal]], 50, 230)]);
      if (hdl) { const lim = perfil.sexo === 'f' ? 50 : 40; bloques.push(['HDL', fm(hdl), escala(hdl, [[lim, 'Bajo', SC.mal], [60, 'Normal', SC.ok], [Infinity, 'Protector', SC.ok]], 20, 100)]); }
      if (tg) bloques.push(['Triglicéridos', fm(tg, 1), escala(tg, [[150, 'Normal', SC.ok], [200, 'Límite alto', SC.med], [500, 'Alto', SC.alto], [Infinity, 'Muy alto', SC.mal]], 50, 600)]);
      if (ct && hdl) { bloques.push(['No-HDL', fm(ct - hdl), escala(ct - hdl, [[130, 'Óptimo', SC.ok], [160, 'Casi óptimo', SC.ok], [190, 'Límite alto', SC.med], [220, 'Alto', SC.alto], [Infinity, 'Muy alto', SC.mal]], 70, 260)]);
        bloques.push(['Índice CT/HDL', nf(ct / hdl, 1), escala(ct / hdl, [[3.5, 'Ideal', SC.ok], [5, 'Aceptable', SC.med], [Infinity, 'Riesgo alto', SC.mal]], 2, 8, 1)]); }
      $('#sxR').innerHTML = bloques.length ? `<div class="lip">${bloques.map(([n, v, e]) => `<div class="res"><div class="lbl"><span>${n}</span>${pill(e.seg[1], e.seg[2])}</div><div class="big" style="color:${e.seg[2]}">${v}<small>${n.startsWith('Índice') ? '' : u}</small></div>${e.html}</div>`).join('')}</div>
        ${calcL ? '<div class="leyenda-c">LDL estimado con la fórmula de Friedewald (válida si los triglicéridos están por debajo de 400 mg/dL).</div>' : ''}${tg >= 500 ? '<div class="nota-p">Triglicéridos de 500 mg/dL o más aumentan el riesgo de pancreatitis: consulta a tu médico pronto.</div>' : ''}`
        : '<div class="res"><div class="det" style="margin:0">Escribe los valores de tu examen.</div></div>';
    };
    $('#lpU').onclick = e => { const b = e.target.closest('button'); if (b) { lipUni = b.dataset.u; store.set('lipUni', lipUni); pinta(); } };
    enlazar(el, calc);
  };
  pinta();
};
CS.renal = el => {
  el.innerHTML = `<div class="fila"><label>Creatinina en sangre<input class="campo mono" id="rnC" inputmode="decimal" placeholder="0,9" style="width:110px"></label>
    <label>Unidad<select class="campo" id="rnU"><option value="mg">mg/dL</option><option value="umol">µmol/L</option></select></label>${campoP('edad', 'Edad', 70)}${campoSexo()}</div><div id="sxR"></div>
    <div class="leyenda-c">Fórmula CKD-EPI 2021, sin ajuste por raza. No aplica en menores de 18 años, embarazo ni cambios bruscos de la función renal.</div>${nota}`;
  enlazar(el, () => {
    let cr = num($('#rnC').value); const e = num(perfil.edad), f = perfil.sexo === 'f', o = $('#sxR');
    if ($('#rnU').value === 'umol') cr = cr / 88.4;
    if (!cr || !e || !perfil.sexo) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Escribe tu creatinina, tu edad y tu sexo.</div></div>'; return; }
    const k = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302;
    const tfg = 142 * Math.pow(Math.min(cr / k, 1), a) * Math.pow(Math.max(cr / k, 1), -1.2) * Math.pow(0.9938, e) * (f ? 1.012 : 1);
    const es = escala(tfg, [[15, 'G5 · falla renal', SC.mal], [30, 'G4 · disminución severa', SC.mal], [45, 'G3b · disminución moderada a severa', SC.alto], [60, 'G3a · disminución leve a moderada', SC.med], [90, 'G2 · levemente disminuida', SC.ok], [Infinity, 'G1 · normal o alta', SC.ok]], 0, 130);
    const det = tfg >= 60 ? 'Por sí sola, una TFG por encima de 60 no indica enfermedad renal si no hay otros marcadores, como proteína en la orina.' : 'Una TFG por debajo de 60 durante más de 3 meses define enfermedad renal crónica. Coméntalo con tu médico.';
    o.innerHTML = resBloque(nf(tfg, 0), 'mL/min/1,73 m²', es, det);
  });
};
CS.corazon = el => {
  el.innerHTML = `<div class="fila">${campoP('edad', 'Edad', 70)}<label>FC en reposo (opcional)<input class="campo mono" id="hcR" inputmode="numeric" placeholder="65" style="width:110px"></label></div><div id="sxR"></div>
    <div class="leyenda-c">FC máxima estimada con la fórmula de Tanaka (208 − 0,7 × edad); si das tu FC en reposo, las zonas se calculan con el método de Karvonen. Mide el reposo al despertar, antes de levantarte.</div>${nota}`;
  enlazar(el, () => {
    const e = num(perfil.edad), r = num($('#hcR').value), o = $('#sxR');
    if (!e) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Escribe tu edad.</div></div>'; return; }
    const mx = 208 - 0.7 * e, Z = [[50, 60, 'Zona 1 · recuperación', SC.bajo], [60, 70, 'Zona 2 · base aeróbica', SC.ok], [70, 80, 'Zona 3 · aeróbica', SC.med], [80, 90, 'Zona 4 · umbral', SC.alto], [90, 100, 'Zona 5 · máximo esfuerzo', SC.mal]];
    const fc = p => r ? r + (mx - r) * p / 100 : mx * p / 100;
    let rep = '';
    if (r) { const es = escala(r, [[60, 'Baja (normal en deportistas)', SC.bajo], [101, 'Normal', SC.ok], [Infinity, 'Alta', SC.alto]], 35, 130); rep = `<div class="res"><div class="lbl"><span>FC en reposo</span>${pill(es.seg[1], es.seg[2])}</div><div class="big">${nf(r, 0)}<small>ppm</small></div>${es.html}${r > 100 ? '<div class="det">Una FC en reposo por encima de 100 ppm de forma repetida merece consulta.</div>' : ''}</div>`; }
    o.innerHTML = `<div class="res"><div class="big">${nf(mx, 0)}<small>ppm · FC máxima estimada</small></div>
      <div class="zonas">${Z.map(([a, b, n, c]) => `<div class="zn" style="--c:${c}"><span>${n}</span><b class="mono">${nf(fc(a), 0)}–${nf(fc(b), 0)}</b><i style="width:${b}%"></i></div>`).join('')}</div></div>${rep}`;
  });
};
CS.energia = el => {
  const act = store.get('salud:act', '1.375');
  el.innerHTML = `<div class="fila">${campoP('edad', 'Edad', 70)}${campoSexo()}${campoP('peso', 'Peso (kg)')}${campoP('talla', 'Estatura (cm)', 100)}</div>
    <div class="fila"><label style="flex:1">Actividad física<select class="campo" id="enA">${[['1.2', 'Sedentaria (poco o nada de ejercicio)'], ['1.375', 'Ligera (1 a 3 días por semana)'], ['1.55', 'Moderada (3 a 5 días por semana)'], ['1.725', 'Alta (6 a 7 días por semana)'], ['1.9', 'Muy alta (trabajo físico o doble entreno)']].map(([v, n]) => `<option value="${v}"${v === act ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <div id="sxR"></div><div class="leyenda-c">Fórmula de Mifflin-St Jeor. Es una estimación; el gasto real varía según la composición corporal.</div>${nota}`;
  enlazar(el, () => {
    const e = num(perfil.edad), p = num(perfil.peso), t = num(perfil.talla), a = +$('#enA').value, o = $('#sxR'); store.set('salud:act', $('#enA').value);
    if (!e || !p || !t || !perfil.sexo) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Completa edad, sexo, peso y estatura.</div></div>'; return; }
    const tmb = 10 * p + 6.25 * t - 5 * e + (perfil.sexo === 'm' ? 5 : -161);
    o.innerHTML = `<div class="res"><div class="big">${nf(tmb * a, 0)}<small>kcal al día</small></div><div class="det">Es lo que gastas en un día con tu nivel de actividad. Tu metabolismo basal, lo que gasta tu cuerpo en reposo total, es de <b>${nf(tmb, 0)} kcal</b>.</div></div>`;
  });
};
CS.agua = el => {
  const ag = store.get('salud:agua', { ej: '30', cal: false });
  el.innerHTML = `<div class="fila">${campoP('peso', 'Peso (kg)')}<label>Ejercicio al día (min)<input class="campo mono" id="agE" inputmode="numeric" value="${esc(ag.ej)}" style="width:100px"></label>
    <label class="chk" style="padding-bottom:10px"><input type="checkbox" id="agC" ${ag.cal ? 'checked' : ''}> Clima cálido</label></div><div id="sxR"></div>
    <div class="leyenda-c">Referencia general de 35 mL por kilo, más lo que pierdes con el ejercicio y el calor. Si tienes enfermedad renal o cardíaca, sigue la indicación de tu médico.</div>${nota}`;
  enlazar(el, () => {
    const p = num(perfil.peso), ej = Math.max(0, parseMonto($('#agE').value)), cal = $('#agC').checked, o = $('#sxR'); store.set('salud:agua', { ej: $('#agE').value, cal });
    if (!p) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Escribe tu peso.</div></div>'; return; }
    const ml = p * 35 + ej / 60 * 500 + (cal ? 500 : 0);
    o.innerHTML = `<div class="res"><div class="big">${nf(ml / 1000, 1)}<small>litros al día</small></div><div class="vasos">${'<i></i>'.repeat(Math.min(16, Math.round(ml / 250)))}</div>
      <div class="det">Unos <b>${Math.round(ml / 250)} vasos</b> de 250 mL. Cerca del 20 % suele venir de la comida (frutas, sopas, verduras). La sed y una orina de color claro son buenas guías.</div></div>`;
  });
};

/* ---------- Ciclo menstrual: registro y predicción (todo queda en este dispositivo) ---------- */
const ymdL = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function cicloDatos() {
  const c = Object.assign({ per: [], dc: 28, dr: 5 }, store.get('salud:ciclo', {}));
  c.per = (c.per || []).filter(p => p && p.i).sort((a, b) => a.i.localeCompare(b.i));
  return c;
}
function cicloCalc(c) {
  const ini = c.per.map(p => deYmd(p.i));
  // duración de los ciclos: diferencia entre inicios consecutivos (solo valores plausibles, últimos 6)
  const largos = ini.slice(1).map((d, k) => diaN(d) - diaN(ini[k])).filter(n => n >= 15 && n <= 60).slice(-6);
  const durs = c.per.filter(p => p.f).map(p => diaN(deYmd(p.f)) - diaN(deYmd(p.i)) + 1).filter(n => n >= 1 && n <= 15).slice(-6);
  const prom = a => a.reduce((s, x) => s + x, 0) / a.length;
  const dc = largos.length ? Math.round(prom(largos)) : +c.dc || 28, dr = durs.length ? Math.round(prom(durs)) : +c.dr || 5;
  const var_ = largos.length > 1 ? Math.max(...largos) - Math.min(...largos) : 0;
  const ult = ini[ini.length - 1] || null, hoyD = hoy0();
  let prox = ult ? addD(ult, dc) : null;
  const atraso = prox ? diaN(hoyD) - diaN(prox) : 0;
  if (prox && atraso > 0 && atraso < 60) prox = hoyD;   // ya debió llegar: se muestra el retraso
  const ovu = prox ? addD(ult, dc - 14) : null;
  return { dc, dr, var_, largos, ult, prox, atraso, ovu, fertIni: ovu ? addD(ovu, -5) : null, fertFin: ovu ? addD(ovu, 1) : null, diaCiclo: ult ? diaN(hoyD) - diaN(ult) + 1 : 0 };
}
function cicloTipoDia(d, c, k) {
  const n = diaN(d);
  for (const p of c.per) { const a = diaN(deYmd(p.i)), b = p.f ? diaN(deYmd(p.f)) : a + k.dr - 1; if (n >= a && n <= b) return 'cx-reg'; }
  if (!k.ult) return '';
  // predicciones para este ciclo y los dos siguientes
  for (let j = 0; j < 3; j++) {
    const ini = diaN(k.ult) + k.dc * (j + 1), ov = ini - 14;
    if (n >= ini && n < ini + k.dr && n > diaN(hoy0()) - 1) return 'cx-pred';
    if (n === ov) return 'cx-ovu';
    if (n >= ov - 5 && n <= ov + 1) return 'cx-fert';
  }
  return '';
}
CS.ciclo = el => {
  let mesVer = new Date(); mesVer.setDate(1);
  const guardar = c => store.set('salud:ciclo', c);
  const pinta = () => {
    const c = cicloDatos(), k = cicloCalc(c), hoyD = hoy0(), hoyS = ymdL(hoyD);
    const abierto = c.per.length && !c.per[c.per.length - 1].f && diaN(hoyD) - diaN(deYmd(c.per[c.per.length - 1].i)) < 15 ? c.per[c.per.length - 1] : null;
    let res;
    if (!k.ult) res = `<div class="res"><div class="det" style="margin:0">Registra el primer día de tu último periodo para empezar. Con dos o más registros, las fechas se ajustan a tu ciclo real.</div></div>`;
    else {
      const fase = abierto ? ['Menstruación', '#ff6b8b'] : k.diaCiclo <= k.dr ? ['Menstruación', '#ff6b8b'] : diaN(hoyD) >= diaN(k.fertIni) && diaN(hoyD) <= diaN(k.fertFin) ? (diaN(hoyD) === diaN(k.ovu) ? ['Ovulación estimada', '#b07cff'] : ['Días fértiles', '#4cc3ff']) : diaN(hoyD) < diaN(k.fertIni) ? ['Fase folicular', '#34e0b4'] : ['Fase lútea', '#ffc857'];
      const faltan = diaN(k.prox) - diaN(hoyD);
      res = `<div class="res ciclo-res"><div class="cr-top"><div><div class="big" style="color:#ff6b8b">${k.atraso > 0 ? `+${k.atraso}<small>días de retraso</small>` : faltan === 0 ? 'Hoy<small>debería llegar tu periodo</small>' : `${faltan}<small>${faltan === 1 ? 'día' : 'días'} para tu periodo</small>`}</div>
        ${pill(fase[0], fase[1])}</div><div class="cr-dia"><b>Día ${k.diaCiclo}</b><small>de tu ciclo</small></div></div>
        <div class="lf"><span>Próximo periodo (estimado)</span><span class="d">${cap(fCortaA(k.atraso > 0 ? addD(k.ult, k.dc) : k.prox))}</span></div>
        <div class="lf"><span>Días fértiles</span><span class="d">${cap(fCorta(k.fertIni))} – ${cap(fCorta(k.fertFin))}</span></div>
        <div class="lf"><span>Ovulación estimada</span><span class="d">${cap(fCortaA(k.ovu))}</span></div>
        <div class="lf"><span>Tu ciclo promedio</span><span class="d">${k.dc} días · periodo de ${plural(k.dr, 'día')}</span></div>
        ${k.atraso > 7 ? '<div class="det">Un retraso de más de una semana puede deberse a estrés, cambios de peso, ejercicio intenso o un embarazo. Si tienes dudas, una prueba de embarazo o tu médico te lo confirman.</div>' : ''}
        ${k.dc < 21 || k.dc > 35 || k.var_ > 9 ? `<div class="det">${k.var_ > 9 ? `Tus ciclos varían ${k.var_} días entre sí, así que las fechas son menos precisas.` : `Un ciclo promedio de ${k.dc} días está fuera del rango habitual (21 a 35 días).`} Vale la pena comentarlo con tu médico o ginecólogo.</div>` : ''}</div>`;
    }
    // calendario del mes
    const y = mesVer.getFullYear(), m = mesVer.getMonth(), d1 = new Date(y, m, 1), ndias = new Date(y, m + 1, 0).getDate(), off = (d1.getDay() + 6) % 7;
    let cal = '';
    for (let i = 0; i < off; i++) cal += '<i></i>';
    for (let d = 1; d <= ndias; d++) { const f = new Date(y, m, d), t = cicloTipoDia(f, c, k); cal += `<span class="cd ${t}${ymdL(f) === hoyS ? ' hoy' : ''}">${d}</span>`; }
    const hist = c.per.slice().reverse().slice(0, 12).map((p, i, arr) => {
      const sig = arr[i - 1], largo = sig ? diaN(deYmd(sig.i)) - diaN(deYmd(p.i)) : null, dur = p.f ? diaN(deYmd(p.f)) - diaN(deYmd(p.i)) + 1 : null;
      return `<div class="rg"><span class="f">${cap(fCortaA(deYmd(p.i)))}</span><span class="v">${dur ? plural(dur, 'día') : (p === abierto ? 'en curso' : '—')}${largo ? ` <small>· ciclo de ${largo} d</small>` : ''}</span><button data-del="${c.per.indexOf(p)}" aria-label="Borrar">×</button></div>`;
    }).join('');
    el.innerHTML = `<div class="ciclo-acc">${abierto ? `<button class="btn pri" id="ccFin">Mi periodo terminó hoy</button>` : `<button class="btn pri" id="ccHoy">Me llegó hoy</button>`}
        <label class="cc-otra">o registrar otra fecha<input type="date" class="campo" id="ccFecha" max="${hoyS}"></label></div>
      ${res}
      <div class="res"><div class="cal-h"><button class="sec" id="ccAnt" aria-label="Mes anterior">‹</button><b>${cap(new Date(y, m, 1).toLocaleDateString('es-CO', { month: 'long' }))} ${y}</b><button class="sec" id="ccSig" aria-label="Mes siguiente">›</button></div>
        <div class="cal-sem">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<b>${x}</b>`).join('')}</div><div class="cal-d">${cal}</div>
        <div class="cal-ley"><span><i class="cx-reg"></i>Periodo</span><span><i class="cx-pred"></i>Periodo estimado</span><span><i class="cx-fert"></i>Fértil</span><span><i class="cx-ovu"></i>Ovulación</span></div></div>
      ${!k.largos.length ? `<div class="res"><div class="fila"><label>Tu ciclo suele durar (días)<input class="campo mono" id="ccDc" inputmode="numeric" value="${c.dc}" style="width:90px"></label><label>Tu periodo dura (días)<input class="campo mono" id="ccDr" inputmode="numeric" value="${c.dr}" style="width:90px"></label></div><div class="leyenda-c">Se usa mientras no haya dos registros; después se calcula con tus fechas reales.</div></div>` : ''}
      <div class="sec-t">Mis registros</div>${hist ? `<div class="reg">${hist}</div>` : '<div class="leyenda-c">Aún no hay registros.</div>'}
      <div class="leyenda-c">Las fechas son estimaciones según tus ciclos anteriores (ovulación unos 14 días antes del siguiente periodo). <b>No sirven como método anticonceptivo</b>, y son menos confiables con ciclos irregulares, lactancia o anticonceptivos hormonales. Tus datos quedan solo en este dispositivo.</div>${nota}`;
    const c2 = cicloDatos();
    const agrega = iso => { if (!iso) return; if (c2.per.some(p => p.i === iso)) { toast('Esa fecha ya está registrada'); return; }
      const cerca = c2.per.find(p => Math.abs(diaN(deYmd(p.i)) - diaN(deYmd(iso))) < 10); if (cerca) { toast('Ya hay un periodo registrado en esos días'); return; }
      c2.per.push({ i: iso }); guardar(c2); toast('Periodo registrado'); pinta(); };
    if ($('#ccHoy')) $('#ccHoy').onclick = () => agrega(hoyS);
    if ($('#ccFin')) $('#ccFin').onclick = () => { const p = c2.per.find(x => x.i === abierto.i); p.f = hoyS; guardar(c2); toast('Listo, se guardó la duración'); pinta(); };
    $('#ccFecha').onchange = e => agrega(e.target.value);
    $('#ccAnt').onclick = () => { mesVer.setMonth(mesVer.getMonth() - 1); pinta(); };
    $('#ccSig').onclick = () => { mesVer.setMonth(mesVer.getMonth() + 1); pinta(); };
    ['ccDc', 'ccDr'].forEach(id => { const i = $('#' + id); if (i) i.onchange = () => { const v = Math.round(num(i.value)); if (v) { c2[id === 'ccDc' ? 'dc' : 'dr'] = Math.min(60, Math.max(id === 'ccDc' ? 15 : 1, v)); guardar(c2); pinta(); } }; });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { c2.per.splice(+b.dataset.del, 1); guardar(c2); pinta(); });
  };
  pinta();
};
CS.embarazo = el => {
  const fum = store.get('salud:fum', '');
  el.innerHTML = `<div class="fila"><label>Primer día de la última menstruación<input type="date" class="campo" id="emF" value="${esc(fum)}"></label></div><div id="sxR"></div>
    <div class="leyenda-c">Regla de Naegele (280 días desde la última menstruación) para ciclos de unos 28 días. La ecografía del primer trimestre da la fecha más precisa.</div>${nota}`;
  enlazar(el, () => {
    const v = $('#emF').value, o = $('#sxR'); store.set('salud:fum', v);
    if (!v) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Elige la fecha.</div></div>'; return; }
    const f = deYmd(v), fpp = addD(f, 280), d = diaN(hoy0()) - diaN(f);
    if (d < 0 || d > 300) { o.innerHTML = '<div class="res"><div class="det" style="margin:0">Revisa la fecha: debe estar dentro de los últimos 10 meses.</div></div>'; return; }
    const sem = Math.floor(d / 7), dd = d % 7, tri = sem < 14 ? 'primer' : sem < 28 ? 'segundo' : 'tercer', falta = 280 - d;
    const hitos = [[13 * 7 + 6, 'Termina el primer trimestre'], [18 * 7, 'Ecografía de detalle anatómico (semanas 18 a 22)'], [24 * 7, 'Prueba de glucosa (semanas 24 a 28)'], [37 * 7, 'Embarazo a término (semana 37)'], [280, 'Fecha probable de parto']];
    o.innerHTML = `<div class="res"><div class="big">${cap(fCortaA(fpp))}<small>fecha probable de parto</small></div>
      <div class="det">Vas en la <b>semana ${sem}${dd ? ` y ${plural(dd, 'día')}` : ''}</b>, ${tri} trimestre. ${falta > 0 ? `Faltan <b>${plural(falta, 'día')}</b> (unas ${Math.round(falta / 7)} semanas).` : 'Ya pasó la fecha probable.'}</div>
      <div class="prog" style="margin-top:12px"><i style="width:${Math.min(100, d / 280 * 100)}%"></i></div></div>
      <div class="res">${hitos.map(([k, n]) => `<div class="lf${k < d ? ' pas' : ''}"><span>${n}</span><span class="d">${fCortaA(addD(f, k))}</span></div>`).join('')}</div>`;
  });
};


/* =========================================================
   RELOJ: alarmas, temporizador y cronómetro (v20)
   Funciona con la app abierta. Las alarmas y el temporizador sobreviven a recargar la página.
   ========================================================= */
const RJ = { al: store.get('rj:alarmas', []), tm: store.get('rj:timer', null), cr: store.get('rj:crono', { ini: 0, acum: 0, vueltas: [] }), sonando: null, ultimoMin: '' };
const rjGuardar = () => { store.set('rj:alarmas', RJ.al); store.set('rj:timer', RJ.tm); store.set('rj:crono', RJ.cr); };
let rjAc = null, rjSon = null;
function rjTono(on) {
  try {
    if (!on) { if (rjSon) clearInterval(rjSon); rjSon = null; return; }
    rjAc = rjAc || new (window.AudioContext || window.webkitAudioContext)(); rjAc.resume();
    let k = 0;
    const toque = () => { const t0 = rjAc.currentTime, vol = Math.min(0.5, 0.12 + k * 0.03); k++;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { const o = rjAc.createOscillator(), g = rjAc.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + i * 0.16); g.gain.exponentialRampToValueAtTime(vol, t0 + i * 0.16 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.16 + 0.6);
        o.connect(g).connect(rjAc.destination); o.start(t0 + i * 0.16); o.stop(t0 + i * 0.16 + 0.65); });
      try { navigator.vibrate && navigator.vibrate([220, 120, 220]); } catch {} };
    toque(); rjSon = setInterval(toque, 1600);
  } catch {}
}
const rjFmt = (ms, cs) => { ms = Math.max(0, ms); const h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60, c = Math.floor(ms / 10) % 100;
  return (h ? h + ':' + pad(m) : pad(m)) + ':' + pad(s) + (cs ? '<small>.' + pad(c) + '</small>' : ''); };
const DIAS_RJ = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
// Pantalla de alarma / fin de temporizador
function rjSonar(tit, sub, pos) {
  if (RJ.sonando) return;
  rjTono(true);
  const d = new Date(), cl = (typeof cacheClima !== 'undefined' && cacheClima) ? cacheClima : null;
  const ov = document.createElement('div'); ov.className = 'rj-ov';
  ov.innerHTML = `<div class="rj-anillos"><i></i><i></i><i></i></div><div class="rj-ov-c"><div class="rj-ov-h">${pad(d.getHours() % 12 || 12)}:${pad(d.getMinutes())}<small>${d.getHours() < 12 ? 'am' : 'pm'}</small></div>
    <b>${esc(tit)}</b><span>${esc(sub || '')}</span>
    <div class="rj-ov-acc">${pos ? '<button class="sec" id="rjPos">Posponer 5 min</button>' : ''}<button class="btn pri" id="rjOk">Detener</button></div></div>`;
  document.body.appendChild(ov); RJ.sonando = ov;
  try { if ('Notification' in window && Notification.permission === 'granted' && document.hidden) new Notification(tit, { body: sub || '', icon: 'icon-192.png', tag: 'hoy-reloj' }); } catch {}
  const fin = () => { rjTono(false); ov.remove(); RJ.sonando = null; };
  ov.querySelector('#rjOk').onclick = fin;
  if (pos) ov.querySelector('#rjPos').onclick = () => { const t = new Date(Date.now() + 5 * 6e4); RJ.al.push({ id: Date.now(), h: t.getHours(), m: t.getMinutes(), et: (pos.et || 'Alarma') + ' (pospuesta)', dias: [], on: true, una: true }); rjGuardar(); fin(); toast('Suena otra vez en 5 minutos'); };
}
// Revisión cada segundo (alarmas y temporizador)
setInterval(() => {
  const d = new Date(), k = `${d.toDateString()} ${d.getHours()}:${d.getMinutes()}`;
  if (RJ.tm && RJ.tm.fin && !RJ.tm.pausa && Date.now() >= RJ.tm.fin) { RJ.tm = null; rjGuardar(); rjSonar('Se acabó el tiempo', 'Temporizador'); }
  if (k !== RJ.ultimoMin) {
    RJ.ultimoMin = k;
    for (const a of RJ.al) if (a.on && a.h === d.getHours() && a.m === d.getMinutes() && (!a.dias.length || a.dias.includes(d.getDay()))) {
      if (a.una) a.on = false; rjGuardar(); rjSonar(a.et || 'Alarma', saludoAlarma(), a); break;
    }
  }
}, 1000);
function saludoAlarma() {
  const h = new Date().getHours(), s = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  try { const t = document.querySelector('#tClima')?.textContent?.trim(); return t ? `${s} · ${t}` : s; } catch { return s; }
}
function rjProxima() {
  const now = new Date(); let mejor = null;
  for (const a of RJ.al) if (a.on) for (let i = 0; i < 8; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, a.h, a.m);
    if (d <= now || (a.dias.length && !a.dias.includes(d.getDay()))) continue;
    if (!mejor || d < mejor.d) mejor = { d, a }; break;
  }
  return mejor;
}
// Atajos del reloj en "Tu día" y aviso de la próxima alarma
(function () {
  const c = document.getElementById('hReloj'); if (!c) return;
  c.querySelectorAll('[data-r]').forEach(b => b.onclick = () => abrirReloj(b.dataset.r));
  const prox = () => { const el = document.getElementById('hRjProx'); if (!el) return; const p = rjProxima(), t = RJ.tm;
    el.innerHTML = t ? `Temporizador en marcha` : p ? `Próxima alarma <b>${pad(p.a.h % 12 || 12)}:${pad(p.a.m)} ${p.a.h < 12 ? 'am' : 'pm'}</b> · en ${rjFaltan(p.d)}` : ''; };
  prox(); setInterval(prox, 30e3);
})();
function rjFaltan(d) { const m = Math.round((d - Date.now()) / 6e4), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; }
function abrirReloj(tab) {
  metrica('reloj');
  let vista = tab || 'alarma', tick = null;
  abrirHoja('Reloj', c => {
    const pinta = () => {
      c.innerHTML = `<div class="seg rj-seg">${[['alarma', 'Alarmas'], ['timer', 'Temporizador'], ['crono', 'Cronómetro'], ['sueno', 'Dormir']].map(([k, n]) => `<button data-v="${k}" class="${vista === k ? 'on' : ''}">${n}</button>`).join('')}</div><div id="rjC"></div>
        <p class="leyenda-c">Suena mientras la app esté abierta (aunque sea en segundo plano, si el teléfono no la cierra). Para que suene con el celular bloqueado hará falta la versión de Play Store.</p>`;
      c.querySelectorAll('.rj-seg [data-v]').forEach(b => b.onclick = () => { vista = b.dataset.v; pinta(); });
      clearInterval(tick); const C = c.querySelector('#rjC');
      ({ alarma: rjAlarmas, timer: rjTimer, crono: rjCrono, sueno: rjSueno })[vista](C, t => { tick = t; });
    };
    pinta();
  }, () => clearInterval(tick));
}
function rjAlarmas(C) {
  const p = rjProxima();
  C.innerHTML = `<div class="rj-hero"><div class="rj-orb"><span>${p ? `${pad(p.a.h % 12 || 12)}:${pad(p.a.m)}<small>${p.a.h < 12 ? 'am' : 'pm'}</small>` : '--:--'}</span></div>
      <div><b>${p ? `Próxima en ${rjFaltan(p.d)}` : 'Sin alarmas activas'}</b><small>${p ? esc(p.a.et || 'Alarma') : 'Crea una abajo'}</small></div></div>
    <div class="res rj-nueva"><div class="fila"><label>Hora<input type="time" class="campo" id="rjH" value="06:00"></label><label style="flex:1">Nombre<input class="campo" id="rjE" placeholder="Despertar" maxlength="30" style="width:100%"></label></div>
      <div class="rj-dias">${DIAS_RJ.map((d, i) => `<button data-d="${i}">${d}</button>`).join('')}</div><small class="faint">Sin días marcados suena una sola vez.</small>
      <div class="pie"><button class="btn pri" id="rjAdd">Crear alarma</button>${'Notification' in window && Notification.permission === 'default' ? '<button class="sec" id="rjNot">Activar avisos</button>' : ''}</div></div>
    <div class="rj-lista">${RJ.al.slice().sort((a, b) => a.h * 60 + a.m - b.h * 60 - b.m).map(a => `<div class="rj-al${a.on ? ' on' : ''}" data-id="${a.id}"><div><b>${pad(a.h % 12 || 12)}:${pad(a.m)}<small>${a.h < 12 ? 'am' : 'pm'}</small></b><span>${esc(a.et || 'Alarma')} · ${a.dias.length === 7 ? 'todos los días' : a.dias.length ? a.dias.map(d => DIAS_RJ[d]).join(' ') : 'una vez'}</span></div>
      <button class="rj-sw" aria-label="Activar o desactivar"><i></i></button><button class="rj-x" aria-label="Borrar">×</button></div>`).join('')}</div>`;
  const sel = new Set();
  C.querySelectorAll('.rj-dias [data-d]').forEach(b => b.onclick = () => { const d = +b.dataset.d; sel.has(d) ? sel.delete(d) : sel.add(d); b.classList.toggle('on'); });
  C.querySelector('#rjAdd').onclick = () => { const [hh, mm] = (C.querySelector('#rjH').value || '06:00').split(':').map(Number);
    RJ.al.push({ id: Date.now(), h: hh, m: mm, et: C.querySelector('#rjE').value.trim(), dias: [...sel].sort(), on: true, una: !sel.size }); rjGuardar(); metrica('reloj_alarma');
    try { rjAc = rjAc || new (window.AudioContext || window.webkitAudioContext)(); rjAc.resume(); } catch {}
    const p = rjProxima(); toast(p ? `Sonará en ${rjFaltan(p.d)}` : 'Alarma creada'); rjAlarmas(C); };
  if (C.querySelector('#rjNot')) C.querySelector('#rjNot').onclick = () => Notification.requestPermission().then(() => rjAlarmas(C));
  C.querySelectorAll('.rj-al').forEach(f => { const a = RJ.al.find(x => x.id == f.dataset.id);
    f.querySelector('.rj-sw').onclick = () => { a.on = !a.on; rjGuardar(); rjAlarmas(C); };
    f.querySelector('.rj-x').onclick = () => { RJ.al = RJ.al.filter(x => x !== a); rjGuardar(); rjAlarmas(C); }; });
}
function rjTimer(C, setTick) {
  const pinta = () => {
    const t = RJ.tm, rest = t ? (t.pausa ? t.resta : t.fin - Date.now()) : 0, tot = t ? t.total : 1, fr = t ? Math.max(0, rest / tot) : 0;
    C.innerHTML = `<div class="rj-ring" style="--p:${fr}"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" class="b"/><circle cx="100" cy="100" r="88" class="f" pathLength="1"/></svg><div class="rj-ring-t" id="rjT">${t ? rjFmt(rest) : '00:00'}</div></div>
      ${t ? `<div class="pie" style="justify-content:center"><button class="btn pri" id="rjPa">${t.pausa ? 'Seguir' : 'Pausar'}</button><button class="sec" id="rjCa">Cancelar</button></div>`
        : `<div class="rj-pre">${[[1, '1 min'], [3, '3 min'], [5, '5 min'], [10, '10 min'], [15, '15 min'], [25, 'Pomodoro 25']].map(([m, n]) => `<button data-m="${m}">${n}</button>`).join('')}</div>
        <div class="fila" style="justify-content:center"><label>Minutos<input class="campo mono" id="rjM" inputmode="numeric" placeholder="0" style="width:80px"></label><label>Segundos<input class="campo mono" id="rjS" inputmode="numeric" placeholder="0" style="width:80px"></label><button class="btn pri" id="rjGo" style="align-self:flex-end">Iniciar</button></div>`}`;
    const ini = ms => { if (!(ms > 0)) return; RJ.tm = { total: ms, fin: Date.now() + ms }; rjGuardar(); metrica('reloj_timer'); try { rjAc = rjAc || new (window.AudioContext || window.webkitAudioContext)(); rjAc.resume(); } catch {} pinta(); };
    C.querySelectorAll('[data-m]').forEach(b => b.onclick = () => ini(+b.dataset.m * 6e4));
    if (C.querySelector('#rjGo')) C.querySelector('#rjGo').onclick = () => ini(((+C.querySelector('#rjM').value || 0) * 60 + (+C.querySelector('#rjS').value || 0)) * 1e3);
    if (C.querySelector('#rjPa')) C.querySelector('#rjPa').onclick = () => { const t = RJ.tm; if (t.pausa) { t.fin = Date.now() + t.resta; t.pausa = false; } else { t.resta = t.fin - Date.now(); t.pausa = true; } rjGuardar(); pinta(); };
    if (C.querySelector('#rjCa')) C.querySelector('#rjCa').onclick = () => { RJ.tm = null; rjGuardar(); pinta(); };
  };
  pinta();
  setTick(setInterval(() => { const t = RJ.tm, el = C.querySelector('#rjT'); if (!el) return; if (!t) { if (el.textContent !== '00:00') pinta(); return; }
    const rest = t.pausa ? t.resta : t.fin - Date.now(); el.innerHTML = rjFmt(rest); C.querySelector('.rj-ring').style.setProperty('--p', Math.max(0, rest / t.total)); }, 250));
}
function rjCrono(C, setTick) {
  const cr = RJ.cr, total = () => cr.acum + (cr.ini ? Date.now() - cr.ini : 0);
  const pinta = () => {
    const v = cr.vueltas, ds = v.map((x, i) => x - (v[i - 1] || 0)), mx = Math.max(...ds), mn = Math.min(...ds);
    C.innerHTML = `<div class="rj-crono" id="rjCr">${rjFmt(total(), true)}</div>
      <div class="pie" style="justify-content:center"><button class="btn pri" id="rjCi">${cr.ini ? 'Pausar' : total() ? 'Seguir' : 'Iniciar'}</button><button class="sec" id="rjCv">${cr.ini ? 'Vuelta' : 'Reiniciar'}</button></div>
      ${v.length ? `<div class="rj-vueltas">${ds.map((x, i) => ({ x, i })).reverse().map(({ x, i }) => `<div class="${v.length > 2 && x === mn ? 'mejor' : v.length > 2 && x === mx ? 'peor' : ''}"><span>Vuelta ${i + 1}</span><b>${rjFmt(x, true)}</b><small>${rjFmt(v[i], true)}</small></div>`).join('')}</div>` : ''}`;
    C.querySelector('#rjCi').onclick = () => { if (cr.ini) { cr.acum += Date.now() - cr.ini; cr.ini = 0; } else { cr.ini = Date.now(); metrica('reloj_crono'); } rjGuardar(); pinta(); };
    C.querySelector('#rjCv').onclick = () => { if (cr.ini) cr.vueltas.push(total()); else { cr.acum = 0; cr.vueltas = []; } rjGuardar(); pinta(); };
  };
  pinta();
  setTick(setInterval(() => { const el = C.querySelector('#rjCr'); if (el && cr.ini) el.innerHTML = rjFmt(total(), true); }, 47));
}
// Dormir: horas para despertar al final de un ciclo de sueño (≈90 min) y no a mitad
function rjSueno(C) {
  const ahora = new Date(), dormir = new Date(ahora.getTime() + 15 * 6e4);
  const op = [6, 5, 4].map(n => ({ n, d: new Date(dormir.getTime() + n * 90 * 6e4) }));
  C.innerHTML = `<div class="res"><div class="det" style="margin:0 0 10px">Si te acuestas ahora (contando unos 15 minutos para quedarte dormido), despertar al final de un ciclo de sueño suele sentirse mejor que a mitad de uno:</div>
    <div class="rj-sue">${op.map(o => `<button data-h="${o.d.getHours()}" data-m="${o.d.getMinutes()}"><b>${pad(o.d.getHours() % 12 || 12)}:${pad(o.d.getMinutes())}<small>${o.d.getHours() < 12 ? 'am' : 'pm'}</small></b><span>${o.n} ciclos · ${nf(o.n * 1.5, 1)} h${o.n === 5 || o.n === 6 ? ' · recomendado' : ''}</span></button>`).join('')}</div>
    <div class="det">Toca una hora para crear la alarma. Los adultos necesitan de 7 a 9 horas de sueño.</div></div>`;
  C.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { RJ.al.push({ id: Date.now(), h: +b.dataset.h, m: +b.dataset.m, et: 'Despertar', dias: [], on: true, una: true }); rjGuardar(); metrica('reloj_sueno'); toast(`Alarma lista para las ${b.querySelector('b').textContent}`); });
}

/* =========================================================
   MÁS: LANZADOR DE HERRAMIENTAS
   ========================================================= */
const HERR_INFO = {
  salud: { t: 'Salud', d: 'IMC, presión, glucosa, colesterol y más', c: '#34e0b4', ic: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9.5v5M9.5 12h5"/>' },
  reloj: { t: 'Reloj', d: 'Alarmas, temporizador y cronómetro', c: '#4cc3ff', ic: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M5 4.5L3 6.5M19 4.5l2 2"/>' },
  mundo: { t: 'Hora mundial', d: 'Tus ciudades y un planeador de horarios', c: '#4cc3ff', ic: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5s1.1-5.9 3.6-8.5z"/>' },
  habiles: { t: 'Días hábiles', d: 'Plazos con los festivos de Colombia', c: '#4cc3ff', ic: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5l2 2 4-4"/>' },
  monedas: { t: 'Monedas', d: 'Convierte y compara 38 monedas', c: '#ffc857', ic: '<circle cx="9" cy="9" r="5.5"/><path d="M14.5 9.6a5.5 5.5 0 1 1-5 5"/>' },
  iva: { t: 'IVA y porcentajes', d: 'Base, impuesto y variaciones', c: '#ffc857', ic: '<path d="M6 18L18 6"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>' },
  gmf: { t: '4 por mil', d: 'GMF de retiros y transferencias', c: '#ffc857', ic: '<path d="M4 7h16v10H4z"/><path d="M8 12h.01M16 12h.01"/><circle cx="12" cy="12" r="2.2"/><path d="M14.5 4.5l-5 15"/>' },
  prestamo: { t: 'Crédito', d: 'Cuota mensual e intereses', c: '#ffc857', ic: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10h17M7 14.5h4"/>' },
  unidades: { t: 'Unidades', d: 'Longitud, peso, temperatura y más', c: '#b89cff', ic: '<path d="M4 16l12-12 4 4-12 12z"/><path d="M8 12l1.5 1.5M10.5 9.5L12 11M13 7l1.5 1.5"/>' },
  clave: { t: 'Generador de contraseñas', d: 'Seguras y creadas en tu navegador', c: '#b89cff', ic: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>' },
  qr: { t: 'Código QR', d: 'Para enlaces, WhatsApp o wifi', c: '#b89cff', ic: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>' },
  ajustes: { t: 'Ajustes', d: 'Tema, ciudad del clima e instalar', c: '#a3aec2', ic: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>' },
};
const GRUPOS_MAS = [['Bienestar', ['salud']], ['Tiempo', ['reloj', 'mundo', 'habiles']], ['Utilidades', ['unidades', 'clave', 'qr']], ['App', ['ajustes']]];
function abrirMas() {
  abrirHoja('Más', (c, el) => {
    el.classList.add('hoja-mas');
    c.innerHTML = `<button class="tu-dia" data-tudia><span class="td-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg></span><span><b>Tu día</b><small>Clima, efemérides, festivos y el resumen de hoy</small></span><i>›</i></button>` + GRUPOS_MAS.map(([g, ids]) => `<div class="sec-t" style="--c:${HERR_INFO[ids[0]].c}">${g}</div><div class="lanz${ids.length === 1 ? ' uno' : ''}">${ids.map(id => { const h = HERR_INFO[id];
      return `<button class="lt" data-h="${id}" style="--c:${h.c}"><span class="lt-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${h.ic}</svg></span><b>${h.t}</b><small>${h.d}</small></button>`; }).join('')}</div>`).join('')
      + `<button class="mas-fin" data-afin="1"><span>Las herramientas de <b>dinero y trabajo</b> (monedas, IVA, 4 por mil, crédito, salario) ahora están en Finanzas</span><i>›</i></button>`;
    c.onclick = e => { if (e.target.closest('[data-tudia]')) { history.back(); setTimeout(() => irTab('p-hoy'), 60); return; } if (e.target.closest('[data-afin]')) { history.back(); setTimeout(() => { irTab('p-finanzas'); setTimeout(() => { const h = $('#fHerr'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150); }, 60); return; } const b = e.target.closest('[data-h]'); if (b) abrirHerr(b.dataset.h); };
  });
}
/* v91: cada herramienta abre con su icono y su color en la cabecera */
function marcaHojaHx(info) {
  const hh = hojas[hojas.length - 1]; if (!hh || !info) return;
  const h2 = hh.el.querySelector('.hoja-top h2'); if (!h2) return;
  hh.el.classList.add('hoja-herr'); hh.el.style.setProperty('--c', info.c);
  h2.innerHTML = `<span class="hx-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${info.ic}</svg></span><span class="hx-t">${esc(info.t)}</span>`;
}
function abrirHerr(id) {
  metrica('herr:' + id);
  if (id === 'salud') abrirSalud();
  else if (id === 'reloj') abrirReloj();
  else abrirHoja(HERR_INFO[id].t, c => {
    c.innerHTML = '<div id="masC"><div class="herr" id="herr"></div></div>';
    if (id === 'monedas') pintarMonedas(); else if (id === 'ajustes') pintarAjustes(); else H[id]();
  }, id === 'mundo' ? () => { rjDesp = 0; rjEdit = false; } : null);
  try { marcaHojaHx(HERR_INFO[id]); } catch {}
}
setTimeout(() => { try { relojesTick(); } catch {} }, 0);
