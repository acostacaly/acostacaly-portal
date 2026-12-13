"""Arma app.js y juegos.js en la raíz del repo. Minifica con terser si está instalado (npm i terser)."""
import os, shutil, subprocess
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(D)
v2 = open(os.path.join(D, 'base_v2.js')).read(); L = v2.split('\n')
def between(a, b): i = v2.index(a); j = v2.index(b, i); return v2[i:j].rstrip()
seg = {'CIUDADES': open(os.path.join(D, 'ciudades_v7.js')).read().rstrip(), 'DATOS': '\n'.join(L[33:85]),
 'FESTIVOS': between('function pascua(y)', '\nfunction renderPuente'), 'ICO': between('const ICO = {', '\nlet ciudad = store.get'),
 'HERR': open(os.path.join(D, 'herr_v7.js')).read().rstrip()}
src = open(os.path.join(D, 'app_src.js')).read()
for k, v in seg.items(): m = '/*@@%s@@*/' % k; assert m in src, m; src = src.replace(m, v)
# juegos.js = los juegos + la liga en línea (apodo, retos por enlace, ranking), en ese orden.
out = {'app.js': src, 'juegos.js': open(os.path.join(D, 'juegos_src.js')).read() + open(os.path.join(D, 'liga_src.js')).read()}
terser = shutil.which('terser') or next((p for p in [os.path.join(R, 'node_modules/.bin/terser'), '/home/claude/node_modules/.bin/terser'] if os.path.exists(p)), None)
for name, code in out.items():
    dest = os.path.join(R, name); open(dest, 'w').write(code)
    if terser: subprocess.run([terser, dest, '-c', 'passes=2', '-m', '-o', dest], check=True)
print('ok', {n: os.path.getsize(os.path.join(R, n)) for n in out}, 'minificado' if terser else 'sin minificar')
