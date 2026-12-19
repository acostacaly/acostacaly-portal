// Revisión antes de publicar (v128). Correr SIEMPRE antes de unir a main, porque unir a main publica al instante:
//   cd src && npm install   (una vez)
//   node src/pruebas/revisar.js
// Falla (código 1) si encuentra algo que rompería la app en los teléfonos:
//   1. números de versión que no cuadran (index.html, sw.js y VER de src/app/)
//   2. errores de sintaxis en los JS publicados y en los PHP
//   3. nombres globales repetidos entre app.js y juegos.js (comparten ámbito: un const repetido rompe Juegos)
//   4. errores al arrancar la app y al pasar por cada sección, en un navegador simulado (jsdom), con y sin red
//   5. las pruebas propias (src/pruebas/*_prueba.js)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const R = path.join(__dirname, '..', '..'), S = path.join(R, 'src');
const leer = f => fs.readFileSync(path.join(R, f), 'utf8');
const req = m => { try { return require(m); } catch { return require(path.join(S, 'node_modules', m)); } };
let malos = 0;
const ok = m => console.log('  ✓ ' + m), mal = m => { console.log('  ✗ ' + m); malos++; };
const paso = (t, fn) => { console.log(t); try { return fn(); } catch (e) { mal(String(e && e.message || e).split('\n')[0]); } };

paso('1. Versiones', () => {
  const vIdx = (leer('index.html').match(/app\.js\?v=(\d+)/) || [])[1];
  const sw = leer('sw.js'), vSw = (sw.match(/const V = 'hoy-v(\d+)'/) || [])[1];
  const vSh = [...sw.matchAll(/\/(?:app|juegos)\.js\?v=(\d+)/g)].map(m => m[1]);
  const app = fs.readdirSync(path.join(S, 'app')).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(S, 'app', f), 'utf8')).join('');
  const vVer = (app.match(/const VER = (\d+);/) || [])[1];
  const todas = [vIdx, vSw, vVer, ...vSh];
  if (todas.every(v => v && v === vIdx)) ok('todas en v' + vIdx); else mal(`no cuadran: index ${vIdx}, sw ${vSw}, SHELL ${vSh.join('/')}, VER ${vVer}`);
});

paso('2. Sintaxis', () => {
  for (const f of ['app.js', 'juegos.js', 'sw.js', 'ajedrez/ajedrez.js']) {
    try { execFileSync(process.execPath, ['--check', path.join(R, f)], { stdio: 'pipe' }); ok(f); } catch (e) { mal(f + ': ' + String(e.stderr).split('\n').slice(0, 5).join(' ')); }
  }
  let php = true; try { execFileSync('php', ['-v'], { stdio: 'pipe' }); } catch { php = false; }
  if (!php) { console.log('  (sin php en esta máquina: se saltan los .php)'); return; }
  const phps = [];
  (function walk(d) { for (const x of fs.readdirSync(d, { withFileTypes: true })) { if (/^(\.git|node_modules|cache)$/.test(x.name)) continue; const p = path.join(d, x.name); if (x.isDirectory()) walk(p); else if (x.name.endsWith('.php')) phps.push(p); } })(R);
  for (const p of phps) { try { execFileSync('php', ['-l', p], { stdio: 'pipe' }); } catch (e) { mal(path.relative(R, p) + ': ' + String(e.stdout || e.stderr).trim()); } }
  ok(phps.length + ' archivos PHP revisados');
});

paso('3. Nombres globales app.js / juegos.js / ajedrez.js', () => {
  const acorn = req('acorn');
  const tops = f => {
    const ast = acorn.parse(leer(f), { ecmaVersion: 'latest', sourceType: 'script' }), lex = new Set(), fun = new Set();
    const nombres = (p, out) => { if (!p) return; if (p.type === 'Identifier') out.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => nombres(q.value || q.argument, out)); else if (p.type === 'ArrayPattern') p.elements.forEach(q => nombres(q, out)); else if (p.type === 'AssignmentPattern') nombres(p.left, out); else if (p.type === 'RestElement') nombres(p.argument, out); };
    for (const n of ast.body) {
      if (n.type === 'VariableDeclaration') for (const d of n.declarations) { const o = []; nombres(d.id, o); o.forEach(x => (n.kind === 'var' ? fun : lex).add(x)); }
      else if (n.type === 'ClassDeclaration') lex.add(n.id.name);
      else if (n.type === 'FunctionDeclaration') fun.add(n.id.name);
    }
    return { lex, fun };
  };
  // app.js, juegos.js y ajedrez/ajedrez.js se cargan como scripts en la misma página: comparten los nombres globales.
  const arch = ['app.js', 'juegos.js', 'ajedrez/ajedrez.js'], t = arch.map(tops);
  let hubo = false;
  for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
    const a = t[i], b = t[j];
    const choques = [...b.lex].filter(x => a.lex.has(x) || a.fun.has(x)).concat([...b.fun].filter(x => a.lex.has(x)));
    if (choques.length) { mal(`repetidos entre ${arch[i]} y ${arch[j]}: ` + choques.join(', ')); hubo = true; }
  }
  if (!hubo) ok('sin choques entre ' + arch.join(', '));
});

