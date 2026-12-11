"""Genera festivos/<año>/index.html (página indexable de festivos de Colombia).
Uso: python3 src/festivos_pagina.py 2027
Mismas reglas que festivos() en base_v2.js: Ley 51 de 1983 (Emiliani), Semana Santa y Ley 2578 de 2026."""
import sys, os, json, html
from datetime import date, timedelta as td

DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

def pascua(y):
    a, b, c = y % 19, y // 100, y % 100
    d, e, f = b // 4, b % 4, (b + 8) // 25
    g = (b - f + 1) // 3; h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4; l = (32 + 2 * e + 2 * i - h - k) % 7; m = (a + 11 * h + 22 * l) // 451
    n = h + l - 7 * m + 114
    return date(y, n // 31, n % 31 + 1)

def lunes(d): return d + td(days=(7 - d.weekday()) % 7)

def festivos(y):
    P = pascua(y); F = lambda m, d: date(y, m, d); L = lambda m, d: lunes(F(m, d))
    lista = [  # (fecha, nombre, fecha original si se trasladó)
        (F(1, 1), 'Año Nuevo', None), (L(1, 6), 'Reyes Magos', F(1, 6)), (L(3, 19), 'San José', F(3, 19)),
        (P - td(3), 'Jueves Santo', None), (P - td(2), 'Viernes Santo', None), (F(5, 1), 'Día del Trabajo', None),
        (P + td(43), 'Ascensión del Señor', P + td(39)), (P + td(64), 'Corpus Christi', P + td(60)),
        (P + td(71), 'Sagrado Corazón', P + td(68)), (L(6, 29), 'San Pedro y San Pablo', F(6, 29)),
        (F(7, 20), 'Independencia de Colombia', None), (F(8, 7), 'Batalla de Boyacá', None),
        (L(8, 15), 'Asunción de la Virgen', F(8, 15)), (L(10, 12), 'Día de la Diversidad Étnica y Cultural', F(10, 12)),
        (L(11, 1), 'Todos los Santos', F(11, 1)), (L(11, 11), 'Independencia de Cartagena', F(11, 11)),
        (F(12, 8), 'Inmaculada Concepción', None), (F(12, 25), 'Navidad', None),
    ]
    if y >= 2026: lista.append((L(7, 9), 'Virgen de Chiquinquirá', F(7, 9)))
    return sorted([(d, n, o if o and o != d else None) for d, n, o in lista])

def puentes(y):
    fs = {d for d, _, _ in festivos(y - 1) + festivos(y) + festivos(y + 1)}
    libre = lambda d: d.weekday() >= 5 or d in fs
    out, d = [], date(y, 1, 1)
    while libre(d - td(1)): d -= td(1)
    while d.year <= y:
        if libre(d):
            ini = d
            while libre(d): d += td(1)
            fin = d - td(1); dias = (fin - ini).days + 1
            if dias >= 3 and any(ini <= x <= fin for x in fs) and (ini.year == y or fin.year == y): out.append((ini, fin, dias))
        d += td(1)
    return out

def fecha(d, dia=True, anio=False):
    t = f'{d.day} de {MESES[d.month - 1]}' + (f' de {d.year}' if anio else '')
    return f'{DIAS[d.weekday()]} {t}' if dia else t

def rango(a, b):
    if a.month == b.month: return f'{DIAS[a.weekday()]} {a.day} al {DIAS[b.weekday()]} {b.day} de {MESES[b.month - 1]}'
    return f'{fecha(a)} al {fecha(b)}'

def pagina(y):
    fl, pt = festivos(y), puentes(y)
    url = f'https://acostacaly.com/festivos/{y}/'
    sab = [f for f in fl if f[0].weekday() == 5]; dom = [f for f in fl if f[0].weekday() == 6]
    lunes_n = sum(1 for f in fl if f[0].weekday() == 0)
    titulo = f'Festivos de Colombia {y}: calendario y puentes · Hoy'
    desc = (f'Los {len(fl)} festivos de Colombia en {y} con su fecha, el día en que se descansa por la Ley Emiliani '
            f'y los {len(pt)} puentes del año. Primer festivo: {fecha(fl[0][0])}.')
    def mes_ord(i): return i
    filas, mes = [], None
    for d, n, o in fl:
        if d.month != mes:
            mes = d.month; filas.append(f'<tr class="m"><th colspan="3">{MESES[mes - 1].capitalize()}</th></tr>')
        nota = f'Se pasa del {fecha(o, dia=False)} ({DIAS[o.weekday()]})' if o else ('Cae en sábado' if d.weekday() == 5 else ('Cae en domingo' if d.weekday() == 6 else ''))
        filas.append(f'<tr><td class="d"><b>{d.day}</b> <span>{DIAS[d.weekday()][:3]}</span></td><td>{html.escape(n)}</td><td class="n">{nota}</td></tr>')
    lp = ''.join(f'<li><b>{rango(a, b)}</b> · {n} días</li>' for a, b, n in pt)
    hoy_txt = (f'En {y} Colombia tiene {len(fl)} festivos. {lunes_n} caen o se pasan a lunes, así que dan fin de semana largo'
               + (f'; {len(sab)} cae{"n" if len(sab) > 1 else ""} en sábado ({", ".join(html.escape(n) for _, n, _ in sab)}) y no se pasa{"n" if len(sab) > 1 else ""} a otro día' if sab else '')
               + (f'; {len(dom)} cae en domingo' if dom else '') + '.')
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": url, "url": url, "name": f'Festivos de Colombia {y}', "description": desc, "inLanguage": "es-CO",
         "isPartOf": {"@id": "https://acostacaly.com/#website"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Hoy", "item": "https://acostacaly.com/"},
            {"@type": "ListItem", "position": 2, "name": f'Festivos {y}', "item": url}]}]}
    return f'''<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{titulo}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Hoy">
<meta property="og:locale" content="es_CO">
<meta property="og:url" content="{url}">
<meta property="og:title" content="Festivos de Colombia {y} y puentes">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="https://acostacaly.com/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#070b14">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:#070b14;color:#e9eef7;font:16px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;padding:28px 18px 60px;
  background-image:radial-gradient(60% 40% at 0% 0%,rgba(52,224,180,.18),transparent 70%)}}
main{{max-width:680px;margin:0 auto}}
.marca{{font-family:Georgia,serif;font-size:34px;letter-spacing:-.02em;color:#e9eef7;text-decoration:none}}
.marca i{{font-style:normal;color:#34e0b4}}
nav.migas{{font-size:13px;color:#9aa3b2;margin-top:18px}} nav.migas a{{color:#9aa3b2}}
h1{{font-family:Georgia,serif;font-weight:400;font-size:34px;line-height:1.15;margin-top:8px}}
h2{{font-family:Georgia,serif;font-weight:400;font-size:24px;margin-top:36px}}
p{{color:#c3cad6;margin-top:12px}}
.res{{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}}
.res div{{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:12px 16px}}
.res b{{display:block;font-size:26px;color:#34e0b4}} .res span{{font-size:13px;color:#9aa3b2}}
table{{width:100%;border-collapse:collapse;margin-top:16px}}
td,th{{padding:10px 8px;border-bottom:1px solid rgba(255,255,255,.07);text-align:left;vertical-align:top}}
tr.m th{{color:#34e0b4;font-size:13px;text-transform:uppercase;letter-spacing:.06em;padding-top:22px}}
td.d{{white-space:nowrap;width:74px}} td.d b{{font-size:20px}} td.d span{{color:#9aa3b2;font-size:13px}}
td.n{{color:#9aa3b2;font-size:13px}}
ul{{margin:14px 0 0 20px;color:#c3cad6}} li{{margin-top:6px}}
.btn{{display:inline-block;margin-top:32px;padding:13px 22px;border-radius:14px;background:#34e0b4;color:#070b14;font-weight:600;text-decoration:none}}
footer{{margin-top:40px;font-size:13px;color:#9aa3b2}} footer a{{color:#9aa3b2}}
@media (prefers-color-scheme:light){{body{{background:#eef2f7;color:#0d1320;background-image:none}}.marca,h1,h2{{color:#0d1320}}p,ul{{color:#334}}
  td,th{{border-color:rgba(0,0,0,.08)}}.res div{{background:#fff;border-color:rgba(0,0,0,.06)}}tr.m th,.res b{{color:#0a8a6b}}}}
</style>
</head>
<body>
<main>
  <a class="marca" href="/">Hoy<i>.</i></a>
  <nav class="migas"><a href="/">Inicio</a> › Festivos {y}</nav>
  <h1>Festivos de Colombia {y}</h1>
  <p>{hoy_txt} El primero es el {fecha(fl[0][0])} y el último el {fecha(fl[-1][0])}.</p>
  <div class="res"><div><b>{len(fl)}</b><span>festivos</span></div><div><b>{len(pt)}</b><span>puentes</span></div><div><b>{lunes_n}</b><span>en lunes</span></div></div>

  <h2>Calendario de festivos {y}</h2>
  <table>{''.join(filas)}</table>

  <h2>Puentes festivos de {y}</h2>
  <p>Fines de semana de tres días o más que tienen al menos un festivo.</p>
  <ul>{lp}</ul>

  <h2>¿Por qué algunos festivos se pasan al lunes?</h2>
  <p>La Ley 51 de 1983, conocida como Ley Emiliani, traslada varios festivos al lunes siguiente para crear fines de semana largos.
  Año Nuevo, Jueves y Viernes Santo, el Día del Trabajo, el 20 de julio, el 7 de agosto, el 8 de diciembre y Navidad se quedan en su fecha
  aunque caigan en fin de semana. Desde 2026 la Ley 2578 suma el Día de la Virgen de Chiquinquirá (9 de julio), que también se pasa al lunes.</p>

  <a class="btn" href="/">Ver el próximo festivo en Hoy</a>
  <footer>Fechas calculadas con las leyes vigentes en Colombia. Si el Gobierno o la Corte cambian algún festivo, esta página se actualiza. <a href="/dolar-hoy/">Dólar hoy en Colombia</a> · <a href="/un-dia-como-hoy/">Un día como hoy</a></footer>
</main>
</body>
</html>
'''

if __name__ == '__main__':
    y = int(sys.argv[1]) if len(sys.argv) > 1 else date.today().year + 1
    R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.makedirs(os.path.join(R, 'festivos', str(y)), exist_ok=True)
    open(os.path.join(R, 'festivos', str(y), 'index.html'), 'w').write(pagina(y))
    for d, n, o in festivos(y): print(d, DIAS[d.weekday()], n, '(de ' + str(o) + ')' if o else '')
    print('puentes:', [(str(a), str(b), n) for a, b, n in puentes(y)])
