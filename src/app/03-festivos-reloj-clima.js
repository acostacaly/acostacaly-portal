/* =========================================================
   FESTIVOS DE COLOMBIA
   ========================================================= */
/*@@FESTIVOS@@*/

/* =========================================================
   RELOJ Y FECHA
   ========================================================= */
function semanaISO(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const w = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - w); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 864e5 + 1) / 7);
}
let ultimoDia = '';
function tic() {
  const now = new Date(), y = now.getFullYear(), H = now.getHours();
  const hh = `${H % 12 || 12}:${pad(now.getMinutes())}`, ap = H < 12 ? 'a. m.' : 'p. m.';
  $('#tHora').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg><span>${cap(DIA_C[now.getDay()])} ${now.getDate()}<em> · ${hh}<small> ${ap}</small></em></span>`;
  $('#hH').textContent = hh; $('#hS').textContent = pad(now.getSeconds()); $('#hAp').textContent = ap;
  if (ymd(now) !== ultimoDia) {
    const primera = !ultimoDia; ultimoDia = ymd(now);
    const total = diaN(new Date(y + 1, 0, 1)) - diaN(new Date(y, 0, 1)), doy = diaN(now) - diaN(new Date(y, 0, 1)) + 1;
    $('#hFecha').textContent = cap(now.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    $('#hDatos').innerHTML = `<span>Día <b>${doy}</b> de ${total}</span><span>Semana <b>${semanaISO(now)}</b></span><span>Faltan <b>${total - doy}</b> días para ${y + 1}</span><span><b>${Math.round(doy / total * 100)} %</b> del año</span>`;
    $('#hProg').style.width = (doy / total * 100).toFixed(1) + '%';
    pintarFestivo(); pintarCielo(); if (window.pintarJuegos && tabActual === 'p-juegos') pintarJuegos(); pintarCinta();
    if (!primera) { cargarDestacado(); pintarDato(true); }
  }
  if (now.getSeconds() % 30 === 0 && typeof relojesTick === 'function') relojesTick();
}

/* =========================================================
   HOY: PRÓXIMO FESTIVO (primero) Y PUENTE
   ========================================================= */
function pintarFestivo() {
  const hoy = hoy0(), h = diaN(hoy), f = proximosFestivos(hoy, 1)[0], p = proximoPuente(hoy);
  const falta = diaN(f.d) - h, w = f.d.getDay();
  let nota = '';
  if (falta === 0) nota = '<div class="nota-p"><b>Hoy es festivo.</b> Disfrútalo.</div>';
  else if (w === 1 || w === 5) { const ini = w === 1 ? addD(f.d, -2) : f.d, fin = w === 1 ? f.d : addD(f.d, 2); nota = `<div class="nota-p">Es <b>puente</b>: del ${fCorta(ini)} al ${fCorta(fin)}.</div>`; }
  else if (w === 2) nota = `<div class="nota-p">Cae martes: si tomas el lunes ${addD(f.d, -1).getDate()}, son <b>4 días</b> de descanso.</div>`;
  else if (w === 4) nota = `<div class="nota-p">Cae jueves: si tomas el viernes ${addD(f.d, 1).getDate()}, son <b>4 días</b> de descanso.</div>`;
  let puente = '';
  if (p && !p.fest.some(x => ymd(x.d) === ymd(f.d))) {
    const fp = diaN(p.ini) - h;
    puente = `<div class="puente-l"><span>Próximo puente: <b>${esc(p.fest.map(x => x.n).join(' y '))}</b></span><span>${fCorta(p.ini)} – ${fCorta(p.fin)} · ${fp <= 0 ? 'ahora' : 'en ' + fp + ' d'}</span></div>`;
  }
  $('#hFest').innerHTML = `<div class="lbl"><span>${falta === 0 ? 'Hoy es festivo' : 'Próximo festivo'}</span><span>${festivos(hoy.getFullYear()).lista.filter(x => diaN(x.d) >= h).length} restantes en ${hoy.getFullYear()}</span></div>
    <div class="fest-n">${esc(f.n)}</div>
    <div class="fest-d"><span class="f">${cap(fLarga(f.d))}</span><span class="e">${falta === 0 ? 'hoy' : falta === 1 ? 'mañana' : 'en ' + falta + ' días'}</span></div>
    ${nota}${puente}
    <button class="link-b" id="verCal">Calendario y todos los festivos ${IC.flecha}</button>
    <a class="link-b" href="/festivos/2027/" style="margin-left:14px">Festivos 2027 ${IC.flecha}</a>`;
  $('#verCal').onclick = abrirCalendario;
}
let calY, calM;
function abrirCalendario() {
  const h = new Date(); calY = h.getFullYear(); calM = h.getMonth();
  abrirHoja('Calendario y festivos', c => {
    c.innerHTML = `<div class="cal-head"><span class="m" id="calMes"></span><div class="cal-nav"><button id="calPrev" aria-label="Mes anterior">‹</button><button id="calHoy" style="font-family:var(--mono);font-size:11px">HOY</button><button id="calNext" aria-label="Mes siguiente">›</button></div></div>
      <div class="cal" id="cal"></div><div class="sec-t" id="calListaT"></div><div id="calLista"></div>`;
    $('#calPrev').onclick = () => { calM--; if (calM < 0) { calM = 11; calY--; } pintarCal(); };
    $('#calNext').onclick = () => { calM++; if (calM > 11) { calM = 0; calY++; } pintarCal(); };
    $('#calHoy').onclick = () => { calY = h.getFullYear(); calM = h.getMonth(); pintarCal(); };
    pintarCal();
  });
}
function pintarCal() {
  const hoy = hoy0(), ini = new Date(calY, calM, 1), off = (ini.getDay() + 6) % 7, dias = new Date(calY, calM + 1, 0).getDate();
  $('#calMes').textContent = cap(ini.toLocaleDateString('es-CO', { month: 'long' })) + ' ' + calY;
  let html = ['L','M','M','J','V','S','D'].map(d => `<span class="dw">${d}</span>`).join('');
  for (let i = 0; i < Math.ceil((off + dias) / 7) * 7; i++) {
    const d = new Date(calY, calM, 1 - off + i), f = festivoDe(d);
    html += `<span class="${['d', d.getMonth() !== calM && 'fuera', finde(d) && 'finde', f && 'fest', ymd(d) === ymd(hoy) && 'hoy'].filter(Boolean).join(' ')}"${f ? ` title="${esc(f)}"` : ''}>${d.getDate()}</span>`;
  }
  $('#cal').innerHTML = html;
  $('#calListaT').textContent = `Festivos de ${calY}`;
  const h = diaN(hoy);
  $('#calLista').innerHTML = festivos(calY).lista.map(f => `<div class="lf${diaN(f.d) < h ? ' pas' : ''}"><span>${esc(f.n)}</span><span class="d">${fCorta(f.d)}${diaN(f.d) >= h ? ' · ' + enDias(diaN(f.d) - h) : ''}</span></div>`).join('');
}

/* =========================================================
   CLIMA
   ========================================================= */
/*@@ICO@@*/
let ciudad = store.get('ciudad', null), climaUlt = null;
const CAPITALES = [['Bogotá', 4.711, -74.072], ['Medellín', 6.244, -75.581], ['Cali', 3.452, -76.532], ['Barranquilla', 10.964, -74.796], ['Cartagena', 10.391, -75.479], ['Bucaramanga', 7.119, -73.122],
  ['Cúcuta', 7.893, -72.507], ['Pereira', 4.813, -75.696], ['Manizales', 5.07, -75.513], ['Armenia', 4.534, -75.681], ['Santa Marta', 11.241, -74.199], ['Villavicencio', 4.142, -73.627]];
let capsT = null, capsI = 0;
async function climaCapitales() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${CAPITALES.map(c => c[1]).join(',')}&longitude=${CAPITALES.map(c => c[2]).join(',')}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FBogota&forecast_days=1`;
  const j = await datos('clima:capitales', url, 30);
  return (Array.isArray(j) ? j : [j]).map((r, i) => { const [d, ic0] = WMO(r.current.weather_code); return { n: CAPITALES[i][0], t: Math.round(r.current.temperature_2m), mx: Math.round(r.daily.temperature_2m_max[0]), mn: Math.round(r.daily.temperature_2m_min[0]), d, ic: !r.current.is_day && ic0 === 'sol' ? 'luna' : ic0 }; });
}
async function cargarClima() {
  const chip = $('#tClima');
  clearInterval(capsT);
  if (!ciudad) {
    let caps = null; try { caps = await climaCapitales(); } catch (e) { fallo(e); }
    if (caps && !ciudad) {
      const rota = () => { const c = caps[capsI++ % caps.length]; chip.innerHTML = `${ICO[c.ic]}<span>${c.t}° · ${esc(c.n)}</span>`; chip.classList.remove('rota'); void chip.offsetWidth; chip.classList.add('rota'); };
      rota(); capsT = setInterval(rota, 4500);
      $('#hClima').innerHTML = `<div class="lbl"><span>Clima en las capitales</span><span class="faint" style="font-size:11.5px">ahora · máx/mín</span></div>
        <div class="caps">${caps.map(c => `<div class="cap" title="${esc(c.d)}">${ICO[c.ic]}<span class="n">${esc(c.n)}</span><b>${c.t}°</b><small>${c.mx}°/${c.mn}°</small></div>`).join('')}</div>
        <div class="pie" style="margin-top:14px"><button class="btn pri" id="clGeo">Agregar mi ubicación</button><button class="btn" id="clBus">Buscar mi ciudad</button></div>`;
    } else {
      chip.innerHTML = `${ICO.parcial}<span>Clima</span>`;
      $('#hClima').innerHTML = `<div class="lbl"><span>Clima</span></div><p class="muted" style="font-size:13.5px">Agrega tu ubicación para ver el clima y el pronóstico.</p>
        <div class="pie" style="margin-top:12px"><button class="btn pri" id="clGeo">Agregar mi ubicación</button><button class="btn" id="clBus">Buscar mi ciudad</button></div>`;
    }
    $('#clGeo').onclick = () => { $('#clGeo').textContent = 'Buscando tu ubicación…'; pedirUbicacion(ok => { if (!ok && $('#clGeo')) $('#clGeo').textContent = 'Agregar mi ubicación'; }); };
    $('#clBus').onclick = abrirCiudad;
    pintarCielo(); pintarCinta(); return;
  }
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${ciudad.lat}&longitude=${ciudad.lon}` +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=5';
  try {
    const j = await datos('clima:' + (+ciudad.lat).toFixed(2) + ',' + (+ciudad.lon).toFixed(2), url, 20);
    const c = j.current, [desc, ic0] = WMO(c.weather_code), ic = !c.is_day && ic0 === 'sol' ? 'luna' : ic0;
    climaUlt = { t: Math.round(c.temperature_2m), desc, ic };
    chip.innerHTML = `${ICO[ic]}<span>${climaUlt.t}° · ${esc(ciudad.nombre)}</span>`;
    $('#hClima').innerHTML = `<div class="lbl"><span>Clima · ${esc(ciudad.nombre)}</span><button class="link-b" id="clCam" style="margin:0;font-family:var(--sans);letter-spacing:0;text-transform:none">Cambiar</button></div>
      <div class="cl-hoy">${ICO[ic]}<div class="t">${climaUlt.t}°</div><div><div class="d">${desc}</div><div class="s">Máx ${Math.round(j.daily.temperature_2m_max[0])}° · Mín ${Math.round(j.daily.temperature_2m_min[0])}° · Sensación ${Math.round(c.apparent_temperature)}°<br>Humedad ${c.relative_humidity_2m} % · Viento ${Math.round(c.wind_speed_10m)} km/h</div></div></div>
      <div class="dias">${j.daily.time.slice(1, 5).map((t, k) => { const i = k + 1, [d, ico] = WMO(j.daily.weather_code[i]), f = deYmd(t);
        return `<div class="dia" title="${d}"><div class="n">${DIA_C[f.getDay()]}</div>${ICO[ico]}<div class="r">${Math.round(j.daily.temperature_2m_max[i])}° <span>${Math.round(j.daily.temperature_2m_min[i])}°</span></div></div>`; }).join('')}</div>
      <div class="cielo" id="cielo"></div>`;
    $('#clCam').onclick = abrirCiudad;
    pintarCielo(j.daily.sunrise[0].slice(11, 16), j.daily.sunset[0].slice(11, 16));
    // Tu ciudad se suma: las capitales siguen visibles debajo
    climaCapitales().then(caps => { if (!ciudad || !caps || !$('#hClima')) return; const box = document.createElement('div'); box.className = 'caps-otras';
      box.innerHTML = `<div class="lbl" style="margin-top:14px"><span>Otras ciudades</span><span class="faint" style="font-size:11.5px">ahora · máx/mín</span></div>
        <div class="caps">${caps.filter(c => c.n.toLowerCase() !== String(ciudad.nombre).toLowerCase()).map(c => `<div class="cap" title="${esc(c.d)}">${ICO[c.ic]}<span class="n">${esc(c.n)}</span><b>${c.t}°</b><small>${c.mx}°/${c.mn}°</small></div>`).join('')}</div>`;
      $('#hClima').querySelector('.caps-otras')?.remove(); $('#hClima').appendChild(box); }).catch(() => {});
  } catch {
    chip.innerHTML = `${ICO.nube}<span>${esc(ciudad.nombre)}</span>`;
    $('#hClima').innerHTML = `<div class="lbl"><span>Clima · ${esc(ciudad.nombre)}</span></div><p class="err">Sin datos del clima por ahora.</p>`;
  }
  pintarCinta();
}
$('#tClima').onclick = () => { irTab('p-hoy'); requestAnimationFrame(() => $('#hClima').scrollIntoView({ block: 'center', behavior: 'smooth' })); };
const h12 = s => { if (!s) return '—'; const [H, M] = s.split(':').map(Number); return `${H % 12 || 12}:${pad(M)} ${H < 12 ? 'a. m.' : 'p. m.'}`; };
function faseLunar(d = new Date()) {
  const SIN = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
  let p = ((d - ref) / 864e5 / SIN) % 1; if (p < 0) p += 1;
  const nombres = ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'];
  return { p, ilum: (1 - Math.cos(2 * Math.PI * p)) / 2, nombre: nombres[Math.floor(p * 8 + 0.5) % 8] };
}
function svgLuna(p) {
  const r = 11, k = Math.cos(2 * Math.PI * p), rx = Math.abs(k) * r, crec = p < 0.5;
  const s1 = crec ? 1 : 0, s2 = crec ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
  return `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="${r}" fill="var(--card2)" stroke="var(--line)"/><path d="M12,1 A${r},${r} 0 0,${s1} 12,23 A${rx.toFixed(2)},${r} 0 0,${s2} 12,1Z" fill="var(--text)" opacity=".88"/></svg>`;
}
let solUlt = null;
function pintarCielo(sale, pone) {
  if (sale) solUlt = [sale, pone];
  const el = $('#cielo'); if (!el) return;
  const l = faseLunar();
  el.innerHTML = `${svgLuna(l.p)}<div><b>${l.nombre}</b> · ${Math.round(l.ilum * 100)} %${solUlt ? `<br>Sol: sale ${h12(solUlt[0])} · se oculta ${h12(solUlt[1])}` : ''}</div>`;
}
function elegirCiudad(c) { ciudad = c; if (c) store.set('ciudad', c); else store.del('ciudad'); metrica(c ? 'clima_ciudad' : 'clima_capitales'); cargarClima(); }
function pedirUbicacion(alTerminar) {
  if (!navigator.geolocation) { toast('Tu navegador no permite ubicación'); alTerminar && alTerminar(false); return; }
  navigator.geolocation.getCurrentPosition(async pos => {
    const lat = +pos.coords.latitude.toFixed(4), lon = +pos.coords.longitude.toFixed(4);
    let nombre = 'Tu ubicación';
    try { const j = await getJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=es`, 6000); nombre = j.city || j.locality || j.principalSubdivision || nombre; } catch (e) { fallo(e); }
    elegirCiudad({ nombre, lat, lon, geo: true }); alTerminar && alTerminar(true);
  }, () => { toast('No se pudo obtener la ubicación'); alTerminar && alTerminar(false); }, { timeout: 12000, maximumAge: 1800e3 });
}
function abrirCiudad() {
  abrirHoja('Tu ciudad', c => {
    c.innerHTML = `<input class="campo" id="ciuIn" placeholder="Escribe tu ciudad…" autocomplete="off" style="width:100%">
      <button class="btn-lg" id="ciuGeo" style="margin-top:10px">Usar mi ubicación</button>${ciudad ? '<button class="sec" id="ciuCaps" style="margin-top:6px;width:100%">Quitar mi ciudad</button>' : ''}<div id="ciuRes" style="margin-top:8px"></div>`;
    if ($('#ciuCaps')) $('#ciuCaps').onclick = () => { elegirCiudad(null); history.back(); };
    let t, lista = [];
    const inp = $('#ciuIn'); setTimeout(() => inp.focus(), 350);
    inp.oninput = () => { clearTimeout(t); const q = inp.value.trim(); if (q.length < 2) { $('#ciuRes').innerHTML = ''; return; }
      t = setTimeout(async () => { try {
        const j = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=es`);
        lista = (j.results || []).map(r => ({ nombre: r.name, region: [r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude }));
        $('#ciuRes').innerHTML = lista.length ? lista.map((r, i) => `<button class="res-c" data-i="${i}">${esc(r.nombre)} <small>${esc(r.region)}</small></button>`).join('') : '<p class="err" style="padding:10px 4px">Sin resultados.</p>';
      } catch { $('#ciuRes').innerHTML = '<p class="err" style="padding:10px 4px">No se pudo buscar ahora.</p>'; } }, 280); };
    $('#ciuRes').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { elegirCiudad(lista[+b.dataset.i]); history.back(); } };
    $('#ciuGeo').onclick = () => { $('#ciuGeo').textContent = 'Buscando…'; pedirUbicacion(ok => { if (ok) history.back(); else $('#ciuGeo').textContent = 'Usar mi ubicación'; }); };
  });
}

