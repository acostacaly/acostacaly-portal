/* =========================================================
   CINTA INFORMATIVA
   ========================================================= */
let cintaT;
const cintaOn = () => store.get('cinta', matchMedia('(min-width:820px)').matches);
function aplicarCinta() { $('#cinta').hidden = !cintaOn(); }
aplicarCinta();
function pintarCinta() {
  try { pintarResumen(); } catch (e) { fallo(e); }
  clearTimeout(cintaT);
  cintaT = setTimeout(() => {
    const it = [];
    if (trm) {
      const hoy = ymd(new Date()); let i = trm.findIndex(r => r.de <= hoy && r.a >= hoy); if (i < 0) i = 0;
      const a = trm[i], b = trm[i + 1], p = b ? (a.v / b.v - 1) * 100 : 0;
      it.push(`Dólar TRM <b>$${nf(a.v)}</b>${b ? ` <span class="${p > 0 ? 'up' : 'dn'}">${p > 0 ? '▲' : '▼'} ${nf(Math.abs(p))} %</span>` : ''}`);
      const eu = eurusd ? eurusd[eurusd.length - 1].v : null; if (eu) it.push(`Euro <b>$${nf(a.v * eu)}</b>`);
    }
    { const o = oroHoy(); if (o) it.push(`Oro <b>US$${nf(o.usd)}</b> la onza${o.p != null ? ` <span class="${o.p > 0 ? 'pos' : 'neg'}">${o.p > 0 ? '▲' : '▼'} ${nf(Math.abs(o.p))} %</span>` : ''}`); }
    if (climaUlt && ciudad) it.push(`${esc(ciudad.nombre)} <b>${climaUlt.t}°</b> ${climaUlt.desc.toLowerCase()}`);
    const hoy = hoy0(), f = proximosFestivos(hoy, 1)[0], fa = diaN(f.d) - diaN(hoy);
    it.push(`Próximo festivo: <b>${esc(f.n)}</b> · ${fCorta(f.d)} (${enDias(fa)})`);
    it.push(`Juegos: <b>Sudoku y Enredo del día #${nJuego()}</b>`);
    const y = hoy.getFullYear(), doy = diaN(hoy) - diaN(new Date(y, 0, 1)) + 1; it.push(`Día <b>${doy}</b> del año`);
    if (noti) itemsCat('destacadas').slice(0, 4).forEach(x => it.push(`${esc(x.src)}: <b>${esc(recorta(x.title, 90))}</b>`));
    const html = it.map(x => `<span class="ci">${x}</span>`).join('');
    const ci = $('#cintaIn'); ci.innerHTML = html + html;
    requestAnimationFrame(() => { ci.style.setProperty('--dur', Math.max(25, ci.scrollWidth / 2 / 45) + 's'); });
  }, 120);
}
$('#cinta').onclick = () => $('#cinta').classList.toggle('pausa');

/* =========================================================
   HOY: EFEMÉRIDES, DATO CURIOSO, FOTO DEL DÍA
   ========================================================= */

