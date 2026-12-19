// Prueba de la regla del "en vivo" (v126): node src/pruebas/vivo_prueba.js
// Toma la regla tal cual de los archivos de src/app/ (entre "vivo:regla" y "vivo:fin") y la prueba sola, sin navegador.
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const APP = path.join(__dirname, '..', 'app');   // v131: la app está partida por secciones en src/app/
const src = fs.readdirSync(APP).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(APP, f), 'utf8')).join('');
const i = src.indexOf('/* vivo:regla'), j = src.indexOf('/* vivo:fin */');
assert(i >= 0 && j > i, 'No encontré el bloque vivo:regla … vivo:fin en src/app/');
const { vivoSano } = new Function(src.slice(i, j) + '\nreturn { vivoSano };')();

const H = 36e5, M = 60e3;
const ahora = Date.parse('2026-12-18T22:57:00Z');
const partido = (inicio, st = 'in') => ({ id: '1', f: new Date(inicio).toISOString(), st, det: "90'+3'", min: "90'+3'" });
let n = 0;
const caso = (nombre, p, tDato, dep, esperado) => {
  const r = vivoSano(p, tDato, dep, ahora);
  assert.strictEqual(r.st, esperado, `${nombre}: esperaba ${esperado} y salió ${r.st}`);
  n++;
};

// El caso del 18 de dic: Bayern-Bremen empezó 19:30 UTC; el teléfono lo guardó en vivo a las 20:50 y a las 22:57 lo seguía mostrando.
caso('dato viejo de un partido que ya debió terminar', partido(Date.parse('2026-12-18T19:30:00Z')), Date.parse('2026-12-18T20:50:00Z'), 'futbol', 'post');
caso('sin hora del dato cuenta como viejo', partido(ahora - 2.5 * H), 0, 'futbol', 'post');
caso('la fuente sigue diciendo en vivo pasadas 3 horas', partido(ahora - 3.2 * H), ahora - M, 'futbol', 'post');
caso('en juego, dato fresco', partido(ahora - 1 * H), ahora - M, 'futbol', 'in');
caso('en juego, dato de hace 20 min pero empezó hace 1 hora', partido(ahora - 1 * H), ahora - 20 * M, 'futbol', 'in');
caso('tiempo extra y penales con dato fresco', partido(ahora - 2.6 * H), ahora - M, 'futbol', 'in');
caso('lo que no ha empezado no cambia', partido(ahora + H, 'pre'), 0, 'futbol', 'pre');
caso('lo terminado no cambia', partido(ahora - 5 * H, 'post'), 0, 'futbol', 'post');
caso('tenis largo con dato fresco sigue en vivo', partido(ahora - 4 * H), ahora - M, 'tenis', 'in');
caso('tenis largo con dato viejo se cierra', partido(ahora - 4 * H), ahora - 40 * M, 'tenis', 'post');
caso('NFL a las 4 horas con dato fresco sigue', partido(ahora - 4 * H), ahora - M, 'nfl', 'in');
caso('Grandes Ligas pasadas 5 horas se cierra', partido(ahora - 5.1 * H), ahora - M, 'mlb', 'post');
caso('deporte sin tope propio usa 4 horas', partido(ahora - 4.2 * H), ahora - M, 'otro', 'post');

const fin = vivoSano(partido(ahora - 3.5 * H), ahora - M, 'futbol', ahora);
assert.strictEqual(fin.det, 'Final'); assert.strictEqual(fin.min, ''); assert.strictEqual(fin.viejo, true);
console.log(`ok: ${n + 1} casos del "en vivo"`);