const p4 = paso('4. Arranque en navegador simulado', () => {
  const { JSDOM, VirtualConsole } = req('jsdom');
  const app = leer('app.js'), juegos = leer('juegos.js'), ajedrez = leer('ajedrez/ajedrez.js');
  const html = leer('index.html').replace(/<link[^>]+fonts\.googleapis[^>]+>/g, '')
    .replace(/<script src="app\.js[^"]*"[^>]*><\/script>/, () => '<script>' + app.split('</script').join('<\\/script') + '</script>');
  const correr = (nombre, conRed) => new Promise(fin => {
    const errores = [], vc = new VirtualConsole();
    vc.on('jsdomError', e => errores.push(String(e.message).slice(0, 200) + (e.detail ? ' · ' + String(e.detail.message || e.detail).slice(0, 200) : '')));
    const dom = new JSDOM(html, { url: 'https://acostacaly.com/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
      // Con red: respuestas vacías pero válidas (la app debe aguantarlas). Sin red: todo falla (como sin señal).
      w.fetch = async () => conRed ? { ok: true, status: 200, json: async () => ({}), text: async () => '' } : Promise.reject(new TypeError('Failed to fetch'));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.scrollTo = () => {}; w.HTMLElement.prototype.scrollTo = function () {}; w.HTMLElement.prototype.scrollIntoView = function () {};
      w.navigator.sendBeacon = () => true;
      w.addEventListener('unhandledrejection', e => errores.push('promesa sin atrapar: ' + String(e.reason && (e.reason.message || e.reason)).slice(0, 200)));
    } });
    const w = dom.window;
    setTimeout(() => {
      for (const id of ['p-finanzas', 'p-deportes', 'p-social', 'p-hoy', 'p-juegos', 'p-noticias']) { try { const b = w.document.querySelector(`#menu button[data-ir="${id}"]`); b && b.click(); } catch (e) { errores.push(id + ': ' + e.message); } }
      for (const [n, codigo] of [['juegos.js', juegos], ['ajedrez.js', ajedrez]]) { try { const sc = w.document.createElement('script'); sc.textContent = codigo; w.document.head.appendChild(sc); } catch (e) { errores.push(n + ': ' + e.message); } }
      setTimeout(() => {
        if (!w.__appOk) errores.push('la app no terminó de arrancar (__appOk)');
        // v131: sin señal, el arranque no debe tener errores atrapados (antes se escondían: p. ej. el resumen del día
        // fallaba siempre en el primer segundo). Con respuestas vacías sí puede haberlos, porque los datos no tienen forma.
        if (!conRed) { try { for (const x of w.eval('[...MET.erVistos]')) errores.push('error atrapado: ' + String(x).split('|')[0]); } catch (e) { errores.push('no pude leer los errores atrapados: ' + e.message); } }
        if (errores.length) mal(nombre + ': ' + [...new Set(errores)].slice(0, 6).join(' | ')); else ok(nombre);
        w.close(); fin();
      }, 1500);
    }, 2500);
  });
  return correr('con respuestas vacías', true).then(() => correr('sin señal', false));
});

Promise.resolve(p4).catch(e => mal(String(e))).then(() => {
  console.log('5. Pruebas propias');
  for (const f of fs.readdirSync(__dirname).filter(f => /_prueba\.js$/.test(f))) {
    try { execFileSync(process.execPath, [path.join(__dirname, f)], { stdio: 'pipe' }); ok(f); } catch (e) { mal(f + ': ' + String(e.stderr || e.stdout).split('\n').slice(0, 4).join(' ')); }
  }
  console.log(malos ? `\n✗ ${malos} problema(s): NO publicar todavía.` : '\n✓ Todo bien: se puede publicar.');
  process.exit(malos ? 1 : 0);
});