// Días internacionales (ONU y otras fechas mundiales) y conmemoraciones de Colombia de fecha fija
const DIAS_FIJOS = {
  '01-01': ['Año Nuevo', 'Jornada Mundial de la Paz'], '01-04': ['Día Mundial del Braille'], '01-24': ['Día Internacional de la Educación'],
  '01-27': ['Día Internacional en Memoria de las Víctimas del Holocausto'], '02-02': ['Día Mundial de los Humedales'],
  '02-04': ['Día Mundial contra el Cáncer', 'Día Internacional de la Fraternidad Humana'], '02-06': ['Día Internacional de Tolerancia Cero con la Mutilación Genital Femenina'],
  '02-10': ['Día Mundial de las Legumbres'], '02-11': ['Día Internacional de la Mujer y la Niña en la Ciencia'], '02-13': ['Día Mundial de la Radio'],
  '02-20': ['Día Mundial de la Justicia Social'], '02-21': ['Día Internacional de la Lengua Materna'], '03-03': ['Día Mundial de la Vida Silvestre'],
  '03-08': ['Día Internacional de la Mujer'], '03-15': ['Día Mundial de los Derechos del Consumidor'], '03-20': ['Día Internacional de la Felicidad'],
  '03-21': ['Día Internacional de la Eliminación de la Discriminación Racial', 'Día Internacional de los Bosques', 'Día Mundial de la Poesía', 'Día Mundial del Síndrome de Down'],
  '03-22': ['Día Mundial del Agua'], '03-23': ['Día Meteorológico Mundial'], '03-24': ['Día Mundial de la Tuberculosis'],
  '03-25': ['Día Internacional de Recuerdo de las Víctimas de la Esclavitud y la Trata Transatlántica'], '04-02': ['Día Mundial de Concienciación sobre el Autismo'],
  '04-06': ['Día Internacional del Deporte para el Desarrollo y la Paz'], '04-07': ['Día Mundial de la Salud'],
  '04-09': ['Día Nacional de la Memoria y Solidaridad con las Víctimas del Conflicto (Colombia)'], '04-12': ['Día Internacional de los Vuelos Espaciales Tripulados'],
  '04-22': ['Día Internacional de la Madre Tierra'], '04-23': ['Día Internacional del Libro', 'Día del Idioma'], '04-25': ['Día Mundial del Paludismo'],
  '04-26': ['Día Mundial de la Propiedad Intelectual'], '04-28': ['Día Mundial de la Seguridad y la Salud en el Trabajo'], '04-30': ['Día Internacional del Jazz'],
  '05-01': ['Día Internacional del Trabajo'], '05-03': ['Día Mundial de la Libertad de Prensa'], '05-15': ['Día Internacional de las Familias', 'Día del Maestro (Colombia)'],
  '05-17': ['Día Mundial de las Telecomunicaciones y de la Sociedad de la Información'], '05-18': ['Día Internacional de los Museos'], '05-20': ['Día Mundial de las Abejas'],
  '05-21': ['Día de la Afrocolombianidad', 'Día Mundial de la Diversidad Cultural para el Diálogo y el Desarrollo'], '05-22': ['Día Internacional de la Diversidad Biológica'],
  '05-31': ['Día Mundial Sin Tabaco'], '06-01': ['Día Mundial de las Madres y los Padres'], '06-03': ['Día Mundial de la Bicicleta'], '06-05': ['Día Mundial del Medio Ambiente'],
  '06-08': ['Día Mundial de los Océanos'], '06-12': ['Día Mundial contra el Trabajo Infantil'], '06-14': ['Día Mundial del Donante de Sangre'],
  '06-20': ['Día Mundial de los Refugiados'], '06-21': ['Día Internacional del Yoga', 'Día de la Música'],
  '06-26': ['Día Internacional contra el Uso Indebido y el Tráfico Ilícito de Drogas', 'Día Internacional en Apoyo de las Víctimas de la Tortura'],
  '07-11': ['Día Mundial de la Población'], '07-18': ['Día Internacional de Nelson Mandela'], '07-20': ['Día de la Independencia de Colombia'],
  '07-30': ['Día Internacional de la Amistad', 'Día Mundial contra la Trata de Personas'], '08-07': ['Batalla de Boyacá (Colombia)'],
  '08-09': ['Día Internacional de los Pueblos Indígenas'], '08-12': ['Día Internacional de la Juventud'], '08-19': ['Día Mundial de la Asistencia Humanitaria'],
  '08-23': ['Día Internacional del Recuerdo de la Trata de Esclavos y de su Abolición'], '08-30': ['Día Internacional de las Víctimas de Desapariciones Forzadas'],
  '09-08': ['Día Internacional de la Alfabetización'], '09-09': ['Día Nacional de los Derechos Humanos (Colombia)'], '09-15': ['Día Internacional de la Democracia'],
  '09-16': ['Día Internacional de la Preservación de la Capa de Ozono'], '09-21': ['Día Internacional de la Paz'], '09-27': ['Día Mundial del Turismo'],
  '09-29': ['Día Internacional de Concienciación sobre la Pérdida y el Desperdicio de Alimentos'], '10-01': ['Día Internacional de las Personas de Edad'],
  '10-02': ['Día Internacional de la No Violencia'], '10-05': ['Día Mundial de los Docentes'], '10-10': ['Día Mundial de la Salud Mental'],
  '10-11': ['Día Internacional de la Niña'], '10-12': ['Día de la Diversidad Étnica y Cultural (Colombia)'], '10-16': ['Día Mundial de la Alimentación'],
  '10-17': ['Día Internacional para la Erradicación de la Pobreza'], '10-24': ['Día de las Naciones Unidas'], '10-31': ['Día Mundial de las Ciudades', 'Día de los niños (Halloween)'],
  '11-02': ['Día Internacional para Poner Fin a la Impunidad de los Crímenes contra Periodistas'], '11-10': ['Día Mundial de la Ciencia para la Paz y el Desarrollo'],
  '11-11': ['Independencia de Cartagena'], '11-14': ['Día Mundial de la Diabetes'], '11-16': ['Día Internacional para la Tolerancia'], '11-19': ['Día Mundial del Retrete (saneamiento)'],
  '11-20': ['Día Mundial de la Infancia'], '11-25': ['Día Internacional de la Eliminación de la Violencia contra la Mujer'], '12-01': ['Día Mundial del Sida'],
  '12-02': ['Día Internacional para la Abolición de la Esclavitud'], '12-03': ['Día Internacional de las Personas con Discapacidad'],
  '12-05': ['Día Internacional de los Voluntarios', 'Día Mundial del Suelo'], '12-07': ['Noche de las Velitas (Colombia)', 'Día Internacional de la Aviación Civil'],
  '12-09': ['Día Internacional contra la Corrupción'], '12-10': ['Día de los Derechos Humanos'], '12-11': ['Día Internacional de las Montañas'],
  '12-18': ['Día Internacional del Migrante'], '12-20': ['Día Internacional de la Solidaridad Humana'], '12-24': ['Nochebuena'], '12-25': ['Navidad'], '12-31': ['Fin de año'],
};
// Fechas que cambian cada año en Colombia: n-ésimo día de la semana del mes (n = -1 → el último)
const DIAS_MOVILES = [[3, 6, -1, 'Día del Niño (Colombia)'], [4, 0, 2, 'Día de la Madre'], [5, 0, 3, 'Día del Padre'], [8, 6, 3, 'Día del Amor y la Amistad (Colombia)']];
function diasDe(d) {
  const k = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, out = [...(DIAS_FIJOS[k] || [])];
  for (const [m, dow, n, nom] of DIAS_MOVILES) {
    if (d.getMonth() !== m || d.getDay() !== dow) continue;
    const sem = Math.ceil(d.getDate() / 7), ult = d.getDate() + 7 > new Date(d.getFullYear(), m + 1, 0).getDate();
    if (n === sem || (n === -1 && ult)) out.unshift(nom);
  }
  return out;
}
let destacado = null;
async function cargarDestacado() {
  const intentar = d => datos('feat-' + ymd(d), `https://api.wikimedia.org/feed/v1/wikipedia/es/featured/${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`, 180, j => {
    const i = j.image;
    return {
      img: i && i.thumbnail ? { th: i.thumbnail.source, w: i.image?.width || 0, desc: (i.description?.text || '').replace(/\s+/g, ' ').trim(), autor: (i.artist?.text || '').replace(/\s+/g, ' ').trim(), lic: i.license?.type || '', url: i.file_page || '' } : null,
      efes: (j.onthisday || []).map(e => ({ y: e.year, t: e.text, u: e.pages?.[0]?.content_urls?.desktop?.page || '', th: e.pages?.[0]?.thumbnail?.source || '' })),
    };
  });
  // Efemérides con Colombia primero: las arma el servidor (efemerides.php, una consulta a Wikipedia por fecha cada 7 días
  // para todos los usuarios) y el teléfono las guarda 6 horas. Si falla, quedan las del mundo que trae el feed del día.
  const d0 = hoy0(), efes = datos('efes2-' + ymd(d0), `/efemerides.php?d=${d0.getDate()}&m=${d0.getMonth() + 1}`, 360).catch(() => null);
  try { destacado = await intentar(hoy0()); if (!destacado.img) throw 0; }
  catch { try { destacado = await intentar(addD(hoy0(), -1)); } catch (e) { fallo(e); } }
  const j = await efes, E = j ? [...(j.col || []), ...(j.mundo || [])].filter(e => e && e.t) : [];
  if (E.length) { if (!destacado) destacado = { img: null, efes: [] }; destacado.efes = E; }
  pintarEfes(); pintarFoto();
}
function pintarEfes() {
  const E = destacado?.efes || [], h = new Date();
  $('#efeFecha').textContent = `${h.getDate()} de ${h.toLocaleDateString('es-CO', { month: 'long' })}`;
  const dd = diasDe(h);
  $('#diasM').innerHTML = dd.length ? `<div class="dias-m"><div class="dm-t">Hoy se conmemora</div>${dd.map(n => `<a class="dm" href="https://es.wikipedia.org/w/index.php?search=${encodeURIComponent(n.replace(/\s*\(.*?\)/g, ''))}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>` : '';
  $('#efes').innerHTML = (E.length ? E.map(e => `<a class="efe" href="${esc(e.u || '#')}" target="_blank" rel="noopener">${e.th ? `<div class="img" style="background-image:${cssUrl(e.th)}"></div>` : ''}
      <div class="tx"><div class="y">${e.c ? '<span class="efe-co">Colombia</span>' : ''}${e.y} · hace ${plural(h.getFullYear() - e.y, 'año')}</div><p>${esc(cap(e.t))}</p></div></a>`).join('')
    : '<p class="err">Sin efemérides por ahora.</p>');
}
function pintarFoto() {
  const i = destacado?.img; if (!i) return;
  const fondo = $('#fondo'), im = new Image();
  im.onload = () => { fondo.style.backgroundImage = cssUrl(im.src); fondo.classList.add('on'); }; im.src = i.th;
  const box = $('#fotoDia'); box.hidden = false;
  box.innerHTML = `<div class="lbl"><span>Foto del día</span><span>Wikimedia Commons</span></div><a class="foto-d" href="${esc(i.url || '#')}" target="_blank" rel="noopener"><div class="img" style="background-image:${cssUrl(i.th)}"></div>
    <div><p>${esc(i.desc)}</p><small>${esc(i.autor)}${i.lic ? ' · ' + esc(i.lic) : ''}</small></div></a>`;
}
let datoIdx = 0, datoModo = 'lista';
function pintarDato(reset) {
  if (reset || !datoIdx) datoIdx = (diaN(hoy0()) * 7) % DATOS.length;
  datoModo = 'lista';
  $('#datoC').innerHTML = `<p class="dato">${esc(DATOS[datoIdx])}</p>`;
}
async function datoWiki() {
  $('#datoC').innerHTML = '<span class="skel" style="height:70px"></span>';
  for (let i = 0; i < 4; i++) {
    try {
      const j = await getJSON('https://es.wikipedia.org/api/rest_v1/page/random/summary');
      if (!j.extract || j.extract.length < 140 || j.type === 'disambiguation') continue;
      $('#datoC').innerHTML = `<a href="${esc(j.content_urls?.desktop?.page || '#')}" target="_blank" rel="noopener"><p class="dato" style="font-size:18px"><b style="font-weight:500">${esc(j.title)}.</b> ${esc(recorta(j.extract, 240))}</p></a>`;
      return;
    } catch { break; }
  }
  pintarDato();
}
$('#datoOtro').onclick = () => { if (Math.random() < 0.3) { datoModo = 'wiki'; datoWiki(); } else { datoIdx = (datoIdx + 1) % DATOS.length; pintarDato(); } };

