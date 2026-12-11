# Hoy. · acostacaly.com

Portal personal: noticias por temas, deportes, finanzas (TRM oficial), festivos, clima, juegos y herramientas (salud, hora mundial, crédito, unidades…).

## Estructura
- Raíz: archivos que se publican en `public_html` (HTML, JS, PHP, íconos, `.htaccess`).
- `src/`: código fuente. `python3 src/build.py` genera `app.js` en la raíz. La carpeta está bloqueada para el público con `.htaccess`.
- `cache/` lo crean los PHP en el servidor; no va al repositorio.

## Publicar
Hostinger está conectado a este repositorio (rama `main` → `public_html`): todo lo que se une a `main` se publica solo en acostacaly.com.

Cambia el número de versión en `index.html` (`app.js?v=N`) y en `sw.js` (`V` y `SHELL`) para que los navegadores tomen la versión nueva.

## SEO
- `index.html` trae canonical, Open Graph, Twitter y datos estructurados (JSON-LD) con la dirección `https://acostacaly.com/`. La imagen para compartir es `og-image.png` (1200 × 630).
- `robots.txt` y `sitemap.xml` están en la raíz. Actualiza `lastmod` del sitemap cuando agregues páginas.
- `404.html` es la página de error; `.htaccess` la usa con `ErrorDocument`.
- Si cambias de dominio: reemplaza `https://acostacaly.com/` en `index.html`, `robots.txt` y `sitemap.xml`, y redirige el dominio viejo con 301.

## Página de festivos

`festivos/<año>/index.html` es una página estática para buscadores. Se genera con
`python3 src/festivos_pagina.py 2027` (mismas reglas que `festivos()` en `src/base_v2.js`).
Cada diciembre conviene generar la del año siguiente y agregarla a `sitemap.xml` y al pie de `index.html`.

## Página del dólar hoy

`dolar-hoy/index.php` muestra la TRM oficial (Superintendencia Financiera, vía datos.gov.co) con el valor dentro del HTML,
para que los buscadores lo lean sin JavaScript. Guarda una copia en `cache/trm-pagina.json` por 30 minutos; si la fuente
falla usa la última copia buena, y si no hay ninguna responde 503 para que Google no guarde una página vacía.
