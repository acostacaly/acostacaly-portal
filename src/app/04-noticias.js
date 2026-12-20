/* =========================================================
   NOTICIAS
   ========================================================= */
let noti = null;            // { feed: [items] }
let catActual = 'destacadas';   // la app siempre abre en el inicio
let vistas = store.get('vistas', {}), guardadas = store.get('guardadas', []);
// v133: también se guardan películas/series (Mi lista) y libros; las tres listas se ven en la hoja "Guardados".
let misPelis = store.get('misPelis', []), misLibros = store.get('misLibros', []), misRecetas = store.get('misRecetas', []);   // v146: también recetas
(() => { const lim = Date.now() - 4 * 864e5; for (const k in vistas) if (vistas[k] < lim) delete vistas[k]; store.set('vistas', vistas); })();
const catDeFeed = {}; CATS.forEach(c => (c.f || []).forEach(f => { if (!catDeFeed[f]) catDeFeed[f] = c.id; }));
const nomCat = id => (CATS.find(c => c.id === id) || {}).n || '';
const primeraImg = html => { const m = /<img[^>]+src=["']([^"']+)["']/i.exec(html || ''); return m ? m[1] : ''; };
const limpiaTxt = html => { const d = document.createElement('div'); d.innerHTML = String(html || '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ''); return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
const recorta = (s, n) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
function normaliza(feed, x) {
  const fecha = x.date ? new Date(x.date) : null;
  return { title: x.title, link: x.link, image: /^https?:/.test(x.image || '') ? x.image : '', summary: x.summary || '', date: fecha && !isNaN(fecha) ? fecha : null, src: FEEDS[feed].n, feed, cat: catDeFeed[feed] };
}
const conCats = (feed, x) => { const c = clasificar(feed, x); x.cats = c; x.cat = c[0]; x.pais = c.includes('deporte') || (c.includes('colombia') && MEDIOS_COL.has(feed)) ? null : paisDe(x); return x; };
const deFeeds = feeds => { const out = {}, lim = Date.now() - 30 * 864e5, fut = Date.now() + 30 * 60e3; for (const k in feeds) if (FEEDS[k]) out[k] = feeds[k].map(x => conCats(k, normaliza(k, x))).filter(x => !x.date || (x.date >= lim && x.date <= fut)); return out; };   // nunca notas de más de un mes, ni con fecha futura (v124)
function guardarCacheNoti(feeds) {
  // Copia local para abrir al instante y para no quedar en blanco si el servidor no responde. Si no cabe, se achica.
  for (const [n, r] of [[12, 220], [7, 140], [4, 0]]) {
    const c = {}; for (const k in feeds) c[k] = feeds[k].slice(0, n).map(x => ({ title: x.title, link: x.link, date: x.date, image: x.image, summary: String(x.summary || '').slice(0, r) }));
    try { const t = Date.now(); localStorage.setItem('portal:cacheNoti', JSON.stringify({ t, f: c })); RED.notiT = t; return; } catch (e) { fallo(e); }
  }
  metrica('noti_cache_lleno');
}
let notiFallas = 0;
async function cargarNoticias() {
  let porFeed = null;
  if (location.protocol.startsWith('http')) {
    // Dos intentos al servidor; si falla, se conserva lo que ya se ve (nunca se reemplaza por vacío).
    // v129: primero el archivo estático (datos/noticias.json, lo reparte la CDN sin gastar PHP). Si no está o tiene más de
    // 40 minutos (la tarea programada falló), se pide a noticias.php, que además pone a renovar las noticias en el servidor.
    try {
      const j = await getJSON('/datos/noticias.json?b=' + Math.floor(Date.now() / 120e3), 15000);
      if (j.feeds && Object.keys(j.feeds).length && Date.now() - Date.parse(j.updated) < 40 * 60e3) { porFeed = deFeeds(j.feeds); guardarCacheNoti(j.feeds); }
      else metrica('noti_estatico_viejo');
    } catch (e) { if (navigator.onLine !== false) metrica('noti_estatico_falla'); }
    for (let k = 0; k < 2 && !porFeed; k++) {
      try { const j = await getJSON('noticias.php?todo=1' + (k ? '&r=' + Date.now() : ''), k ? 30000 : 20000); if (j.feeds && Object.keys(j.feeds).length) { porFeed = deFeeds(j.feeds); guardarCacheNoti(j.feeds); } }
      catch (e) { if (navigator.onLine !== false) metrica('noti_falla:' + (e && e.name === 'AbortError' ? 'tiempo' : /HTTP/.test(e && e.message) ? e.message.replace(/\D/g, '') : 'formato')); }
    }
    if (!porFeed) { notiFallas++; RED.caida = true; pintarSinRed(); setTimeout(cargarNoticias, Math.min(notiFallas, 4) * 30e3); if (!noti) { noti = {}; armarCola(); } return; }
    notiFallas = 0; RED.caida = false; RED.notiT = Date.now(); pintarSinRed();
  } else {   // abierto como archivo local: rss2json
    porFeed = {};
    await Promise.allSettled(Object.keys(FEEDS).map(async k => {
      if (FEEDS[k].u === 'gn') return;
      const j = await getJSON('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(FEEDS[k].u), 10000);
      if (j.status !== 'ok') return;
      porFeed[k] = j.items.map(x => conCats(k, normaliza(k, { title: limpiaTxt(x.title), link: x.link, date: x.pubDate ? x.pubDate.replace(' ', 'T') + 'Z' : null,
        image: x.thumbnail || (x.enclosure && x.enclosure.link && !/audio|video/.test(x.enclosure.type || '') ? x.enclosure.link : '') || primeraImg(x.description) || primeraImg(x.content),
        summary: recorta(limpiaTxt(x.description || x.content), 320) }))).filter(x => !x.date || x.date >= Date.now() - 30 * 864e5);
    }));
    if (!Object.keys(porFeed).length && noti) return;
  }
  aplicarNoti(porFeed);
}
function aplicarNoti(porFeed) {
  noti = porFeed; todasNotas = Object.values(noti).flat();
  try { agrupar(); pintarMasContado(); } catch (e) { fallo(e); }
  try { feedPortada.datos(); } catch (e) { fallo(e); }
  try { if (social) pintarPorQue(); } catch (e) { fallo(e); }
  try { probarFotos(); } catch (e) { fallo(e); }
  if (!MET.ttfc && todasNotas.length) { MET.ttfc = 1; metrica('ttfc', performance.now() - MET.t0); }
  armarCola(); try { pintarSocial(); } catch (e) { fallo(e); } if (mazoDep) mazoDep.cargar(); if (typeof pintarDepNoticias === 'function') pintarDepNoticias(); pintarFinNotis(); pintarCinta(); if (abrirTitulares.repinta) abrirTitulares.repinta();
}
let todasNotas = [];
function itemsCat(id) {
  if (!noti) return [];
  const vist = new Set(), out = [];
  const gVis = new Set();
  const add = x => { if (!x.title || !x.link || vist.has(x.link)) return; const g = grupoDe.get(x.link); if (g && gVis.has(g)) return; if (g) gVis.add(g); vist.add(x.link); out.push(x); };
  const deCat = c => todasNotas.filter(x => x.cats && x.cats.includes(c)).sort((a, b) => (b.date || 0) - (a.date || 0));
  if (id === 'destacadas') {
    // Se intercalan: lo que más medios cuentan (con castigo por antigüedad) y lo más reciente.
    const peso = x => { const g = grupoDe.get(x.link), h = Math.max(0, (Date.now() - (x.date || 0)) / 36e5); return (g ? g.src.size : 1) * 3 - Math.min(h, 48) / 3; };
    const vis = CATS.filter(c => c.f && !c.oculta && c.id !== 'geopolitica'), porCat = {};
    const base = vis.flatMap(c => deCat(c.id).filter(x => x.image && x.cat === c.id).map(x => ({ ...x, cat: c.id })));
    const imp = base.slice().sort((a, b) => peso(b) - peso(a)).filter(x => { const k = x.cat; porCat[k] = (porCat[k] || 0) + 1; return porCat[k] <= (k === 'colombia' || k === 'mundo' ? 5 : 2); });
    const rec = base.slice().sort((a, b) => (b.date || 0) - (a.date || 0));
    // Ningún medio acapara la portada: máximo 2 tarjetas por medio (v104), y en las 10 primeras, un medio distinto cada una (v124)
    const porSrc = {}, cupo = x => (porSrc[x.src] || 0) < (out.length < 10 ? 1 : 2), suma = x => { porSrc[x.src] = (porSrc[x.src] || 0) + 1; };
    let ia = 0, ib = 0;
    while (out.length < 30 && (ia < imp.length || ib < rec.length)) {
      while (ia < imp.length && !cupo(imp[ia])) ia++;
      const a = imp[ia++]; if (a) { const n0 = out.length, g = grupoDe.get(a.link); add({ ...a, _tag: g && g.src.size >= 3 ? `En ${g.src.size} medios` : '' }); if (out.length > n0) suma(a); }
      while (ib < rec.length && !cupo(rec[ib])) ib++;
      const b = rec[ib++]; if (b && out.length < 30) { const n0 = out.length; add({ ...b, _tag: Date.now() - (b.date || 0) < 3 * 36e5 ? 'Lo último' : '' }); if (out.length > n0) suma(b); }
    }
    return mezclaMedios(out);
  } else deCat(id).forEach(x => add({ ...x, cat: id }));
  return mezclaMedios(equilibrar(out, 40, 6, 90));
}
// v132: variedad de medios. Un medio que publica mucho (Semana sacaba 16 notas en 2 horas) no llena la lista:
// cada nota extra del mismo medio cuenta como si fuera "paso" minutos más vieja, y ningún medio pasa de "tope"
// mientras otros tengan notas. Si faltan notas para completar, entran las que sobraron (nunca deja huecos).
function equilibrar(l, n, tope, paso) {
  const cola = {}, cnt = {}, out = [], pen = paso * 60e3;
  for (const x of l.slice().sort((a, b) => (b.date || 0) - (a.date || 0))) (cola[x.src] = cola[x.src] || []).push(x);
  const srcs = Object.keys(cola);
  while (out.length < n) {
    let mejor = null, mv = -Infinity;
    for (const s of srcs) {
      const c = cnt[s] || 0, q = cola[s]; if (!q.length || c >= tope) continue;
      const v = +(q[0].date || 0) - c * pen; if (v > mv) { mv = v; mejor = s; }
    }
    if (!mejor) break;
    out.push(cola[mejor].shift()); cnt[mejor] = (cnt[mejor] || 0) + 1;
  }
  if (out.length < n) out.push(...srcs.flatMap(s => cola[s]).sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, n - out.length));
  return out;
}
// v104: el mismo medio nunca sale dos veces seguidas; si toca, sube la siguiente nota de otro medio
function mezclaMedios(l) {
  const r = [], pend = l.slice();
  while (pend.length) {
    const prev = r.length ? r[r.length - 1].src : null;
    let i = pend.findIndex(x => x.src !== prev);
    if (i < 0) i = 0;
    r.push(pend.splice(i, 1)[0]);
  }
  return r;
}
function pintarCats() {
  $('#cats').innerHTML = CATS.filter(c => !c.oculta).map(c => `<button data-c="${c.id}" class="${c.id === catActual ? 'on' : ''}"${COLCAT[c.id] ? ` style="--c:${COLCAT[c.id]}"` : ''}>${c.n}<i class="nv" aria-hidden="true"></i></button>`).join('');
  marcarNuevas();
}
/* ---------- Vitrina de categorías (v17) ----------
   · Punto de color en las categorías con notas que aún no has visto.
   · Por turnos (cada ~9 s y solo si no estás tocando nada), una categoría con novedades
     se trae a la vista con un desplazamiento suave y recibe un destello. Nunca en movimiento continuo:
     se pausa al tocar, se detiene cuando ya exploraste y respeta "reducir movimiento". */
const vistoCat = store.get('vistoCat', {});
function nuevasDe(id) {
  if (id === 'destacadas' || id === catActual) return 0;
  const desde = vistoCat[id] || Date.now() - 6 * 36e5;
  return todasNotas.filter(x => x.cats && x.cats.includes(id) && (x.date || 0) > desde).length;
}
function verCat(id) { vistoCat[id] = Date.now(); store.set('vistoCat', vistoCat); }
function marcarNuevas() {
  $$('#cats button').forEach(b => { const n = nuevasDe(b.dataset.c); b.classList.toggle('nuevo', n > 1); b.title = n > 1 ? `${n} nuevas` : ''; });
}
const vitrina = (() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ultToque = Date.now(), tocoFila = 0, turnos = 0, i = 0;
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(t => addEventListener(t, () => { ultToque = Date.now(); }, { passive: true, capture: true }));
  const fila = $('#cats');
  ['pointerdown', 'touchstart', 'wheel'].forEach(t => fila.addEventListener(t, () => { tocoFila = 1; }, { passive: true }));
  const visible = () => { if (document.hidden) return false; const r = fila.getBoundingClientRect(); if (r.width < 50 || r.bottom < 0 || r.top > innerHeight) return false;
    const el = document.elementFromPoint(Math.min(r.left + r.width / 2, innerWidth - 2), r.top + r.height / 2); return !!(el && fila.contains(el)); };
  function turno() {
    if (quieto || turnos >= 10 || Date.now() - ultToque < 5000 || !visible()) return;
    const c = $$('#cats button.nuevo'); if (!c.length) return;
    const b = c[i++ % c.length]; turnos++;
    if (!tocoFila) { const fr = fila.getBoundingClientRect(), br = b.getBoundingClientRect();
      if (br.left < fr.left + 8 || br.right > fr.right - 8) fila.scrollTo({ left: fila.scrollLeft + br.left - fr.left - fr.width / 2 + br.width / 2, behavior: 'smooth' }); }
    setTimeout(() => { b.classList.remove('brilla'); void b.offsetWidth; b.classList.add('brilla'); }, 450);
    setTimeout(() => b.classList.remove('brilla'), 2400);
    // Al terminar la ronda, la fila vuelve a dejar a la vista la categoría en la que estás
    if (!tocoFila && turnos % c.length === 0) setTimeout(() => { const a = $('#cats button.on'); if (a && Date.now() - ultToque > 3000) a.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, 3200);
  }
  setInterval(turno, 9000);
  return { reiniciar() { turnos = 0; } };
})();
$('#cats').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.c === catActual) return;
  elegirCat(b.dataset.c);
});
/* ---------- Clasificador de temas: evita que se cuelen noticias de otra categoría ---------- */
const GENERALES = new Set(['eltiempo', 'semana', 'bbc', 'elpais', 'elpaisint', 'larepublica', 'eltentret', 'espectador', 'caracoltv', 'rcn', 'blu', 'nuevosiglo', 'caracolradio', 'colombiano', 'heraldo', 'elpaiscali', 'infobaecol', 'silla', 'orillas', 'infobaeam', 'cnn', 'dw', 'francia', 'elmundo', 'europapress', 'vanguardia', 'pubnoti', 'minutotreinta', 'occidente', 'radional', 'eltmundo', 'colombmundo', 'eltlatam', 'infobaelat', 'lanacion', 'clarin', 'universalmx', 'latercera', 'eluniverso']);
const TEMAS = {
  deporte: ['futbol', 'futbolista', 'gol', 'goles', 'golazo', 'liga betplay', 'dimayor', 'seleccion colombia', 'champions', 'libertadores', 'sudamericana', 'premier league', 'laliga', 'la liga', 'bundesliga', 'serie a de italia', 'tenis', 'tenista', 'ciclismo', 'ciclista', 'tour de francia', 'giro de italia', 'nba', 'formula 1', 'f1', 'gran premio', 'mundial de clubes', 'eliminatorias', 'millonarios', 'atletico nacional', 'america de cali', 'junior de barranquilla', 'independiente santa fe', 'deportivo cali', 'real madrid', 'fc barcelona', 'barca', 'atletico de madrid', 'manchester', 'liverpool', 'chelsea', 'arsenal', 'juventus', 'psg', 'bayern', 'messi', 'cristiano ronaldo', 'mbappe', 'james rodriguez', 'luis diaz', 'egan bernal', 'entrenador', 'director tecnico', 'fichaje', 'delantero', 'arquero', 'portero', 'mediocampista', 'estadio', 'hinchas', 'medalla de oro', 'juegos olimpicos', 'boxeo', 'ufc', 'beisbol', 'mlb', 'nfl', 'atletismo', 'patinaje'],
  farandula: ['farandula', 'actriz', 'cantante', 'reality', 'influencer', 'influenciadora', 'celebridad', 'famosa', 'famoso', 'presentadora', 'presentador', 'boda', 'divorcio', 'romance', 'shakira', 'karol g', 'j balvin', 'maluma', 'feid', 'bad bunny', 'kardashian', 'taylor swift', 'princesa', 'reina letizia', 'familia real', 'alfombra roja', 'telenovela', 'protagonista', 'concierto', 'gira', 'grammy', 'latin grammy', 'videoclip', 'rapero', 'reggaeton', 'miss universo', 'la casa de los famosos'],
  cine: ['pelicula', 'peliculas', 'cine', 'cineasta', 'estreno', 'estrenos', 'taquilla', 'netflix', 'hbo', 'disney+', 'prime video', 'apple tv', 'trailer', 'oscar', 'premios oscar', 'globos de oro', 'cannes', 'festival de cine', 'director de cine', 'saga', 'secuela', 'marvel', 'star wars', 'documental', 'episodio', 'showrunner', 'anime', 'serie de television', 'miniserie', 'reparto', 'guion'],
  tecnologia: ['tecnologia', 'tecnologica', 'iphone', 'android', 'smartphone', 'apple', 'samsung', 'xiaomi', 'microsoft', 'windows', 'software', 'ciberseguridad', 'hacker', 'hackers', 'ciberataque', 'videojuego', 'videojuegos', 'consola', 'playstation', 'xbox', 'nintendo', 'redes sociales', 'whatsapp', 'tiktok', 'instagram', 'chip', 'chips', 'semiconductores', 'gadget', 'portatil', 'robot', 'startup', 'elon musk', 'spacex', 'tesla'],
  ia: ['inteligencia artificial', 'ia', 'chatgpt', 'openai', 'gemini', 'claude', 'anthropic', 'copilot', 'llm', 'modelo de lenguaje', 'modelos de lenguaje', 'ia generativa', 'deepseek', 'nvidia', 'aprendizaje automatico', 'machine learning', 'agentes de ia', 'agente de ia', 'sam altman', 'ias', 'chatbot', 'chatbots', 'deepmind', 'grok', 'mistral', 'algoritmo', 'algoritmos', 'automatizacion', 'robots humanoides', 'deepfake', 'deepfakes'],
  ciencia: ['cientificos', 'cientifico', 'investigadores', 'estudio revela', 'nasa', 'telescopio', 'astronomia', 'astronomos', 'planeta', 'galaxia', 'asteroide', 'fosil', 'fosiles', 'especie', 'especies', 'dinosaurio', 'evolucion', 'genetica', 'adn', 'fisica', 'quimica', 'biologia', 'oceano', 'glaciar', 'cambio climatico', 'volcan', 'arqueologos', 'arqueologia'],
  salud: ['salud', 'medico', 'medicos', 'medica', 'medicas', 'medicina', 'hospital', 'hospitales', 'clinica', 'clinicas', 'enfermedad', 'enfermedades', 'cancer', 'tumor', 'quimioterapia', 'vacuna', 'vacunas', 'vacunacion', 'eps', 'nueva eps', 'supersalud', 'minsalud', 'oms', 'ops', 'paciente', 'pacientes', 'diabetes', 'virus', 'dengue', 'sarampion', 'influenza', 'vih', 'nutricion', 'alimentacion', 'dieta', 'obesidad', 'cardiaco', 'cardiaca', 'corazon', 'infarto', 'hipertension', 'presion arterial', 'colesterol', 'cerebro', 'alzheimer', 'demencia', 'ansiedad', 'depresion', 'estres', 'salud mental', 'psicologo', 'psicologa', 'psicologos', 'psiquiatra', 'terapia', 'sintoma', 'sintomas', 'tratamiento', 'medicamento', 'medicamentos', 'farmaco', 'farmacos', 'cirugia', 'trasplante', 'embarazo', 'lupus', 'psoriasis', 'endometriosis', 'eutanasia', 'dispensario', 'pandemia'],
  finanzas: ['dolar', 'peso colombiano', 'inflacion', 'banco de la republica', 'tasas de interes', 'tasa de interes', 'bolsa de valores', 'economia', 'economico', 'economica', 'pib', 'impuestos', 'reforma tributaria', 'petroleo', 'ecopetrol', 'mercados', 'inversion', 'inversionistas', 'credito', 'bancos', 'banca', 'empresas', 'exportaciones', 'aranceles', 'desempleo', 'salario minimo', 'presupuesto', 'deuda', 'bitcoin', 'criptomonedas'],
  geopolitica: ['otan', 'guerra', 'ucrania', 'rusia', 'putin', 'zelenski', 'china', 'xi jinping', 'taiwan', 'aranceles', 'sanciones', 'diplomacia', 'diplomatico', 'onu', 'consejo de seguridad', 'gaza', 'israel', 'hamas', 'iran', 'corea del norte', 'cumbre', 'trump', 'casa blanca', 'union europea', 'bruselas', 'migrantes', 'tratado'],
};
// Palabras de política, crimen y diplomacia: no forman sección, solo frenan que una nota de ese mundo
// caiga en Salud porque usa "cáncer" o "vacuna" como figura ("el comunismo es un cáncer").
const POLITICA = ['presidente', 'presidenta', 'expresidente', 'candidato', 'candidata', 'candidatos', 'elecciones', 'electoral', 'campana presidencial', 'congreso', 'senado', 'senador', 'senadora', 'partido', 'canciller', 'cancilleria', 'diplomaticos', 'diplomatica', 'relaciones diplomaticas', 'ruptura de relaciones', 'rompe relaciones', 'embajada', 'embajador', 'indulto', 'presos', 'comunismo', 'comunista', 'democracia', 'dictadura', 'oposicion', 'petro', 'de la espriella', 'uribe', 'maduro', 'delcy rodriguez', 'trump', 'homicidio', 'asesinato', 'fiscalia', 'capturado', 'ejecucion', 'patrulla fronteriza', 'inmigracion', 'gaza', 'guerra'];
const _norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const _esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const _reTema = l => new RegExp('(^|[^a-z0-9])(' + l.map(_esc).join('|') + ')(?=$|[^a-z0-9])', 'g');
const TEMAS_RE = Object.fromEntries(Object.entries(TEMAS).map(([k, l]) => [k, _reTema(l)]));
const POLITICA_RE = _reTema(POLITICA);
function puntajes(x) {
  const t = _norm(x.title), s = _norm(x.summary), out = {};
  for (const k in TEMAS_RE) out[k] = ((t.match(TEMAS_RE[k]) || []).length * 2) + (s.match(TEMAS_RE[k]) || []).length;
  out._pol = ((t.match(POLITICA_RE) || []).length * 2) + (s.match(POLITICA_RE) || []).length;
  return out;
}
function clasificar(feed, x) {
  const def = catDeFeed[feed]; if (def === 'social') return ['social'];
  const p = puntajes(x), cats = new Set();
  // Salud solo si la nota habla de salud y no es, sobre todo, política o crimen
  const esSalud = p.salud > 0 && !(p._pol >= 2 && p._pol >= p.salud);
  let best = null; for (const k in p) if (k !== def && k !== '_pol' && (k !== 'salud' || esSalud) && (!best || p[k] > p[best])) best = k;
  if (def === 'salud' && !esSalud) {
    // Los feeds de salud (sobre todo el de BBC) cuelan política y sucesos: van a donde sí encajan, o a ninguna sección.
    return best && p[best] >= 2 ? [best] : [];
  }
  if (def === 'ia' && !(p.ia > 0)) {
    // Los feeds de IA cuelan notas que no tocan el tema: van a donde sí encajan, o a ninguna sección.
    return best && p[best] >= 2 ? [best] : [];
  }
  if (GENERALES.has(feed)) {
    // Un medio general: la nota va al tema que claramente trata; si no, se queda en su sección.
    if (best && p[best] >= 3 && p[best] > (p[def] || 0) && best !== 'geopolitica') cats.add(best);
    else cats.add(def);
  } else {
    // Un feed especializado se respeta, salvo que la nota sea claramente de otro mundo (deportes, farándula, cine).
    if (!(p[def] > 0) && best && p[best] >= 4 && ['deporte', 'farandula', 'cine'].includes(best)) cats.add(best);
    else cats.add(def);
  }
  if (p.ia >= 2 && ['tecnologia', 'ciencia', 'finanzas', 'mundo', 'colombia'].includes(def)) cats.add('ia');
  if (p.geopolitica >= 4 && ['mundo', 'colombia', 'finanzas'].includes(def) && cats.has(def)) cats.add('geopolitica');
  return [...cats];
}

