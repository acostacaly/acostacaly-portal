// Prueba de la bandera del país en las noticias (v146): node src/pruebas/banderas_prueba.js [noticias.json]
// Toma de src/app/ la clasificación por tema y paisDe() tal cual, y los prueba sin navegador.
// Con un noticias.json (la foto que arma el servidor) dice además cuántas notas no colombianas quedan sin bandera.
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const APP = path.join(__dirname, '..', 'app');
const lee = f => fs.readFileSync(path.join(APP, f), 'utf8');
const entre = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert(i >= 0 && j > i, `No encontré «${a}» … «${b}»`); return s.slice(i, j); };
const base = lee('01-base.js'), noti = lee('04-noticias.js'), col = lee('09-compartir-equipo-indicadores.js');
const codigo = [
  entre(base, 'const FEEDS = {', 'const MONEDAS'),
  entre(noti, 'const catDeFeed', '\n') + '\n',
  entre(noti, 'const GENERALES', 'const paisHtml'),
  entre(col, 'const MEDIOS_COL', '\n') + '\n',
].join('\n');
const H = new Function('navigator', codigo + '\nreturn { FEEDS, clasificar, paisDe, MEDIOS_COL, PAIS_INFO, PAIS_RE, PAIS_TERM, _norm };')({ userAgent: 'node' });

const pais = (feed, title, summary = '', link = '') => {
  const x = { title, summary, link, feed, src: (H.FEEDS[feed] || {}).n };
  const c = H.clasificar(feed, x);
  return c.includes('deporte') || (c.includes('colombia') && H.MEDIOS_COL.has(feed)) ? null : H.paisDe(x, feed);
};
let n = 0;
const caso = (nombre, esperado, ...a) => { const r = pais(...a); assert.strictEqual(r, esperado, `${nombre}: esperaba ${esperado} y salió ${r}`); n++; };

