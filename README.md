# Hoy. · acostacaly.com

Portal personal: noticias por temas, deportes, finanzas (TRM oficial), festivos, clima, juegos y herramientas (salud, hora mundial, crédito, unidades…).

## Estructura
- Raíz: archivos que se publican en `public_html` (HTML, JS, PHP, íconos, `.htaccess`).
- `src/`: código fuente. `python3 src/build.py` genera `app.js` en la raíz. La carpeta está bloqueada para el público con `.htaccess`.
- `cache/` lo crean los PHP en el servidor; no va al repositorio.

## Publicar
Cambia el número de versión en `index.html` (`app.js?v=N`) y en `sw.js` (`V` y `SHELL`) para que los navegadores tomen la versión nueva.