/* ---------- País de la noticia (v36) ----------
   En notas internacionales cuyo título no dice de dónde son, se muestra el país (bandera + nombre).
   Se deduce del texto (nombres de país, ciudades, regiones, gentilicios, algunos líderes e instituciones),
   de la sección del enlace en medios que la traen (Infobae, El País, El Mundo, Europa Press) y del
   encabezado de agencia "Ciudad (País), 12 dic (EFE)". Si hay duda, no se pone nada:
   · nada si la nota tiene que ver con Colombia,
   · nada si el título ya nombra ese país,
   · nada si dos países pesan parecido.
   Pesos: país/ciudad/región 2, gentilicio/persona/institución 1, el doble en el título; sección del enlace 3; agencia 4. */
const PAIS_LISTA = [
  // código, nombre, [nombres del país], [gentilicios], [ciudades y regiones], [personas e instituciones]
  ['CO', 'Colombia', ['colombia'], ['colombian*'], ['bogota', 'medellin', 'cali', 'barranquilla', 'cartagena', 'bucaramanga', 'cucuta', 'pereira', 'manizales', 'santa marta', 'ibague', 'villavicencio', 'monteria', 'neiva', 'sincelejo', 'valledupar', 'popayan', 'tunja', 'riohacha', 'quibdo', 'yopal', 'caucasia', 'antioquia', 'cundinamarca', 'valle del cauca', 'narino', 'boyaca', 'la guajira', 'caqueta', 'putumayo', 'huila', 'tolima', 'quindio', 'risaralda', 'caldas', 'eje cafetero', 'catatumbo'], ['petro', 'de la espriella', 'francia marquez', 'registraduria', 'ecopetrol', 'eln', 'farc', 'clan del golfo', 'casa de narino', 'transmilenio', 'jep', 'invima', 'mindefensa', 'minminas', 'claudia lopez', 'barranquillero', 'barranquillera', 'paisa', 'paisas', 'caleno', 'calena']],
  ['VE', 'Venezuela', ['venezuela'], ['venezolan*'], ['caracas', 'maracaibo', 'barquisimeto', 'zulia', 'tachira'], ['maduro', 'delcy rodriguez', 'maria corina machado', 'edmundo gonzalez', 'chavismo', 'chavista', 'chavistas', 'pdvsa']],
  ['EC', 'Ecuador', ['ecuador'], ['ecuatorian*'], ['quito', 'guayaquil'], ['noboa']],
  ['PE', 'Perú', ['peru'], ['peruan*'], ['lima', 'arequipa', 'cusco', 'cuzco', 'callao'], []],
  ['BR', 'Brasil', ['brasil'], ['brasilen*'], ['sao paulo', 'rio de janeiro', 'brasilia'], ['lula', 'bolsonaro']],
  ['AR', 'Argentina', ['argentina'], ['argentin*'], ['buenos aires', 'mar del plata'], ['milei', 'kicillof', 'kirchner', 'casa rosada']],
  ['CL', 'Chile', ['chile'], ['chilen*'], ['valparaiso', 'antofagasta'], []],
  ['BO', 'Bolivia', ['bolivia'], ['bolivian*'], [], []],
  ['UY', 'Uruguay', ['uruguay'], ['uruguay*'], ['montevideo'], []],
  ['PY', 'Paraguay', ['paraguay'], ['paraguay*'], [], []],
  ['MX', 'México', ['mexico'], ['mexican*'], ['cdmx', 'ciudad de mexico', 'valle de mexico', 'monterrey', 'tijuana', 'cancun', 'acapulco', 'jalisco', 'sinaloa', 'nuevo leon', 'oaxaca', 'chiapas', 'michoacan', 'tamaulipas', 'veracruz', 'baja california', 'quintana roo', 'culiacan'], ['sheinbaum', 'lopez obrador', 'amlo', 'pemex']],
  ['US', 'Estados Unidos', ['estados unidos', 'ee. uu.', 'ee.uu.', 'eeuu', 'ee uu'], ['estadounidense', 'estadounidenses', 'norteamerican*'], ['washington', 'nueva york', 'new york', 'miami', 'los angeles', 'california', 'texas', 'florida', 'chicago', 'las vegas', 'nueva jersey', 'boston', 'filadelfia', 'atlanta', 'houston', 'arizona', 'luisiana', 'ohio', 'michigan', 'wall street', 'silicon valley'], ['trump', 'casa blanca', 'pentagono', 'fbi', 'jd vance', 'vance', 'marco rubio', 'hegseth', 'epstein', 'patrulla fronteriza']],
  ['CA', 'Canadá', ['canada'], ['canadiense', 'canadienses'], ['toronto', 'ottawa', 'montreal', 'vancouver', 'quebec'], []],
  ['CU', 'Cuba', ['cuba'], ['cuban*'], ['la habana'], []],
  ['DO', 'República Dominicana', ['republica dominicana'], ['dominican*'], ['santo domingo', 'punta cana'], []],
  ['PR', 'Puerto Rico', ['puerto rico'], ['puertorriquen*'], [], []],
  ['PA', 'Panamá', ['panama'], ['panamen*'], [], []],
  ['CR', 'Costa Rica', ['costa rica'], ['costarricense', 'costarricenses'], [], []],
  ['NI', 'Nicaragua', ['nicaragua'], ['nicaraguense', 'nicaraguenses'], ['managua'], []],
  ['SV', 'El Salvador', ['el salvador'], ['salvadoren*'], ['san salvador'], ['bukele']],
  ['HN', 'Honduras', ['honduras'], ['honduren*'], ['tegucigalpa', 'san pedro sula'], []],
  ['GT', 'Guatemala', ['guatemala'], ['guatemaltec*'], [], []],
  ['HT', 'Haití', ['haiti'], ['haitian*'], ['puerto principe'], []],
  ['ES', 'España', ['espana'], ['espanola', 'espanolas', 'espanoles'], ['madrid', 'barcelona', 'sevilla', 'malaga', 'bilbao', 'zaragoza', 'alicante', 'valladolid', 'cadiz', 'murcia', 'cataluna', 'catalunya', 'andalucia', 'galicia', 'pais vasco', 'euskadi', 'extremadura', 'asturias', 'cantabria', 'navarra', 'aragon', 'canarias', 'tenerife', 'gran canaria', 'baleares', 'mallorca', 'ibiza', 'castilla y leon', 'castilla-la mancha', 'comunidad valenciana', 'comunitat valenciana', 'ceuta', 'melilla'], ['catalana', 'catalanes', 'catalanas', 'puigdemont', 'feijoo', 'pedro sanchez', 'psoe', 'pp', 'vox', 'abascal', 'ayuso', 'moncloa', 'generalitat', 'parlament', 'govern', 'congreso de los diputados', 'junta electoral central', 'guardia civil', 'guardias civiles', 'mossos', 'felipe vi']],
  ['PT', 'Portugal', ['portugal'], ['portuguesa', 'portuguesas', 'portugueses'], ['lisboa', 'oporto'], []],
  ['FR', 'Francia', ['francia'], ['francesa', 'francesas', 'franceses'], ['paris', 'marsella', 'lyon', 'niza', 'burdeos', 'toulouse'], ['macron']],
  ['DE', 'Alemania', ['alemania'], ['alemana', 'alemanas', 'alemanes'], ['berlin', 'munich', 'hamburgo', 'frankfurt', 'francfort'], ['merz', 'bundestag']],
  ['IT', 'Italia', ['italia'], ['italiana', 'italianas', 'italianos'], ['roma', 'milan', 'napoles', 'venecia', 'turin', 'sicilia'], ['meloni']],
  ['GB', 'Reino Unido', ['reino unido', 'gran bretana', 'inglaterra', 'escocia', 'gales', 'irlanda del norte'], ['britanic*', 'ingleses', 'escoces', 'escocesa', 'escoceses'], ['londres', 'manchester', 'birmingham', 'edimburgo'], ['starmer', 'downing street']],
  ['IE', 'Irlanda', ['irlanda'], ['irlandesa', 'irlandeses'], ['dublin'], []],
  ['NL', 'Países Bajos', ['paises bajos', 'holanda'], ['neerlandesa', 'neerlandeses', 'holandesa', 'holandeses'], ['amsterdam', 'rotterdam'], []],
  ['BE', 'Bélgica', ['belgica'], ['belga', 'belgas'], ['amberes'], []],
  ['CH', 'Suiza', ['suiza'], ['suizo', 'suizos', 'suizas'], ['ginebra', 'zurich', 'berna', 'davos'], []],
  ['AT', 'Austria', ['austria'], ['austriac*'], ['viena'], []],
  ['SE', 'Suecia', ['suecia'], ['suec*'], ['estocolmo'], []],
  ['NO', 'Noruega', ['noruega'], ['noruego', 'noruegos', 'noruegas'], ['oslo'], []],
  ['DK', 'Dinamarca', ['dinamarca'], ['danesa', 'daneses'], ['copenhague'], []],
  ['FI', 'Finlandia', ['finlandia'], ['finlandesa', 'finlandeses'], ['helsinki'], []],
  ['PL', 'Polonia', ['polonia'], ['polac*'], ['varsovia', 'cracovia'], []],
  ['UA', 'Ucrania', ['ucrania'], ['ucranian*'], ['kiev', 'kyiv', 'jarkov', 'odesa', 'zaporiyia', 'donbas', 'donetsk', 'lugansk', 'leopolis'], ['zelenski', 'zelensky']],
  ['RU', 'Rusia', ['rusia'], ['rus*'], ['moscu', 'san petersburgo', 'siberia'], ['putin', 'kremlin', 'lavrov']],
  ['BY', 'Bielorrusia', ['bielorrusia'], ['bielorrus*'], ['minsk'], ['lukashenko']],
  ['GR', 'Grecia', ['grecia'], ['grieg*'], ['atenas'], []],
  ['TR', 'Turquía', ['turquia'], ['turc*'], ['estambul', 'ankara'], ['erdogan']],
  ['RS', 'Serbia', ['serbia'], ['serbi*'], ['belgrado'], []],
  ['HU', 'Hungría', ['hungria'], ['hungar*'], ['budapest'], ['orban']],
  ['RO', 'Rumania', ['rumania'], ['rumana', 'rumanos', 'rumanas'], ['bucarest'], []],
  ['CZ', 'Chequia', ['chequia', 'republica checa'], [], ['praga'], []],
  ['IL', 'Israel', ['israel'], ['israeli', 'israelies'], ['tel aviv', 'haifa'], ['netanyahu', 'eisenkot']],
  ['PS', 'Palestina', ['palestina'], ['palestin*'], ['gaza', 'franja de gaza', 'cisjordania', 'ramala'], []],
  ['LB', 'Líbano', ['libano'], ['libanesa', 'libaneses'], ['beirut'], ['hezbola']],
  ['SY', 'Siria', ['siria'], ['siri*'], ['damasco', 'alepo'], []],
  ['IQ', 'Irak', ['irak'], ['iraqui', 'iraquies'], ['bagdad'], []],
  ['IR', 'Irán', ['iran'], ['irani', 'iranies'], ['teheran'], ['jamenei']],
  ['SA', 'Arabia Saudita', ['arabia saudita', 'arabia saudi'], ['saudi', 'saudies'], ['riad', 'la meca'], ['bin salman']],
  ['AE', 'Emiratos Árabes', ['emiratos arabes unidos', 'emiratos arabes', 'emiratos'], ['emirati', 'emiraties'], ['dubai', 'abu dabi'], []],
  ['QA', 'Catar', ['catar', 'qatar'], ['catari', 'cataries'], ['doha'], []],
  ['YE', 'Yemen', ['yemen'], ['yemeni', 'yemenies'], [], ['huties']],
  ['EG', 'Egipto', ['egipto'], ['egipci*'], ['el cairo'], []],
  ['AF', 'Afganistán', ['afganistan'], ['afgan*'], ['kabul'], ['talibanes']],
  ['PK', 'Pakistán', ['pakistan'], ['pakistani', 'paquistani', 'pakistanies', 'paquistanies'], ['islamabad', 'karachi'], []],
  ['IN', 'India', ['india'], [], ['nueva delhi', 'bombay', 'mumbai', 'bangalore'], ['modi']],
  ['CN', 'China', ['china'], ['chinos', 'chinas', 'chino'], ['pekin', 'beijing', 'shanghai', 'shenzhen', 'hong kong', 'wuhan'], ['xi jinping']],
  ['TW', 'Taiwán', ['taiwan'], ['taiwanesa', 'taiwaneses'], ['taipei'], []],
  ['JP', 'Japón', ['japon'], ['japones', 'japonesa', 'japoneses', 'japonesas'], ['tokio', 'osaka', 'kioto', 'hiroshima'], []],
  ['KR', 'Corea del Sur', ['corea del sur'], ['surcorean*'], ['seul'], []],
  ['KP', 'Corea del Norte', ['corea del norte'], ['norcorean*'], ['pionyang'], ['kim jong un', 'kim jong-un']],
  ['VN', 'Vietnam', ['vietnam'], ['vietnamita', 'vietnamitas'], ['hanoi'], []],
  ['TH', 'Tailandia', ['tailandia'], ['tailandesa', 'tailandeses'], ['bangkok'], []],
  ['PH', 'Filipinas', ['filipinas'], ['filipin*'], ['manila'], []],
  ['ID', 'Indonesia', ['indonesia'], ['indonesi*'], ['yakarta', 'bali'], []],
  ['AU', 'Australia', ['australia'], ['australian*'], ['melbourne', 'canberra'], []],
  ['NZ', 'Nueva Zelanda', ['nueva zelanda'], ['neozelandesa', 'neozelandeses'], [], []],
  ['ZA', 'Sudáfrica', ['sudafrica'], ['sudafrican*'], ['johannesburgo', 'ciudad del cabo', 'pretoria'], []],
  ['NG', 'Nigeria', ['nigeria'], ['nigerian*'], [], []],
  ['KE', 'Kenia', ['kenia'], ['kenian*'], ['nairobi'], []],
  ['MA', 'Marruecos', ['marruecos'], ['marroqui', 'marroquies'], ['rabat', 'casablanca'], []],
  ['DZ', 'Argelia', ['argelia'], ['argelin*'], ['argel'], []],
  ['ET', 'Etiopía', ['etiopia'], ['etiope', 'etiopes'], ['adis abeba'], []],
  ['SS', 'Sudán del Sur', ['sudan del sur'], [], ['juba'], []],
  ['CD', 'RD Congo', ['republica democratica del congo', 'rdc'], ['congoles', 'congolena', 'congolenos', 'congolenas'], ['kinshasa', 'goma'], []],
  ['SD', 'Sudán', ['sudan'], [], ['jartum'], []],
  ['VA', 'Vaticano', ['vaticano', 'ciudad del vaticano'], [], [], ['papa leon', 'santa sede']],
];
// Secciones del enlace que dicen el país (medios con ediciones por país)
const PAIS_URL = [
  [/\/\/(www\.)?infobae\.com\/(america\/)?colombia\//, 'CO'], [/\/\/(www\.)?infobae\.com\/(america\/)?mexico\//, 'MX'], [/\/\/(www\.)?infobae\.com\/(america\/)?peru\//, 'PE'],
  [/\/\/(www\.)?infobae\.com\/(america\/)?venezuela\//, 'VE'], [/\/\/(www\.)?infobae\.com\/estados-unidos\//, 'US'], [/\/\/(www\.)?infobae\.com\/espana\//, 'ES'],
  // v149: más secciones con país (Infobae Centroamérica y Caribe, medios nacionales de Argentina, Chile, México, Ecuador, El Tiempo y France 24)
  [/\/\/(www\.)?infobae\.com\/(america\/)?(el-salvador)\//, 'SV'], [/\/\/(www\.)?infobae\.com\/(america\/)?cuba\//, 'CU'], [/\/\/(www\.)?infobae\.com\/(america\/)?honduras\//, 'HN'],
  [/\/\/(www\.)?infobae\.com\/(america\/)?nicaragua\//, 'NI'], [/\/\/(www\.)?infobae\.com\/(america\/)?guatemala\//, 'GT'], [/\/\/(www\.)?infobae\.com\/(america\/)?republica-dominicana\//, 'DO'],
  [/\/\/(www\.)?infobae\.com\/(america\/)?(costa-rica)\//, 'CR'], [/\/\/(www\.)?infobae\.com\/(america\/)?panama\//, 'PA'], [/\/\/(www\.)?infobae\.com\/(america\/)?(chile)\//, 'CL'],
  [/\/\/(www\.)?infobae\.com\/(america\/)?(argentina)\//, 'AR'], [/\/\/(www\.)?infobae\.com\/(america\/)?(ecuador)\//, 'EC'], [/\/\/(www\.)?infobae\.com\/(america\/)?(bolivia)\//, 'BO'],
  [/\/\/(www\.)?infobae\.com\/(america\/)?(uruguay)\//, 'UY'], [/\/\/(www\.)?infobae\.com\/(america\/)?(paraguay)\//, 'PY'],
  [/\/\/(www\.)?clarin\.com\/estados-unidos\//, 'US'], [/\/\/(www\.)?clarin\.com\/(politica|economia|sociedad|policiales|ciudades|buenos-aires|rural|fama)\//, 'AR'],
  [/\/\/(www\.)?lanacion\.com\.ar\/(politica|economia|sociedad|seguridad|buenos-aires|campo|espectaculos)\//, 'AR'],
  [/\/\/(www\.)?latercera\.com\/(nacional|politica|pulso|la-tercera-pm|que-pasa)\//, 'CL'],
  [/\/\/(www\.)?eluniversal\.com\.mx\/(nacion|metropoli|estados|cartera|politica|seguridad)\//, 'MX'],
  [/\/\/(www\.)?eluniverso\.com\/(comunidad|guayaquil|politica|noticias\/(politica|ecuador|economia|seguridad|informes))\//, 'EC'],
  [/\/\/(www\.)?eltiempo\.com\/mundo\/venezuela\//, 'VE'], [/\/\/(www\.)?eltiempo\.com\/mundo\/mexico\//, 'MX'],
  [/\/\/(www\.)?france24\.com\/es\/francia\//, 'FR'],
  [/\/\/(www\.)?infobae\.com\/(politica|sociedad|economia|teleshow)\//, 'AR'],
  [/\/\/elpais\.com\/espana\//, 'ES'], [/\/\/elpais\.com\/mexico\//, 'MX'], [/\/\/elpais\.com\/argentina\//, 'AR'], [/\/\/elpais\.com\/chile\//, 'CL'], [/\/\/elpais\.com\/(america-)?colombia\//, 'CO'],
  [/\/\/(www\.)?elmundo\.es\/(espana|madrid|cataluna|andalucia|comunidad-valenciana|baleares|castilla-leon|pais-vasco|galicia)\//, 'ES'],
  [/\/\/(www\.)?europapress\.es\/(nacional|catalunya|andalucia|madrid|comunitat-valenciana|galicia|euskadi|aragon|asturias|cantabria|castilla-lamancha|castilla-y-leon|extremadura|islas-canarias|illes-balears|murcia|navarra|la-rioja|ceuta|melilla)\//, 'ES'],
];
const PAIS_INFO = {}, PAIS_TERM = {};
(() => {
  const forms = t => t.endsWith('*') ? ['o', 'a', 'os', 'as'].map(s => t.slice(0, -1) + s) : [t];
  for (const [c, n, nm, dm, lu, pe] of PAIS_LISTA) {
    PAIS_INFO[c] = n;
    // [país, peso, ¿nombra el país?] — si el término ya existe (por ejemplo, "china" como país), gana el primero
    const pon = (l, w, nombra) => l.flatMap(forms).forEach(t => { const k = _norm(t); if (!PAIS_TERM[k]) PAIS_TERM[k] = [c, w, nombra]; });
    pon(nm, 2, 1); pon(dm, 1, 1); pon(lu, 2, 0); pon(pe, 1, 0);
  }
})();
const PAIS_RE = new RegExp('(^|[^a-z0-9])(' + Object.keys(PAIS_TERM).sort((a, b) => b.length - a.length).map(_esc).join('|') + ')(?=$|[^a-z0-9])', 'g');
const PAIS_AGENCIA = /\(([a-z .-]{3,30})\),? \d{1,2} (ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z.]* \((efe|afp|ap|europa press|reuters|xinhua|dpa|ansa|sputnik|prensa latina|anadolu)\)/;
// Banderas con emoji; Windows no las dibuja (salen dos letras), allá va solo el nombre
const PAIS_BANDERA = !/Windows/.test(navigator.userAgent);
const banderaDe = c => String.fromCodePoint(...[...c].map(l => 0x1F1E6 + l.charCodeAt(0) - 65));
// v149: medios de un solo país. Su nota local casi nunca dice el país ("sube el colectivo", "el Gobierno anunció"):
// si habla de gobierno, justicia, economía o vida de ciudad y no nombra otro país, va la bandera del medio (pesa como
// un país nombrado en el resumen, así que cualquier país dicho en el texto le gana o lo empata y entonces no sale nada).
const PAIS_MEDIO = { lanacion: 'AR', clarin: 'AR', latercera: 'CL', universalmx: 'MX', eluniverso: 'EC', elmundo: 'ES', europapress: 'ES' };
const PAIS_LOCAL = /(^|[^a-z])(gobierno|ministr[oa]s?|ministerio|alcald|intendent|gobernador|provincia|municipi|policia|fiscal|jue(z|za|ces)|tribunal|senado|senador|diputad|congreso|camara de|elecciones|tarifa|inflacion|salario|presidente|presidenta|oposicion|reforma|corte suprema|hospital|colectivo|subte|metro de|bono|jubilad|pension|impuesto|aguinaldo|sindicato|paro|huelga|carabineros|gendarmeria|boletin oficial)/;
// Frases que nombran un país sin hablar de él (la montaña rusa de un parque no es Rusia)
const PAIS_NO = /(montanas? rusas?|ruleta rusa|ensaladilla rusa|ladilla rusa|tortilla (de patatas|espanola)|gripe espanola|french fries|tostadas? francesas?|llave inglesa|pan frances|beso frances|nueva inglaterra|nuevo mexico|emily en paris|el paso)/g;
function paisDe(x) {
  const t = _norm(x.title).replace(PAIS_NO, ' '), s = _norm(x.summary).replace(PAIS_NO, ' '), sc = {}, enRes = {}, apoyo = {};
  const suma = (c, w) => { sc[c] = (sc[c] || 0) + w; };
  for (const m of t.matchAll(PAIS_RE)) { const [c, w] = PAIS_TERM[m[2]]; suma(c, w * 2); apoyo[c] = 1; }
  for (const m of s.matchAll(PAIS_RE)) { const [c, w] = PAIS_TERM[m[2]]; suma(c, w); enRes[c] = (enRes[c] || 0) + w; }
  const ag = PAIS_AGENCIA.exec(s); if (ag) { const e = PAIS_TERM[ag[1].trim()]; if (e && e[2]) { suma(e[0], 4); apoyo[e[0]] = 1; } }
  for (const [re, c] of PAIS_URL) if (re.test(x.link || '')) { suma(c, 3); apoyo[c] = 1; break; }
  if ((sc.CO || 0) >= 2) return null;   // tiene que ver con Colombia: no hace falta
  // Medio de un solo país con nota local (en un medio colombiano: el Gobierno, la Andi… sin decir Colombia) → país del medio
  const pm = PAIS_MEDIO[x.feed] || (MEDIOS_COL.has(x.feed) ? 'CO' : ''); if (pm && PAIS_LOCAL.test(t + ' ' + s) && (pm === 'CO' || !Object.keys(apoyo).some(c => c !== pm))) { suma(pm, pm === 'CO' ? 3 : 2); apoyo[pm] = 1; }
  const orden = Object.entries(sc).sort((a, b) => b[1] - a[1]);
  if (orden.length && orden[0][0] === 'CO') return null;
  // v149: un país nombrado una sola vez y solo en el resumen no basta (p. ej. "estados de EE. UU." con México de pasada)
  const firme = ([c, v]) => v >= 2 && (apoyo[c] || (enRes[c] || 0) >= 3);
  if (!orden.length || !firme(orden[0])) return null;
  // v149: la bandera sale aunque el título nombre el país (antes se omitía y muchas notas quedaban sin bandera)
  if (!orden[1] || orden[1][1] * 2 <= orden[0][1]) return orden[0][0];
  // Dos países que pesan parecido (EE. UU. y Cuba, Israel y Gaza): las dos banderas, si no hay un tercero cerca
  if (orden[1][0] !== 'CO' && firme(orden[1]) && !(orden[2] && orden[2][1] * 2 > orden[1][1])) return orden[0][0] + '|' + orden[1][0];
  return null;
}
const paisHtml = (x, sep) => {
  const cs = String(x.pais || '').split('|').filter(c => PAIS_INFO[c]); if (!cs.length) return '';   // v149: puede traer dos países
  return `<span class="pais" title="${cs.length > 1 ? 'Países' : 'País'} de la noticia">${PAIS_BANDERA ? `<i aria-hidden="true">${cs.map(banderaDe).join('')}</i>` : ''}${esc(cs.map(c => PAIS_INFO[c]).join(' y '))}</span>${sep || ''}`;
};

/* ---------- Mazo de tarjetas reutilizable (inicio y deportes) ----------
   Deslizar a la izquierda → siguiente noticia. Deslizar a la derecha → la anterior. */
// Fotos que no cargan: algunos medios bloquean que sus imágenes se vean en otros sitios. Se respeta: esas notas no van en tarjetas.
const FOTO_MAL = (() => { const d = store.get('fotoMal2', {}), lim = Date.now() - 2 * 864e5; for (const h in d) if (d[h] < lim) delete d[h]; return d; })();
const FOTO_ERR = {};
const hostDe = u => { try { return new URL(u).host; } catch { return ''; } };
const fotoOk = u => !!u && !FOTO_MAL[hostDe(u)];
function fotoFalla(u) {
  const h = hostDe(u); if (!h || FOTO_MAL[h] || sinSenal()) return;
  const f = FOTO_ERR[h] || (FOTO_ERR[h] = new Set()); f.add(u); if (f.size < 2) return;   // un fallo suelto (señal débil) no marca al medio
  FOTO_MAL[h] = Date.now(); store.set('fotoMal2', FOTO_MAL); metrica('foto_mal:' + h.replace(/^www\./, '').slice(0, 30));
  try { if (mazoIni.pos < 3) mazoIni.cargar(); } catch (e) { fallo(e); }   // si la tarjeta visible quedó sin foto, se rearma el mazo
}
function probarFotos() {   // una foto de prueba por medio, apenas llegan las noticias
  const por = {}; todasNotas.forEach(x => { const h = hostDe(x.image); if (h && !FOTO_MAL[h] && !por[h]) por[h] = x.image; });
  Object.values(por).forEach(u => { const i = new Image(); i.onerror = () => fotoFalla(u); i.src = u; });
}
// Respaldo de foto de una noticia (mazo, titulares, portada): logo del medio, o su sigla, y su nombre sobre el color de la sección.
function siglaMedio(t) { const w = String(t || '').replace(/['’]s\b/gi, '').replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(p => p && !/^(en|de|del|y)$/i.test(p)); if (!w.length) return '·'; if (/^[\p{Lu}\p{N}]{2,4}$/u.test(w[0])) return w[0]; return (w[0][0] + (w[1] ? w[1][0] : w[0][1] || '')).toUpperCase(); }
function capaMedio(x, c, mini) {
  const d = dominio(x.link), fav = d && d !== 'news.google.com' ? favUrl(x.link) : '';
  return `<span class="fd-capa${mini ? ' mini' : ''}" style="--c:${c || '#2dd4bf'}"><i class="fd-marca"><b class="fd-sig">${esc(siglaMedio(x.src))}${fav ? `<img src="${esc(fav)}" alt="" loading="lazy" referrerpolicy="no-referrer" onload="if(this.naturalWidth>16)this.classList.add('ok');else this.remove()" onerror="this.remove()">` : ''}</b>${mini ? '' : `<em>${esc(x.src || '')}</em>`}</i></span>`;
}
const _prec = new Set();
function precargar(u) { if (!u || _prec.has(u) || _prec.size > 300) return; _prec.add(u); const i = new Image(); i.decoding = 'async'; i.onerror = () => fotoFalla(u); i.src = u; }
function crearMazo({ el, cont, bPrev, bNext, bGuar, bAbrir, lista, nombre, clave, siguiente }) {
  const M = { items: [], pos: 0 };
  let volando = false, tocado = false;
  const tarj = (x, k) => {
    const tag = x._tag ? `<span class="tarj-tag${x._tag === 'Lo último' ? ' ult' : ''}">${esc(x._tag)}</span>` : '';
    // v122: debajo de la foto siempre va la marca del medio (logo y nombre); si no hay foto o no carga, queda esa capa limpia.
    const img = `<div class="tarj-img">${capaMedio(x, COLCAT[x.cat])}${fotoOk(x.image) ? `<img class="tarj-foto" src="${esc(x.image)}" alt="" decoding="async" fetchpriority="${k === 0 ? 'high' : 'low'}" onerror="this.remove();fotoFalla('${esc(x.image).replace(/'/g, '%27')}')">` : ''}<span class="tarj-cat">${esc(nomCat(x.cat))}</span>${tag}</div>`;
    return `<article class="tarj" data-k="${k}">${img}<div class="tarj-txt"><div class="tarj-meta">${paisHtml(x, ' · ')}${esc(x.src)}${x.date ? ` · <span class="hace">${esc(hace(x.date))}</span>` : ''}</div><h3>${esc(x.title)}</h3>${x.summary ? `<p>${esc(x.summary)}</p>` : ''}</div>
      <span class="sello s-ant">‹ ANTERIOR</span><span class="sello s-sig">SIGUIENTE ›</span></article>`;
  };
  const marcaGuar = () => {
    const x = M.items[M.pos], on = !!(x && esGuardada(x));
    if (bGuar) { bGuar.classList.toggle('on', on); bGuar.innerHTML = on ? IC.guardado : IC.guardar; bGuar.setAttribute('aria-label', on ? 'Quitar de guardadas' : 'Guardar para después'); }
    if (bPrev) bPrev.disabled = M.pos <= 0;
  };
  const contador = () => { if (cont) cont.textContent = M.items.length ? `${Math.min(M.pos + 1, M.items.length)} / ${M.items.length}` : '—'; marcaGuar(); };
  M.pintar = (entra) => {
    if (!noti) { el.innerHTML = '<div class="skel" style="position:absolute;inset:0;border-radius:22px"></div>'; if (cont) cont.textContent = '—'; return; }
    const rest = M.items.slice(M.pos, M.pos + 3);
    if (!rest.length) {
      const sg = M.items.length && siguiente ? siguiente() : null;
      el.innerHTML = `<div class="mazo-vacio"><h3>${M.items.length ? 'Estás al día' : noti ? 'Sin noticias por ahora' : 'Cargando noticias…'}</h3><p>${M.items.length ? `Ya pasaste todas las noticias de ${esc(nombre())}.` : noti ? 'Estamos reintentando solos. En un momento aparecen.' : 'Un momento.'}</p>
        ${sg ? `<button class="btn pri mv-sig" data-sig>Seguir con ${esc(sg.n)} <span aria-hidden="true">→</span></button><small class="mv-ay">o desliza hacia la izquierda</small>` : ''}
        ${M.items.length ? '<button class="link-b" data-rever>Volver a la primera noticia</button>' : ''}</div>`;
      const r = el.querySelector('[data-rever]'); if (r) r.onclick = () => { M.pos = 0; M.pintar(); };
      const b = el.querySelector('[data-sig]'); if (b) b.onclick = () => sg.ir();
      if (sg) { const v = el.querySelector('.mazo-vacio'); let x0 = null;
        v.addEventListener('pointerdown', e => { x0 = e.clientX; });
        v.addEventListener('pointerup', e => { if (x0 != null && e.clientX - x0 < -60) sg.ir(); x0 = null; }); }
      contador(); return;
    }
    el.innerHTML = rest.map((x, i) => tarj(x, i)).reverse().join('');
    M.items.slice(M.pos, M.pos + 5).forEach(x => precargar(x.image));
    const top = el.querySelector('.tarj[data-k="0"]');
    if (entra) { top.classList.add('entra'); requestAnimationFrame(() => requestAnimationFrame(() => top.classList.remove('entra'))); }
    activar(top); contador(); pista();
  };
  M.cargar = () => {
    const todos = lista(), conFoto = todos.filter(x => fotoOk(x.image)), items = conFoto.length >= 4 ? conFoto : todos;   // las tarjetas van con foto que sí carga
    const nuevas = items.filter(x => !vistas[x.link]), viejas = items.filter(x => vistas[x.link]);
    M.items = [...nuevas, ...viejas]; M.pos = 0; M.pintar();
  };
  M.sig = (dy = 0) => {
    const top = el.querySelector('.tarj[data-k="0"]'); if (!top || volando) return;
    volando = true; tocado = true;
    const x = M.items[M.pos]; vistas[x.link] = Date.now(); store.set('vistas', vistas);
    top.style.transition = 'transform .4s cubic-bezier(.4,0,1,1), opacity .4s';
    top.style.transform = `translate(${-(top.offsetWidth * 1.4 + 60)}px, ${dy * 0.3 - 20}px) rotate(-22deg)`; top.style.opacity = '0';
    setTimeout(() => {
      top.remove(); M.pos++;
      $$('.tarj', el).forEach(t => { t.dataset.k = +t.dataset.k - 1; });
      const nueva = M.items[M.pos + 2]; precargar((M.items[M.pos + 4] || {}).image);
      if (nueva) { el.insertAdjacentHTML('afterbegin', tarj(nueva, 2)); const t = el.querySelector('.tarj[data-k="2"]'); t.style.opacity = '0'; requestAnimationFrame(() => { t.style.opacity = ''; }); }
      volando = false;
      if (M.pos >= M.items.length) M.pintar(); else { activar(el.querySelector('.tarj[data-k="0"]')); contador(); }
    }, 280);
  };
  M.ant = () => {
    if (volando) return;
    tocado = true;
    if (M.pos <= 0) { const top = el.querySelector('.tarj[data-k="0"]'); if (top) { top.classList.add('tope'); setTimeout(() => top.classList.remove('tope'), 420); } toast('Esta es la primera noticia'); return; }
    M.pos--; M.pintar(true);
  };
  function activar(top) {
    if (!top) return;
    const sA = top.querySelector('.sello.s-ant'), sS = top.querySelector('.sello.s-sig');
    let x0 = null, y0, dx = 0, dy = 0, modo = null, t0, pid;
    top.addEventListener('pointerdown', e => { if (e.button > 0) return; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; modo = null; t0 = Date.now(); pid = e.pointerId; top.classList.remove('pista'); });
    top.addEventListener('pointermove', e => {
      if (x0 === null || e.pointerId !== pid) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      if (!modo) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.1) { modo = 'h'; try { top.setPointerCapture(pid); } catch (e) { fallo(e); } top.classList.add('arrastre'); }
        else if (Math.abs(dy) > 10) modo = 'v';
      }
      if (modo === 'h') {
        const lim = dx > 0 && M.pos === 0 ? dx * 0.35 : dx;   // resistencia si no hay anterior
        top.style.transform = `translate(${lim}px, ${dy * 0.12}px) rotate(${lim / 20}deg)`;
        sS.style.opacity = Math.max(0, Math.min(1, -dx / 90)); sA.style.opacity = M.pos > 0 ? Math.max(0, Math.min(1, dx / 90)) : 0;
      }
    });
    const fin = e => {
      if (x0 === null) return;
      const dt = Date.now() - t0, w = top.offsetWidth;
      if (modo === 'h') {
        top.classList.remove('arrastre');
        const pasa = Math.abs(dx) > w * 0.26 || Math.abs(dx) / dt > 0.55;
        if (pasa && dx < 0) M.sig(dy);
        else { top.style.transform = ''; sA.style.opacity = sS.style.opacity = 0; if (pasa && dx > 0) M.ant(); }
      } else if (!modo && e.type === 'pointerup' && dt < 400) abrirLector(M.items[M.pos], M.items, M.pos);
      x0 = null; modo = null;
    };
    top.addEventListener('pointerup', fin);
    top.addEventListener('pointercancel', () => { if (modo === 'h') { top.classList.remove('arrastre'); top.style.transform = ''; sA.style.opacity = sS.style.opacity = 0; } x0 = null; modo = null; });
  }
  // Pista animada: la tarjeta "se asoma" hacia la izquierda para enseñar el gesto (una vez por sesión, y otra si no se ha tocado)
  let pistas = 0, tPista;
  function pista() {
    clearTimeout(tPista);
    let yaSesion = false; try { yaSesion = sessionStorage.getItem('portal:pista:' + clave) === '2'; } catch (e) { fallo(e); }
    if (tocado || yaSesion || pistas >= 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    tPista = setTimeout(() => {
      const top = el.querySelector('.tarj[data-k="0"]'); if (!top || tocado) return;
      const r = el.getBoundingClientRect(), bv = document.getElementById('bienv'); if (r.bottom < 60 || r.top > innerHeight - 60 || (bv && !bv.hidden) || document.querySelector('.hoja.on')) { tPista = setTimeout(pista, 1500); return; }
      pistas++; try { sessionStorage.setItem('portal:pista:' + clave, String(pistas)); } catch (e) { fallo(e); }
      top.classList.remove('pista'); void top.offsetWidth; top.classList.add('pista');
      setTimeout(() => top.classList.remove('pista'), 2000);
      if (pistas < 2) pista();
    }, pistas ? 9000 : 1400);
  }
  if (bNext) bNext.onclick = () => { if (M.pos >= M.items.length && siguiente) { const sg = siguiente(); if (sg) return sg.ir(); } M.sig(); };
  if (bPrev) bPrev.onclick = () => M.ant();
  if (bAbrir) bAbrir.onclick = () => { const x = M.items[M.pos]; if (x) abrirLector(x, M.items, M.pos); };
  if (bGuar) bGuar.onclick = () => { const x = M.items[M.pos]; if (!x) return; alternarGuardada(x); tocado = true; marcaGuar(); };
  return M;
}

let mazoDep = null;
const mazoIni = crearMazo({ el: $('#mazo'), cont: $('#nCont'), bPrev: $('#nPrev'), bNext: $('#nNext'), bGuar: $('#nGuar'), bAbrir: $('#nAbrir'),
  lista: () => itemsCat(catActual), nombre: () => nomCat(catActual), clave: 'ini',
  siguiente: () => { const v = CATS.filter(c => !c.oculta && itemsCat(c.id).length), i = v.findIndex(c => c.id === catActual), c = v[(i + 1) % v.length];
    return c && c.id !== catActual ? { n: c.n, ir: () => { metrica('cat_siguiente'); elegirCat(c.id); } } : null; } });
function elegirCat(id) {
  if (catActual !== 'destacadas') verCat(catActual);
  catActual = id; store.set('cat', id); verCat(id);
  $$('#cats button').forEach(x => x.classList.toggle('on', x.dataset.c === id));
  const b = $(`#cats button[data-c="${id}"]`); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  armarCola(); marcarNuevas();
}
function armarCola() { mazoIni.cargar(); try { marcarNuevas(); } catch (e) { fallo(e); } }
function pintarMazo() { mazoIni.pintar(); }
$('#nTodos').onclick = () => abrirTitulares(catActual === 'destacadas' ? 'todas' : catActual);
// ---------- Guardados (v133): noticias, películas y series, y libros, en una sola hoja con pestañas ----------
const totalGuardados = () => guardadas.length + misPelis.length + misLibros.length + misRecetas.length;
// v134: el botón de la portada, el marcador de arriba (en todas las secciones) y la fila de Social siempre a la vista, con el total.
function pintarBtnGuardadas() {
  const n = totalGuardados(), b = $('#nGuardadas'); if (b) { b.querySelector('b').textContent = n || ''; b.hidden = false; }
  const t = $('#tGuar'); if (t) { t.classList.toggle('hay', !!n); t.setAttribute('aria-label', n ? 'Guardados: ' + n : 'Guardados'); }
  const cnt = { noticias: guardadas.length, pelis: misPelis.length, libros: misLibros.length, recetas: misRecetas.length };
  $$('[data-gua]').forEach(x => { const k = x.querySelector('b'); if (k) k.textContent = cnt[x.dataset.gua] || ''; });
}
function abrirGuardadas(tab) {
  if (typeof tab !== 'string') tab = '';
  metrica('guardadas' + (tab ? ':' + tab : ''));
  abrirHoja('Guardados', c => {
    let t = tab || (guardadas.length ? 'noticias' : misPelis.length ? 'pelis' : misLibros.length ? 'libros' : misRecetas.length ? 'recetas' : 'noticias');
    c.innerHTML = '<div class="cats gt-tabs" role="tablist"></div><div class="gt-c"></div>';
    const tabs = c.querySelector('.gt-tabs'), cont = c.querySelector('.gt-c');
    const pinta = () => {
      tabs.innerHTML = [['noticias', 'Noticias', guardadas.length], ['pelis', 'Películas y series', misPelis.length], ['libros', 'Libros', misLibros.length], ['recetas', 'Recetas', misRecetas.length]]
        .map(([id, n, k]) => `<button data-gt="${id}" role="tab" class="${id === t ? 'on' : ''}">${n}${k ? ` <b>${k}</b>` : ''}</button>`).join('');
      try { (t === 'pelis' ? guPelis : t === 'libros' ? guLibros : t === 'recetas' ? guRecetas : guNoticias)(cont, pinta); } catch (e) { fallo(e); }
      pintarBtnGuardadas();
    };
    tabs.onclick = e => { const b = e.target.closest('[data-gt]'); if (!b || b.dataset.gt === t) return; t = b.dataset.gt; metrica('gu_tab:' + t); pinta(); c.scrollTop = 0; };
    pinta();
  });
}
let guSel = 'todas';
function guNoticias(c, repinta) {
  const lst = guardadas.map(g => ({ ...g, date: g.date ? new Date(g.date) : null, cat: g.cat || 'otra' }));
  const cats = [...lst.reduce((m, x) => m.set(x.cat, (m.get(x.cat) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
  if (guSel !== 'todas' && !cats.some(([k]) => k === guSel)) guSel = 'todas';
  const sel = guSel, ver = lst.filter(x => sel === 'todas' || x.cat === sel);
  const cuando = x => { const d = Date.now() - (x.g || 0); return !x.g ? 'Antes' : d < 864e5 ? 'Hoy' : d < 7 * 864e5 ? 'Esta semana' : d < 31 * 864e5 ? 'Este mes' : 'Antes'; };
  let grupo = '', html = '';
  for (const x of ver) { const gq = cuando(x); if (gq !== grupo) { grupo = gq; html += `<div class="tl-sec"><h4>${gq}</h4></div>`; }
    html += `<article class="gu" data-l="${esc(x.link)}">${imgNota(x, 'gu-i')}<div class="gu-t"><span class="cat" style="--c:${COLCAT[x.cat] || 'var(--accent)'}">${esc(nomCat(x.cat) || 'Otras')}</span><b>${esc(x.title)}</b><small>${esc(x.src)}${x.date ? ' · ' + esc(hace(x.date)) : ''}</small></div><button class="gu-x" aria-label="Quitar de guardadas">×</button></article>`; }
  c.innerHTML = !lst.length ? `<div class="tl-vacio">${IC.guardar}<b>Aún no guardas noticias</b><span>Toca el marcador en cualquier noticia (o desliza la tarjeta a la derecha) y aparecerá aquí, ordenada por tema.</span></div>`
    : `<div class="cats gu-cats"><button data-c="todas" class="${sel === 'todas' ? 'on' : ''}">Todas <b>${lst.length}</b></button>${cats.map(([k, n]) => `<button data-c="${k}" class="${sel === k ? 'on' : ''}" style="--c:${COLCAT[k] || 'var(--accent)'}">${esc(nomCat(k) || 'Otras')} <b>${n}</b></button>`).join('')}</div>
      <div class="gu-l">${html}</div><p class="leyenda-c">Se guardan en este navegador (hasta 150). Las más viejas pueden dejar de abrir si el medio retira la nota.</p>`;
  c.querySelectorAll('.gu-cats [data-c]').forEach(b => b.onclick = () => { guSel = b.dataset.c; guNoticias(c, repinta); });
  c.querySelectorAll('.gu').forEach(a => a.onclick = e => {
    const x = guardadas.find(g => g.link === a.dataset.l); if (!x) return;
    if (e.target.closest('.gu-x')) { alternarGuardada(x); repinta(); return; }
    const lista = ver.map(v => guardadas.find(g => g.link === v.link)).filter(Boolean).map(g => ({ ...g, date: g.date ? new Date(g.date) : null }));
    abrirLector(lista.find(g => g.link === x.link), lista, lista.findIndex(g => g.link === x.link));
  });
}
{ const b = $('#nGuardadas'); if (b) b.onclick = () => abrirGuardadas(); }   // v147: el botón junto a Titulares se quitó (Guardados está en el encabezado)
$('#tGuar').onclick = () => { metrica('guar_arriba'); abrirGuardadas(); };
pintarBtnGuardadas();
/* ---------- Lector y lista de titulares (v4) ---------- */
let leidas = store.get('leidas', {});
(() => { const lim = Date.now() - 10 * 864e5; for (const k in leidas) if (leidas[k] < lim) delete leidas[k]; store.set('leidas', leidas); })();
const marcarLeida = x => { leidas[x.link] = Date.now(); store.set('leidas', leidas); };
const esGuardada = x => guardadas.some(z => z.link === x.link);
function alternarGuardada(x) {
  const ya = esGuardada(x);
  guardadas = ya ? guardadas.filter(z => z.link !== x.link) : [{ ...x, g: Date.now() }, ...guardadas].slice(0, 150);
  store.set('guardadas', guardadas); toast(ya ? 'Quitada de guardadas' : 'Guardada · la encuentras en "Guardados"'); try { pintarBtnGuardadas(); } catch (e) { fallo(e); }
  return !ya;
}
const COLCAT = { colombia: '#ff9a5c', mundo: '#5cc8ff', deporte: '#ff4757', farandula: '#ff7eb6', cine: '#b89cff', tecnologia: '#9aa8ff', ia: '#34e0b4', ciencia: '#22d3ee', salud: '#7be495', finanzas: '#2dd4bf', geopolitica: '#a3aec2' };
const dominio = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const favUrl = u => { const d = dominio(u); return d ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=64` : ''; };
const normTxt = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function imgNota(x, clase) {
  const ph = capaMedio(x, COLCAT[x.cat], !/^(th|tg)-img$/.test(clase));   // v122: marca del medio en vez de dos letras de la sección
  if (!fotoOk(x.image)) return `<div class="${clase} sin">${ph}</div>`;
  return `<div class="${clase}">${ph}<img loading="lazy" decoding="async" alt="" src="${esc(x.image)}" onload="this.classList.add('ok')" onerror="this.remove()"></div>`;
}
const metaNota = (x, nuevo) => `${paisHtml(x, '<span>·</span>')}<span class="fuente"><img alt="" src="${esc(favUrl(x.link))}" onerror="this.remove()">${esc(x.src)}</span>${x.date ? `<span>·</span><span class="hace">${esc(hace(x.date))}</span>` : ''}${nuevo ? '<i class="nuevo">Nuevo</i>' : ''}`;

function otrosMedios(x) {
  const g = grupoDe.get(x.link); if (!g) return '';
  const vistos = new Set([x.src]), otros = g.items.filter(y => y.link !== x.link && !vistos.has(y.src) && vistos.add(y.src)).slice(0, 5);
  if (!otros.length) return '';
  otrosMedios.l = otros;
  return `<div class="om"><div class="lbl"><span>Cómo lo cuentan otros medios</span><span class="faint">${plural(otros.length, 'medio')}</span></div>
    ${otros.map((y, i) => `<button class="om-i" data-om="${i}"><span class="fuente"><img alt="" src="${esc(favUrl(y.link))}" onerror="this.remove()">${esc(y.src)}</span><b>${esc(y.title)}</b>${y.summary ? `<small>${esc(recorta(y.summary, 170))}</small>` : ''}</button>`).join('')}</div>`;
}
// "Lo clave": 2–3 frases tomadas de los resúmenes que publican los medios sobre la misma noticia,
// priorizando las que repiten los datos del titular y las que aportan algo nuevo. Sin IA ni costo; cita la fuente de cada frase.
function loClave(x) {
  const g = grupoDe.get(x.link), fuentes = [x, ...((g && g.items) || []).filter(y => y.link !== x.link)];
  const vistos = new Set(), frases = [];
  for (const y of fuentes) {
    if (vistos.has(y.src) || !y.summary) continue; vistos.add(y.src);
    String(y.summary).replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡"“])/).forEach(f => { f = f.trim(); if (f.length > 50 && f.length < 260 && !/^(lea|lee|siga|suscr|haga clic|vea|mira)\b/i.test(f)) frases.push({ f, src: y.src }); });
  }
  if (frases.length < 2 || vistos.size < 2) return '';
  const tit = fichas(x.title), cuenta = new Map();
  frases.forEach(o => { o.k = fichas(o.f); o.k.forEach(w => cuenta.set(w, (cuenta.get(w) || 0) + 1)); });
  frases.forEach((o, i) => { let p = 0; o.k.forEach(w => { if (tit.has(w)) p += 2; if (cuenta.get(w) > 1) p += 1; if (/^\d/.test(w)) p += 1; }); o.p = p / Math.sqrt(o.k.size || 1) - i * 0.01; });
  const elegidas = [];
  for (const o of frases.sort((a, b) => b.p - a.p)) {
    if (elegidas.length >= 3) break;
    if (elegidas.some(e => { let c = 0; o.k.forEach(w => { if (e.k.has(w)) c++; }); return c / Math.min(o.k.size, e.k.size || 1) > 0.5; })) continue;
    elegidas.push(o);
  }
  if (elegidas.length < 2) return '';
  return `<div class="clave"><div class="lbl"><span>Lo clave</span><span class="faint">de ${plural(vistos.size, 'medio')}</span></div><ul>${elegidas.map(o => `<li>${esc(o.f)} <small>${esc(o.src)}</small></li>`).join('')}</ul></div>`;
}
// Texto más largo de la nota. v129: el servidor da hasta 1.500 caracteres (la entrada) de lo que el medio publica en su feed
// (noticias.php?ext=medio), con subtítulos ("## ") y viñetas ("• "). Si el feed del medio solo trae dos líneas, pide la
// entrada de la nota a noticias.php?nota=enlace (el servidor la lee una vez de la página y la guarda para todos).
// Lo leído queda en el teléfono para verlo sin señal.
const extLector = (() => {
  store.del('extNotas');   // v129: copias viejas con el texto largo (hasta 3.500); las nuevas van en extNotas2
  let mem = store.get('extNotas2', {}); const pedidos = new Map();
  const guardar = (link, t) => { mem[link] = [Date.now(), t]; const ks = Object.keys(mem); if (ks.length > 60) ks.sort((a, b) => mem[a][0] - mem[b][0]).slice(0, ks.length - 60).forEach(k => delete mem[k]); try { store.set('extNotas2', mem); } catch (e) { fallo(e); } };
  const yaEsta = x => (mem[x.link] || [])[1] || '';
  const puede = x => x.feed && FEEDS[x.feed] && location.protocol.startsWith('http');
  async function pedir(x) {
    if (yaEsta(x)) return yaEsta(x);
    if (!puede(x)) return '';
    let p = pedidos.get(x.feed);
    if (!p || Date.now() - p.t > 5 * 60e3) { p = { t: Date.now(), pr: getJSON('noticias.php?ext=' + encodeURIComponent(x.feed), 8000).then(j => (j && j.x) || {}).catch(() => { pedidos.delete(x.feed); return {}; }) }; pedidos.set(x.feed, p); }
    const t = (await p.pr)[x.link] || ''; if (t) guardar(x.link, t); return t;
  }
  // Entrada de la nota desde su página (solo medios con feed corto; no los que llegan vía Google Noticias).
  async function pagina(x) {
    if (!puede(x) || FEEDS[x.feed].u === 'gn') return '';
    try { const j = await getJSON('noticias.php?nota=' + encodeURIComponent(x.link) + '&f=' + encodeURIComponent(x.feed), 14000); const t = (j && j.t) || ''; if (t) guardar(x.link, t); return t; } catch { return ''; }
  }
  // Párrafos muy largos (copias viejas) se parten en frases para que se lean mejor.
  const partir = q => { q = q.replace(/([a-záéíóúñ]{2}[.!?])(?=[A-ZÁÉÍÓÚÑ][a-záéíóúñ])/g, '$1 ').replace(/(?<=[.!?…»”"])\s*\((?:[^().]{35,220})\)\s*(?=[A-ZÁÉÍÓÚÑ¿¡«"“])/g, ' '); if (q.length <= 650) return [q]; const out = []; let cur = ''; for (const f of q.split(/(?<=[.!?…»”"])\s+(?=[«"“¿¡A-ZÁÉÍÓÚÑ0-9])/)) { if (cur && cur.length >= 280 && (cur + ' ' + f).length > 460) { out.push(cur); cur = f; } else cur = cur ? cur + ' ' + f : f; } if (cur) { if (out.length && cur.length < 120) out[out.length - 1] += ' ' + cur; else out.push(cur); } return out; };
  const html = t => {
    const bl = String(t).split(/\n{2,}/).map(q => q.trim()).filter(Boolean); let h = '', ul = [];
    const cerrar = () => { if (ul.length) { h += `<ul class="l-lista">${ul.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`; ul = []; } };
    for (const q of bl) {
      if (q.startsWith('• ')) { ul.push(q.slice(2)); continue; }
      cerrar();
      if (q.startsWith('## ')) h += `<h3 class="l-sub">${esc(q.slice(3))}</h3>`;
      else h += partir(q).map(r => `<p>${esc(r)}</p>`).join('');
    }
    cerrar(); return h;
  };
  return { yaEsta, puede, pedir, pagina, html };
})();
// Palabras de un texto, para el tiempo de lectura y para no repetir la entrada si ya está en el cuerpo.
const lxPalabras = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-zñ0-9]{4,}/g) || [];
function lxEntrada(resumen, cuerpo) {
  const r = String(resumen || '').trim(); if (r.length < 60) return '';
  const pr = lxPalabras(r), pc = new Set(lxPalabras(String(cuerpo).slice(0, 1200))); if (!pr.length) return '';
  return pr.filter(w => pc.has(w)).length / pr.length > 0.55 ? '' : r;
}
// Cuerpo del lector: la entrada (el resumen del medio, si no se repite en el texto) y el texto en párrafos.
// Sin texto aún, el resumen y unas líneas de carga mientras llega lo demás.
function lxCuerpo(x, t, carga) {
  const r = String(x.summary || '').trim();
  if (!t) return (r ? `<p class="l-ent">${esc(r)}</p>` : '') + (carga && extLector.puede(x) ? '<div class="l-carga" aria-label="Cargando la nota"><i></i><i></i><i></i></div>' : '');
  const e = lxEntrada(r, t);
  return (e ? `<p class="l-ent">${esc(e)}</p>` : '') + extLector.html(t);
}
function abrirLector(x, lista, idx) {
  metrica('leer:' + (x.cat || 'otra'));
  abrirHoja(x.src, (c, el) => {
    const pinta = (x, i) => {
      marcarLeida(x);
      el.querySelector('.hoja-top h2').textContent = x.src;
      const sig = lista && lista[i + 1];
      c.innerHTML = `<article class="lector">
        ${x.image ? `<div class="img"><img alt="" src="${esc(x.image)}" onload="this.classList.add('ok')" onerror="this.parentNode.remove()"></div>` : ''}
        <div class="meta">${x.cat ? `<span class="cat" style="--c:${COLCAT[x.cat] || 'var(--accent)'}">${esc(nomCat(x.cat))}</span>` : ''}${metaNota(x)}</div>
        <h1>${esc(x.title)}</h1>
        <div class="l-txt">${lxCuerpo(x, extLector.yaEsta(x), true)}</div>
        <div class="acc2"><a class="btn-lg pri" href="${esc(x.link)}" target="_blank" rel="noopener">Leer completa ${IC.flecha}</a>
          <button class="btn-lg ico" id="lGuar" aria-label="Guardar">${esGuardada(x) ? IC.guardado : IC.guardar}</button>
          <button class="btn-lg ico wa" id="lWa" aria-label="Compartir por WhatsApp">${IC_WA}</button>
          <button class="btn-lg ico" id="lComp" aria-label="Compartir en otras apps">${IC.compartir}</button></div>
        <button class="link-b l-hist" id="lHist">Compartir como historia ↗ Instagram, Estados</button>
        <div class="aviso">Resumen publicado por ${esc(x.src)}. La nota completa abre en su sitio.</div>
        ${loClave(x)}
        ${otrosMedios(x)}
        ${sig ? `<button class="sig" id="lSig"><span class="lbl">Siguiente · ${(i + 2)} de ${lista.length}</span>
          <span class="sig-c">${imgNota(sig, 'sig-i')}<span class="sig-t">${esc(sig.title)}</span></span></button>` : ''}
      </article>`;
      $('#lGuar').onclick = () => { $('#lGuar').innerHTML = alternarGuardada(x) ? IC.guardado : IC.guardar; };
      $('#lWa').onclick = () => porWhatsApp(`${x.title}\n${x.link}`);
      $('#lComp').onclick = () => compartirTodo({ titulo: x.title, texto: x.title, url: x.link, origen: 'noticia' });
      $('#lHist').onclick = async () => { const f = await imagenHistoria({ etiqueta: nomCat(x.cat) || 'Noticias', titulo: x.title, pie: x.src, sub: x.date ? hace(x.date) : '' }); compartirTodo({ titulo: x.title, texto: `${x.title}\n${x.link}`, archivo: f, origen: 'historia' }); };
      if (sig) $('#lSig').onclick = () => { pinta(sig, i + 1); c.scrollTop = 0; };
      // Pide el texto largo; si el feed del medio no trae más, la entrada de la nota desde su página; y si aun así es
      // corto, suma el texto más completo de otro medio que cuenta la misma historia, con su crédito.
      pinta.vez = (pinta.vez || 0) + 1; const vez = pinta.vez, txt = c.querySelector('.l-txt'), av = c.querySelector('.lector .aviso');
      (async () => {
        let t = await extLector.pedir(x); const corto = String(x.summary || '').trim();
        if (!t && vez === pinta.vez) t = await extLector.pagina(x);
        const propio = t || corto;
        let mas = '', de = null;
        if (propio.length < 500) {
          const g = grupoDe.get(x.link), cands = ((g && g.items) || []).filter(y => y.link !== x.link && y.src !== x.src);
          for (const y of cands) { const ty = await extLector.pedir(y) || String(y.summary || ''); if (ty.length > Math.max(propio.length + 150, mas.length)) { mas = ty; de = y; } if (mas.length > 900) break; }
        }
        if (vez !== pinta.vez || !txt.isConnected) return;
        if (!t && !mas) { txt.innerHTML = lxCuerpo(x, ''); return; }
        const norm = q => q.toLowerCase().replace(/\W+/g, ' ').trim().slice(0, 60);
        const yaDicho = new Set(String(propio).split(/\n{2,}/).map(norm));
        const masT = mas ? mas.split(/\n{2,}/).filter(q => !yaDicho.has(norm(q))).join('\n\n') : '';
        txt.innerHTML = lxCuerpo(x, t) + (masT ? `<small class="l-de">${propio ? 'Más contexto, según' : 'Así lo cuenta'} ${esc(de.src)}</small>${extLector.html(masT)}` : '');
        const min = Math.max(1, Math.round(lxPalabras(propio + ' ' + masT).length / 150));
        if (av) av.textContent = (masT ? `${propio ? `Resumen de ${x.src}; contexto publicado por ${de.src}` : `Texto publicado por ${de.src}`}. La nota de ${x.src} abre en su sitio.` : `Fragmento publicado por ${x.src}. La nota completa abre en su sitio.`) + (min > 1 ? ` · ${min} min de lectura` : '');
      })();
      const om = otrosMedios.l || []; c.querySelectorAll('.om-i').forEach(b => b.onclick = () => { metrica('otros_medios'); const y = om[+b.dataset.om], k = lista ? lista.indexOf(y) : -1; pinta(y, k >= 0 ? k : i); c.scrollTop = 0; });
    };
    pinta(x, idx || 0);
  });
}

function abrirTitulares(ini) {
  let sel = ini || 'todas', q = '';
  const vistoAntes = store.get('titVisto', 0);
  abrirHoja('Titulares', c => {
    const chips = () => [{ id: 'todas', n: 'Todo' }, { id: 'guardadas', n: 'Guardadas', k: guardadas.length }, ...CATS.filter(x => x.f && !x.oculta)];
    c.innerHTML = `<div class="tl-top"><label class="tl-bus">${IC.buscar}<input type="search" id="tBus" placeholder="Buscar en titulares" autocomplete="off" enterkeyhint="search"></label>
      <div class="tit-cats" id="tcats"></div></div><div id="tlista"></div>`;
    const lista = $('#tlista');
    let actual = [], obs = null;
    const nuevo = x => vistoAntes && x.date && x.date > vistoAntes && !leidas[x.link];
    const fila = (x, i) => `<article class="tr${leidas[x.link] ? ' leida' : ''}" data-i="${i}">
        <div class="tr-tx"><div class="tr-m">${metaNota(x, nuevo(x))}</div><h3>${esc(x.title)}</h3></div>
        ${imgNota(x, 'tr-img')}
        <button class="tr-g${esGuardada(x) ? ' on' : ''}" aria-label="Guardar">${esGuardada(x) ? IC.guardado : IC.guardar}</button></article>`;
    const grande = (x, i) => `<article class="tg${leidas[x.link] ? ' leida' : ''}" data-i="${i}">${imgNota(x, 'tg-img')}
        <div class="tg-tx"><div class="tr-m">${metaNota(x, nuevo(x))}</div><h3>${esc(x.title)}</h3>${x.summary ? `<p>${esc(x.summary)}</p>` : ''}</div></article>`;
    const hero = (x, i) => `<article class="th" data-i="${i}">${imgNota(x, 'th-img')}<div class="th-tx">
        ${x.cat ? `<span class="cat" style="--c:${COLCAT[x.cat] || 'var(--accent)'}">${esc(nomCat(x.cat))}</span>` : ''}
        <h3>${esc(x.title)}</h3><div class="tr-m">${metaNota(x, nuevo(x))}</div></div></article>`;
    const tarjeta = (x, i) => `<article class="tc${leidas[x.link] ? ' leida' : ''}" data-i="${i}">${imgNota(x, 'tc-img')}<h3>${esc(x.title)}</h3><div class="tr-m">${metaNota(x)}</div></article>`;

    const todas = () => { const v = new Set(), l = CATS.filter(x => x.f && !x.oculta).flatMap(x => itemsCat(x.id)).filter(x => !v.has(x.link) && v.add(x.link)); return equilibrar(l, l.length, Math.max(8, Math.ceil(l.length * 0.1)), 45); };   // v132: "Todo" también reparte entre medios
    const base = () => sel === 'guardadas' ? guardadas.map(g => ({ ...g, date: g.date ? new Date(g.date) : null })) : (sel === 'todas' || sel === '__lista') ? todas() : itemsCat(sel);

    const pintaChips = () => {
      $('#tcats').innerHTML = chips().map(x => `<button data-c="${x.id}" class="${x.id === (sel === '__lista' ? 'todas' : sel) ? 'on' : ''}"${x.id !== 'todas' && x.id !== 'guardadas' ? ` style="--c:${COLCAT[x.id]}"` : ''}>${esc(x.n)}${x.k ? ` <b>${x.k}</b>` : ''}</button>`).join('');
    };

    const pinta = () => {
      pintaChips();
      if (obs) { obs.disconnect(); obs = null; }
      lista.scrollTop = 0; c.scrollTop = 0;
      if (!noti && sel !== 'guardadas') { lista.innerHTML = Array.from({ length: 6 }, () => '<div class="tr"><span class="skel" style="height:62px;grid-column:1/-1"></span></div>').join(''); return; }
      let items = base();
      if (q) { const n = normTxt(q); items = items.filter(x => normTxt(x.title + ' ' + x.summary + ' ' + x.src).includes(n)); }
      actual = items;
      if (!items.length) {
        lista.innerHTML = `<div class="tl-vacio">${sel === 'guardadas' && !q ? `${IC.guardar}<b>Aún no guardas nada</b><span>Desliza una tarjeta a la derecha o toca el marcador de cualquier titular.</span>` : `<b>Sin resultados</b><span>${q ? 'Prueba con otra palabra o cambia de categoría.' : 'No hay titulares por ahora.'}</span>`}</div>`;
        return;
      }
      // Portada "Todo": destacado + lo último + carruseles por categoría
      if (sel === 'todas' && !q) {
        const conImg = items.findIndex(x => x.image); const h = conImg < 0 ? 0 : conImg;
        let html = hero(items[h], h) + '<div class="tl-sec"><h4>Lo último</h4></div>';
        let n = 0;
        for (let i = 0; i < items.length && n < 6; i++) if (i !== h) { html += fila(items[i], i); n++; }
        CATS.filter(x => x.f && !x.oculta).forEach(cat => {
          const idx = []; items.forEach((x, i) => { if (x.cat === cat.id && idx.length < 8) idx.push(i); });
          if (idx.length < 3) return;
          html += `<div class="tl-sec"><h4><i style="background:${COLCAT[cat.id]}"></i>${esc(cat.n)}</h4><button data-ver="${cat.id}">Ver todo ${IC.flecha}</button></div>
            <div class="tl-carru">${idx.map(i => tarjeta(items[i], i)).join('')}</div>`;
        });
        html += `<button class="tl-todo" data-ver="__lista">Ver los ${items.length} titulares en orden ${IC.flecha}</button>`;
        lista.innerHTML = html;
        return;
      }
      // Lista por categoría / guardadas / búsqueda, en bloques
      const hoyN = diaN(hoy0());
      let hecho = 0, grupo = '';
      const conHero = !q && sel !== 'guardadas' && sel !== '__lista';
      lista.innerHTML = '';
      const tanda = () => {
        let html = '';
        const fin = Math.min(items.length, hecho + 24);
        for (let i = hecho; i < fin; i++) {
          const x = items[i];
          if (i === 0 && conHero && x.image) { html += hero(x, i); continue; }
          const g = !x.date ? 'Sin fecha' : diaN(x.date) === hoyN ? 'Hoy' : diaN(x.date) === hoyN - 1 ? 'Ayer' : cap(fCorta(x.date));
          if (g !== grupo && sel !== 'guardadas') { grupo = g; html += `<div class="tl-sec"><h4>${g}</h4></div>`; }
          html += (i % 7 === 4 && x.image && !q) ? grande(x, i) : fila(x, i);
        }
        hecho = fin;
        lista.insertAdjacentHTML('beforeend', html);
        if (hecho < items.length) {
          const s = document.createElement('div'); s.className = 'tl-mas'; s.textContent = 'Cargando más…'; lista.appendChild(s);
          obs = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { obs.disconnect(); s.remove(); tanda(); } }, { root: c, rootMargin: '600px' });
          obs.observe(s);
        } else if (items.length > 8) lista.insertAdjacentHTML('beforeend', `<div class="tl-fin">Estás al día · ${items.length} titulares</div>`);
      };
      tanda();
    };

    lista.onclick = e => {
      const ver = e.target.closest('[data-ver]');
      if (ver) { sel = ver.dataset.ver; pinta(); centra(); return; }
      const art = e.target.closest('[data-i]'); if (!art) return;
      const x = actual[+art.dataset.i];
      const g = e.target.closest('.tr-g');
      if (g) { const on = alternarGuardada(x); g.classList.toggle('on', on); g.innerHTML = on ? IC.guardado : IC.guardar; pintaChips(); return; }
      art.classList.add('leida');
      abrirLector(x, actual, +art.dataset.i);
    };
    const centra = () => setTimeout(() => { const b = $(`#tcats [data-c="${sel === '__lista' ? 'todas' : sel}"]`); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 30);
    $('#tcats').onclick = e => { const b = e.target.closest('button'); if (b) { sel = b.dataset.c; pinta(); centra(); } };
    let tq; $('#tBus').oninput = e => { clearTimeout(tq); tq = setTimeout(() => { q = e.target.value.trim(); pinta(); }, 160); };
    $('#tBus').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
    pinta(); centra();
    abrirTitulares.repinta = () => { if (!q) pinta(); };
  }, () => { store.set('titVisto', Date.now()); abrirTitulares.repinta = null; });
}

function pintarFinNotis() {
  const it = itemsCat('finanzas').slice(0, 5);
  $('#fNotis').innerHTML = it.length ? it.map((x, i) => `<button class="lm" data-i="${i}"><div><div class="t">${esc(x.title)}</div><div class="m">${esc(x.src)}${x.date ? ' · ' + hace(x.date) : ''}</div></div>${x.image ? `<div class="i" style="background-image:${cssUrl(x.image)}"></div>` : '<div></div>'}</button>`).join('')
    : '<p class="err" style="padding:16px">Sin noticias de finanzas por ahora.</p>';
  $('#fNotis').onclick = e => { const b = e.target.closest('.lm'); if (b) abrirLector(it[+b.dataset.i], it, +b.dataset.i); };
}
$('#fMas').onclick = () => abrirTitulares('finanzas');