// El país sale aunque el título ya lo nombre (antes se omitía y muchas notas quedaban sin bandera)
caso('título que nombra el país', 'MX', 'universalmx', 'Sheinbaum presenta en México su plan de seguridad', 'La presidenta habló desde Palacio Nacional.');
caso('gentilicio en el título', 'VE', 'cnn', 'Opositores venezolanos denuncian nuevas detenciones', '');
// Medio de un país que cuenta algo local sin decir el país: va la bandera del medio
caso('nota local de un medio argentino', 'AR', 'lanacion', 'Aumentan las tarifas del colectivo desde enero', 'El Gobierno oficializó la suba en el Boletín Oficial.');
caso('nota local de un medio chileno', 'CL', 'latercera', 'Gobierno anuncia bono de invierno para 1,5 millones de hogares', '');
// Pero si el texto habla claro de otro país, gana el texto
caso('medio argentino con nota de EE. UU.', 'US', 'lanacion', 'Trump firma un decreto sobre aranceles en la Casa Blanca', 'El presidente de Estados Unidos anunció la medida en Washington.');
caso('medio español con nota de Ucrania', 'UA', 'elmundo', 'Kiev denuncia un ataque masivo con drones', 'Zelenski pidió más defensas aéreas a sus aliados.');
// Lo colombiano no lleva bandera
caso('nota de Colombia en medio internacional', null, 'infobaeam', 'Petro anuncia cambios en su gabinete en Bogotá', 'El presidente de Colombia habló desde la Casa de Nariño.');
caso('medio colombiano en Colombia', null, 'semana', 'Cámara aprueba la ley de rescate fiscal', '');
// Sin señal y medio sin país (BBC, DW, France 24): mejor nada que una bandera inventada
caso('nota sin país en medio internacional', null, 'bbc', 'Por qué dormimos peor cuando hace calor', 'Los científicos explican qué pasa en el cerebro.');
// Dos países que pesan parecido: nada
caso('dos países parejos: las dos banderas', 'FR|DE', 'dw', 'Reunión entre Francia y Alemania sobre defensa', 'París y Berlín discuten el gasto.');
caso('tres países parejos: nada', null, 'elpais', 'México, Brasil y Canadá, un nuevo eje frente a Trump', '');
caso('Colombia y otro país: nada', null, 'eltlatam', 'Turista colombiano herido en un funicular de Valparaíso, Chile', '');
// Un país dicho una sola vez y solo en el resumen no basta
caso('país de pasada en el resumen', null, 'wwwhatia', 'Cuatro estados demandan a nueve empresas de IA', 'La demanda pide frenar modelos que, según los fiscales, ya se usan incluso en México.');
// La sección del enlace dice el país
caso('sección de Infobae', 'SV', 'infobaelat', 'Gobierno anuncia nuevo plan de becas universitarias', '', 'https://www.infobae.com/el-salvador/2026/12/19/plan-becas/');
caso('sección nacional de un medio chileno', 'CL', 'latercera', 'Corte rechaza recurso de la empresa sanitaria', '', 'https://www.latercera.com/nacional/noticia/corte-rechaza/');
caso('persona en el título', 'US', 'cnn', 'Vance enfrenta abucheos en un encuentro de jóvenes conservadores', '');
caso('montaña rusa no es Rusia', null, 'eltentret', 'Así es la nueva montaña rusa del parque que alcanza 60 km/h', '');
caso('medio colombiano con nota local sin decir Colombia', null, 'colombneg', 'Gobierno promete proteger al agro tras nuevo acuerdo comercial con EE. UU.', '');
caso('medio colombiano con nota de otro país', 'VE', 'eltmundo', 'Gobierno de Venezuela anuncia nuevas medidas económicas', 'El chavismo presentó el plan en Caracas.');
caso('medio español con nota de otro país no suma España', 'UA', 'elmundo', 'El general Zaluzhny, rival de Zelenski, dimite como embajador', 'El Gobierno de Kiev no autorizó la salida.');
console.log(`✓ banderas: ${n} casos`);

if (process.argv[2]) {
  const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), por = {}, sin = [], con = []; let t = 0, si = 0;
  for (const k in d.feeds) { if (!H.FEEDS[k]) continue;
    for (const r of d.feeds[k]) {
      const x = { title: r.title, summary: r.summary || '', link: r.link, feed: k, src: H.FEEDS[k].n }, c = H.clasificar(k, x);
      if (!c.length || c.includes('deporte') || c.includes('social') || (c.includes('colombia') && H.MEDIOS_COL.has(k))) continue;
      const p = H.paisDe(x, k), f = por[k] || (por[k] = [0, 0]); t++; f[0]++; if (p) { si++; f[1]++; con.push([p, x]); } else sin.push(x);
      if (process.env.VER && x.title.includes(process.env.VER)) console.log('VER', p, x.link, [...H._norm(x.title + ' | ' + x.summary).matchAll(H.PAIS_RE)].map(m => m[2] + '>' + H.PAIS_TERM[m[2]][0]).join(', '));
      if (p === 'CO') console.log('¿CO?', k, x.title.slice(0, 90));
    }
  }
  console.log(`no colombianas: ${t} · con bandera: ${si} (${Math.round(si / t * 100)} %)`);
  console.log(Object.entries(por).sort((a, b) => (b[1][0] - b[1][1]) - (a[1][0] - a[1][1])).slice(0, 25).map(([k, v]) => `${k} ${v[1]}/${v[0]}`).join(' · '));
  const m = +(process.argv[3] || 0);
  for (const [p, x] of con.sort(() => Math.random() - .5).slice(0, +(process.argv[4] || 0))) console.log(' +', p, x.feed, '|', x.title.slice(0, 100));
  for (const x of sin.sort(() => Math.random() - .5).slice(0, m)) console.log(' -', x.feed, '|', x.title.slice(0, 100));
}
