"""Arma app.js y juegos.js en la raíz del repo. Minifica con terser si está instalado (npm i terser)."""
import os, shutil, subprocess, json
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(D)
v2 = open(os.path.join(D, 'base_v2.js')).read(); L = v2.split('\n')
def between(a, b): i = v2.index(a); j = v2.index(b, i); return v2[i:j].rstrip()
seg = {'CIUDADES': open(os.path.join(D, 'ciudades_v7.js')).read().rstrip(), 'DATOS': '\n'.join(L[33:85]),
 'FESTIVOS': between('function pascua(y)', '\nfunction renderPuente'), 'ICO': between('const ICO = {', '\nlet ciudad = store.get'),
 'HERR': open(os.path.join(D, 'herr_v7.js')).read().rstrip()}
# v131: el código de la app está partido por secciones en src/app/NN-nombre.js; se unen en orden (mismo resultado que el
# app_src.js de antes: todo sigue en un solo ámbito global, así que el orden de los archivos importa).
APP = os.path.join(D, 'app')
src = ''.join(open(os.path.join(APP, f)).read() for f in sorted(os.listdir(APP)) if f.endswith('.js'))
for k, v in seg.items(): m = '/*@@%s@@*/' % k; assert m in src, m; src = src.replace(m, v)
# escritorio_src.js: ratón y teclado en el computador (va al final de app.js, dentro de su propia función).
src += '\n' + open(os.path.join(D, 'escritorio_src.js')).read()
# juegos.js = los juegos + la liga en línea (apodo, retos por enlace, ranking), en ese orden.
out = {'app.js': src, 'juegos.js': open(os.path.join(D, 'juegos_src.js')).read() + open(os.path.join(D, 'liga_src.js')).read()}
terser = shutil.which('terser') or next((p for p in [os.path.join(R, 'node_modules/.bin/terser'), '/home/claude/node_modules/.bin/terser'] if os.path.exists(p)), None)
for name, code in out.items():
    dest = os.path.join(R, name); open(dest, 'w').write(code)
    if terser: subprocess.run([terser, dest, '-c', 'passes=2', '-m', '-o', dest], check=True)
# ajedrez/ajedrez.js = chess.js (reglas en el teléfono) + dibujo de las piezas + el juego. Se carga solo al abrir el ajedrez.
V = os.path.join(D, 'vendor'); os.makedirs(os.path.join(R, 'ajedrez'), exist_ok=True)
piezas = open(os.path.join(V, 'piezas.svg')).read().split('\n', 1)[1].replace('\n', '')
chessjs = open(os.path.join(V, 'chess.js')).read()
aj = ('/*! Piezas: Wikimedia Commons (Cburnett, Rfc1394), CC BY-SA 3.0, adaptadas por shaack/cm-chessboard. Motor: Stockfish (GPL-3.0), ver /ajedrez/LEEME.txt */\n'
      'const AJ_CHESS = (() => { const exports = {}, module = { exports };\n' + chessjs + '\nreturn exports.Chess; })();\n'
      'const AJ_PIEZAS = ' + json.dumps(piezas) + ';\n' + open(os.path.join(D, 'ajedrez_src.js')).read())
dest = os.path.join(R, 'ajedrez', 'ajedrez.js'); open(dest, 'w').write(aj)
if terser: subprocess.run([terser, dest, '-c', 'passes=2', '-m', '--comments', 'some', '-o', dest], check=True)
# juegos.js se publica sin minificar (así está en el repo); app.js y ajedrez.js van minificados.
open(os.path.join(R, 'juegos.js'), 'w').write(out['juegos.js'])
print('ok', {n: os.path.getsize(os.path.join(R, n)) for n in list(out) + ['ajedrez/ajedrez.js']}, 'minificado' if terser else 'sin minificar')
