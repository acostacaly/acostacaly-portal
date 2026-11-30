import os
D = os.path.dirname(os.path.abspath(__file__))
v2 = open(os.path.join(D,'base_v2.js')).read(); L = v2.split('\n')
def between(a, b): i = v2.index(a); j = v2.index(b, i); return v2[i:j].rstrip()
seg = {'CIUDADES': open(os.path.join(D,'ciudades_v7.js')).read().rstrip(), 'DATOS': '\n'.join(L[33:85]),
 'FESTIVOS': between('function pascua(y)', '\nfunction renderPuente'), 'ICO': between('const ICO = {', '\nlet ciudad = store.get'),
 'HERR': open(os.path.join(D,'herr_v7.js')).read().rstrip(),
 'JUEGOS': between('function temporizador(', "\n$('#juegoTabs').onclick")}
src = open(os.path.join(D,'app_src.js')).read()
for k, v in seg.items(): m = '/*@@%s@@*/' % k; assert m in src, m; src = src.replace(m, v)
open(os.path.join(D,'..','app.js'), 'w').write(src)
