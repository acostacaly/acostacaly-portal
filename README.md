# Hoy. · acostacaly.com

Portal personal: noticias por temas, deportes, finanzas (TRM oficial), festivos, clima, juegos y herramientas (salud, hora mundial, crédito, unidades…).

## Estructura
- Raíz: archivos que se publican en `public_html` (HTML, JS, PHP, íconos, `.htaccess`).
- `src/`: código fuente. v131: la app está partida por secciones en `src/app/NN-nombre.js` (base y métricas, menú y actualización, festivos/reloj/clima, noticias, finanzas, cinta y Hoy, juegos/Más/arranque, deportes, compartir/mi equipo/indicadores, social, portada «Para ti»). `python3 src/build.py` las une en orden y genera `app.js` en la raíz. Siguen compartiendo un solo ámbito global, así que el orden importa. La carpeta está bloqueada para el público con `.htaccess`.
- `juegos.js` es `src/juegos_src.js` seguido de `src/liga_src.js` (la liga en línea). Si solo cambian los juegos, basta con unir esos dos archivos; no hace falta correr `build.py`, que también rehace `app.js`.
- `src/escritorio_src.js` va al final de `app.js` (lo añade `build.py`): flechas, rueda y arrastre en los carruseles y teclas para bajar la página y pasar noticias. Solo actúa con ratón o trackpad.
- `cache/` lo crean los PHP en el servidor; no va al repositorio.

## Publicar
Hostinger está conectado a este repositorio (rama `main` → `public_html`): todo lo que se une a `main` se publica solo en acostacaly.com.

Cambia el número de versión en `index.html` (`app.js?v=N`), en `sw.js` (`V` y `SHELL`, que incluye `app.js` y `juegos.js`) y en `VER` de `src/app/07-juegos-mas-arranque.js` para que los navegadores tomen la versión nueva.

## Revisar antes de publicar (v128)
Unir a `main` publica al instante, así que antes de unir: `cd src && npm install` (una vez) y `node src/pruebas/revisar.js`.
Revisa que las versiones cuadren, la sintaxis de los JS y PHP, que `app.js` y `juegos.js` no repitan nombres globales,
que la app arranque y recorra las secciones en un navegador simulado (con respuestas vacías y sin señal) y las pruebas de `src/pruebas/`.
GitHub Actions corre lo mismo en cada envío (`.github/workflows/revisar.yml`): lo seguro es trabajar en una rama y unir a `main` con la revisión en verde.

## Errores y métricas (v128)
- La app manda cada error con su mensaje, archivo:línea:columna y versión (también las promesas sin atrapar), máximo 10 distintos por visita.
  `m.php` los junta por día en `hoy-metricas/AAAA-MM-DD-err.json` y el panel (`m.php?panel=CLAVE`) los muestra arriba de las secciones.
- Los contadores del día van en 16 archivos (`AAAA-MM-DD.bX.json`, según el id del teléfono) para que muchos envíos a la vez no hagan fila.
  El panel también lee el archivo único de antes. Los envíos son cada minuto. Se borran los archivos de más de 90 días.

- v131: los errores que el código atrapa a propósito (para que una sección que falla no tumbe las demás) también llegan al panel,
  como "Atrapado: …", con `fallo(e)` (en `src/app/01-base.js`). Se ignoran los normales de un teléfono (sin espacio, sin permiso,
  cancelado, sin señal). `revisar.js` falla si el arranque sin señal deja algún error atrapado.

## Fuentes de noticias que fallan (v128)
`noticias.php` descarga 12 feeds a la vez en una cola continua y guarda el error real de cada uno en `cache/fallas.json`
(`code` HTTP, `curl` 28 = se acabó el tiempo, `racha`, `ok` = última vez que funcionó). Un medio que falla queda en pausa
(`hasta`): con 429 (como Google Noticias) 30 min, 1 h y luego 2 h; con otras fallas 10 a 60 min, y mientras tanto muestra sus últimas notas.
La tarea programada le da 20 s a cada feed; una visita, 10 s.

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

## Un día como hoy

`un-dia-como-hoy/index.php` arma una página por fecha con las efemérides de Wikipedia en español (feed `onthisday` de Wikimedia),
con atribución CC BY-SA 4.0 y enlace a cada artículo. `/un-dia-como-hoy/` muestra la fecha de hoy (hora de Colombia) y
`/un-dia-como-hoy/10-de-diciembre/` cualquier día; la regla está en `.htaccess`. Guarda cada fecha en `cache/efemerides/` por 7 días.
Arriba de todo pone lo relacionado con Colombia (hechos, con lo histórico primero, luego nacimientos y fallecimientos, sin repetir), después lo que se conmemora (Colombia primero) y debajo las fechas del mundo. Las 366 fechas están en `sitemap.xml`.
La lógica compartida (traer, caché, qué cuenta como Colombia) está en `lib/efemerides.php`. La app no le pide a Wikipedia: usa `efemerides.php?d=17&m=12`,
que devuelve `col` (Colombia) y `mundo` (hechos destacados), y el teléfono lo guarda 6 horas. Así el bloque de la sección Hoy y el del scroll del inicio muestran Colombia primero.

## URLs por sección
`/finanzas/`, `/deportes/`, `/social/`, `/hoy/` y `/juegos/` las sirve `seccion.php` (regla en `.htaccess`): es la misma app de `index.html` con título, descripción, canonical y H1 propios, `<base href="/">` y `window.HOY_TAB` para abrir esa sección. Noticias es la portada (`/noticias/` redirige a `/`). Al cambiar de sección, la app actualiza la URL con `history.replaceState`. Las cinco están en `sitemap.xml` y en el pie.

## Deportes: fútbol, ciclismo, tenis y más
La sección Deportes tiene un selector arriba (Fútbol, Ciclismo, Tenis, Más deportes) que se recuerda en el teléfono (`depDep`). Fútbol sigue igual. Lo demás está en `src/app/08-deportes.js` (bloque "v54 · MÁS DEPORTES"):
- Tenis: marcadores de ATP y WTA (individuales) de ESPN.
- Más deportes: NBA, Fórmula 1 (sesiones, top 3 y próxima fecha) y Grandes Ligas de marzo a noviembre, también de ESPN. Atletismo, voleibol y el resto van en las noticias.
- Ciclismo: no hay fuente gratuita y abierta con resultados en vivo, así que muestra el calendario 2027 (`CICLISMO`, hay que cargar el de 2028 a fin de 2027) y noticias de ciclismo.
- Igual que el fútbol, cada celular pide los datos directo a ESPN (el servidor está bloqueado por ESPN) y los guarda en `depOtros1`: cada 5 minutos, o cada minuto si hay algo en vivo. Así no hay una cuota central que se agote con muchos usuarios.
- El punto rojo del menú y los botones del selector cuentan también lo que esté en vivo en tenis, NBA, Fórmula 1 y Grandes Ligas.
- El scroll del inicio tiene bloques de Tenis, Más deportes y Ciclismo (`bTenis`, `bMasDep`, `bCiclismo`); salen solo cuando hay algo que mostrar.
- Regla del "en vivo" (v126): algo sale EN VIVO solo si ESPN lo dice, el dato tiene menos de 15 min y no pasó el tiempo máximo del deporte (`vivoSano`, `VIVO_MAX`, `VIVO_DURA` en `src/app/08-deportes.js`). Se aplica a fútbol, tenis, NBA, NFL, NHL, Grandes Ligas, Fórmula 1 y UFC, también a lo guardado en el teléfono. Cada minuto y al volver a la app se revisa de nuevo (`revisarVivos`), y los bloques de deportes del inicio se rearman (`feedPortada.refrescarDep`). Prueba: `node src/pruebas/vivo_prueba.js`.
- Ficha del partido (v141-v142): tocar un partido de fútbol abre su ficha (`src/app/08b-ficha-partido.js`): goles con autor, asistencia y minuto, tarjetas, cambios, estadísticas, alineaciones, estadio, árbitro y últimos enfrentamientos. Sale del resumen público de ESPN (`/summary?event=`), que pide cada teléfono (ESPN bloqueó al servidor); queda en memoria y en vivo se refresca cada 45 s solo con la ficha abierta. Los goles también salen debajo de cada marcador (vienen en `details` del marcador del día, sin consulta extra). Algunas ligas (Copa Colombia) no traen alineaciones ni estadísticas en ESPN. Prueba: `node src/pruebas/ficha_prueba.js`.

## Sin señal
- `sw.js` guarda la app, los juegos, los íconos, las letras y las páginas de festivos, dólar hoy y un día como hoy. Pide primero a la red, pero si no responde en 3,5 s muestra la copia guardada (con señal débil la app ya no se queda en blanco). `app.js?v=N` y `juegos.js?v=N` salen directo de la copia. Desde v123 la app pide revisar `sw.js` cada vez que vuelve del fondo y cada 30 min; cuando entra una versión nueva se recarga sola si la persona no ha tocado nada (o al volver a la app), y si está usando la app sale un aviso con «Actualizar».
- Los datos (noticias, TRM, clima, partidos, social) los guarda la app en `localStorage` cada vez que llegan; sin señal se muestran esos y arriba sale el aviso "Sin conexión" con la hora de lo guardado. Al volver la señal se actualiza todo solo.
- Sin señal, una foto que no carga no se marca como mala.
- `__reparar` (en `index.html`) solo borra la copia guardada si el servidor responde (`probe.php`); sin señal muestra "Sin conexión" y no borra nada.

## Liga de los juegos (en línea)
`liga.php` guarda los apodos, los retos por enlace (`/juegos/?reto=CÓDIGO`), el ranking del día, las partidas grabadas para correr contra ellas, el torneo semanal y los duelos en vivo de Conecta 4. Usa SQLite en `../hoy-datos/liga.sqlite`, fuera de `public_html`, así que la base nunca se puede descargar y no hay contraseñas en el repositorio (el secreto para firmar las partidas se crea solo en `../hoy-datos/secreto.txt`). Si esa carpeta no se puede crear, usa `cache/liga/`, que `.htaccess` ya bloquea.
- Solo se guarda un apodo y, si la persona quiere, su ciudad. Los apodos groseros se rechazan.
- El puntaje lo calcula el servidor a partir de la partida, con una ficha firmada de inicio para comprobar que el tiempo cuadra, y hay límites por persona y por IP.
- El cliente está en `src/liga_src.js`. Cada partida lleva `lg` (modo, semilla, nivel, ficha y curva) dentro de su estado guardado.
- Duelo en vivo de Conecta 4: desde el menú de Conecta 4 se busca rival (sala pública) o se invita con `/juegos/?duelo=CÓDIGO` (sala privada). El servidor guarda el tablero y valida cada jugada; cada teléfono consulta `estado` cada 0,45 s cuando le toca al rival (1,5 s en su turno); si nada cambió (`n`), responde corto y la presencia se escribe cada 8 s (cada 3 s mientras se espera rival). Los códigos de sala son de 4 caracteres (`codigoLibre`), y se pueden escribir en la caja "¿Te pasaron un código?" del menú. Hay 45 s por jugada; quien deja de responder 25 s pierde, y una sala sin rival se cierra a los 10 minutos.

## Ajedrez
- `ajedrez/ajedrez.js` lo arma `src/build.py` con `src/vendor/chess.js` (reglas en el teléfono, BSD-2), `src/vendor/piezas.svg` (piezas de Wikimedia, CC BY-SA 3.0) y `src/ajedrez_src.js`. Se descarga solo al abrir el ajedrez.
- Contra la máquina: Stockfish 10 (`ajedrez/stockfish.js` + `.wasm`, y `.asm.js` para teléfonos sin WebAssembly) corre en el teléfono, en un Worker. Fácil, Medio y Difícil cambian la fuerza; si el motor no carga, juega un rival sencillo de reserva. Licencias en `ajedrez/LEEME.txt`.
- En vivo: acciones `aj_*` de `liga.php`, tabla `ajpartidas`. El servidor valida cada jugada con `lib/ajedrez.php` (mismas reglas que chess.js: probado con `src/pruebas/ajedrez_vs_chessjs.js`, 0 diferencias en más de 50.000 posiciones) y lleva los relojes (5 min, 10 min o 15 min + 10 s). Cada uno tiene 30 s para su primera jugada; quien deja de consultar 40 s pierde. `aj_estado` responde corto si nada cambió y solo escribe la presencia cada 8 s. Consulta con el mismo ritmo que Conecta 4 (`duPausa`).
- Rendimiento de `liga.php`: las tablas se crean una sola vez; una marca `../hoy-datos/esquema-HUELLA.ok` (huella md5 del bloque `$ESQUEMA`) evita repetirlo en cada consulta. Si cambias el esquema, la huella cambia sola y se vuelve a aplicar.
- `ajedrez/ajedrez.js` se arma con `src/build.py`; sin terser queda sin minificar (funciona igual, pesa más).
- Enlace de invitación: `/juegos/?ajedrez=CÓDIGO`.
- Escala (v130): cada teléfono consulta cada 0,8 s cuando le toca al rival, cada 2,5 s en su turno, cada 2 s esperando rival y cada 5 s con la app en segundo plano (al volver pregunta de inmediato, `duDespierta`). Son unas 1,5 consultas por segundo por duelo.
- Protección (v130): `DUELOS_MAX` (60) duelos activos a la vez entre Conecta 4 y ajedrez; pasado el tope, las partidas nuevas reciben "Hay muchos duelos en vivo ahora mismo". Para apagar los duelos sin publicar código, crear el archivo vacío `../hoy-config/duelos-apagados` (las partidas en curso terminan normal). Con eso aguanta varios cientos de jugadores en el hosting compartido sin afectar el resto del portal. Para miles a la vez, el paso natural es pasar el tiempo real a un servicio como Supabase Realtime.

## Netflix (sección Social)
`social.php` arma desde TMDB (región Colombia, disponible en Netflix) varias listas: lo más visto, estrenos de los últimos 4 meses, en español, para reír, suspenso, acción, en familia, terror, documentales y joyas (mejor calificadas). Todo va en un solo `pool` (`nf` en la respuesta) y se renueva cada 6 horas en `cache/netflix3.json`; si TMDB falla, queda la copia anterior. `netflix` sigue saliendo como lista simple de lo más visto para versiones viejas de la app.

En la app, "Para hoy" arma cada día una selección nueva con una tarjeta grande arriba y no repite lo de los 4 días anteriores (se guarda en `portal:nfDias`). Los filtros mezclan su lista en cada visita, menos "Lo más visto", que va en orden y numerado. "Ver otras" trae otra tanda y "Sorpréndeme" propone un título al azar, con "Otra sugerencia" dentro de la ficha.

Mi lista (v133): cada tarjeta y la ficha tienen un marcador "Ver más tarde". Lo guardado queda en `portal:misPelis` (hasta 200, con los datos completos del título, así sigue abriendo aunque salga de las listas) y se ve en la hoja Guardados, pestaña "Películas y series", separado en por ver / ya las vi y en películas / series.

## Libros sugeridos (sección Social y scroll del inicio, v133)
La lista es curada: `lib/libros.json` (105 libros en 9 temas, con reseñas cortas escritas para el portal; nada copiado de editoriales). `libros.php` le suma portada, páginas y enlace de Open Library (gratis, sin clave; si no hay portada, prueba Google Books sin clave) y guarda lo encontrado en `cache/libros-ol.json`. La respuesta completa queda en `cache/libros-v1.json` por 6 horas. Mientras falten portadas, cada visita (una por minuto como máximo, con candado) busca 12 más; lo que no aparece se reintenta a las 2 semanas y si Open Library está caído, a la hora. Para agregar o cambiar libros, editar `lib/libros.json` (el caché se rehace solo porque mira la fecha de ese archivo).

En la app funciona como Netflix: "Para hoy" (distinto cada día, sin repetir lo de los 4 días anteriores, `portal:lbDias`), un filtro por tema, "Ver otros" y "Sorpréndeme". Cada libro se guarda para leer después, para comprar después o como leído (`portal:misLibros`, hasta 200) y aparece en Guardados, pestaña "Libros". La ficha enlaza a Buscalibre y a Google Libros.

Guardados (v133): el botón de la portada abre una sola hoja con tres pestañas: Noticias, Películas y series, y Libros.

Accesos a Guardados (v134): marcador con el total arriba a la derecha en todas las secciones (`#tGuar`), entrada en Más, fila "Guardados" al inicio de Social con una pestaña por lista, el botón de la portada siempre visible y el bloque "Tus guardados" en el scroll del inicio cuando hay algo guardado.

Portadas de libros (v134, v135): las portadas de Open Library se sirven desde `portada.php?id=` (copia en `cache/portadas/`, caché de un año) para que carguen rápido. la primera visita sin caché busca todas las que falten de una vez (tandas de 12, hasta ~25 s). Orden de fuentes: Open Library (título en español, luego título original), Google Books sin clave y la foto de Wikipedia (es y en) si la página es de un libro. Caché nuevo `cache/libros-ol2.json` / `cache/libros-v2.json`; en la app, `portal:c:libros2`, que vuelve a pedir a los 2 minutos mientras falten portadas.

## País en las noticias internacionales
En las tarjetas (portada, Noticias, titulares y lector) las notas internacionales cuyo título no dice de dónde son muestran el país con su bandera (en Windows, solo el nombre). Lo deduce `paisDe()` en `src/app/04-noticias.js` con el título, el resumen, la sección del enlace (Infobae, El País, El Mundo, Europa Press) y el encabezado de agencia "Ciudad (País), 12 dic (EFE)". Para no equivocarse no pone nada si la nota tiene que ver con Colombia, si el título ya nombra ese país, si dos países pesan parecido o si es de deportes. Los términos están en `PAIS_LISTA`.

## Podcasts (sección Social y scroll del inicio)
`social.php` arma la lista de podcasts que se escuchan en Colombia, con fuentes públicas y gratis (sin cuenta ni clave):
- Spotify (`podcastcharts.byspotify.com`): lo más escuchado y lo que va en tendencia en Colombia.
- Apple Podcasts: el ranking general de Colombia y el de cada género (entrevistas, finanzas y negocios, comedia, deportes, bienestar, historias reales, noticias y fe).

Lo de Spotify que Apple no ubica en una categoría se busca en el buscador público de Apple (máximo 20 consultas por vuelta; cada programa se guarda 30 días en `cache/podgen.json`). Todo va en un solo `pool` (`pod` en la respuesta) y se renueva cada 6 horas en `cache/podcasts1.json` (45 minutos si quedaron programas por ubicar); si las fuentes fallan, queda la copia anterior. Así, los visitantes nunca consultan las fuentes: todos leen la misma copia del servidor.

En la app, "Lo más escuchado" y "En tendencia" van en orden y numerados; las categorías se mezclan en cada visita y "Ver otros" trae otra tanda. La ficha trae el reproductor de Spotify y enlaces a Spotify, Apple Podcasts y YouTube. En el scroll del inicio sale un bloque de podcasts con una categoría distinta cada vez (más seguido el fin de semana y los festivos).

## Oro (sección Finanzas y scroll del inicio)
`oro.php` da el precio de la onza troy de oro en dólares y un año de cierres diarios. Lo arma el servidor y lo guarda en `cache/oro1.json` por 10 minutos, así los visitantes nunca consultan las fuentes:
- Precio al momento: `api.gold-api.com/price/XAU` (gratis, sin clave).
- Cierres diarios: currency-api de fawazahmed0 en jsDelivr (respaldo en `currency-api.pages.dev`), una consulta por fecha. Cada fecha queda guardada en `cache/oro-hist.json`; la primera vez se completa el año en unas pocas visitas (60 fechas por vuelta).
- La variación es frente al cierre del día de mercado anterior (sábados y domingos no cuentan). Si una fuente falla, queda la copia anterior.

En la app, la fila del oro sale bajo las tasas (onza en US$, onza y gramo en pesos con la TRM oficial); al tocarla se abre su gráfica (botón "Oro" del gráfico). También sale en la cinta y como bloque en el scroll del inicio (`bOro`). Son precios de referencia internacionales, no el precio de compra o venta de una joyería.

## Noticias como archivo estático (v129)
La tarea programada deja la foto de noticias también en `datos/noticias.json` (carpeta creada en el servidor, fuera del repositorio).
La app la pide primero (`?b=` cambia cada 2 min para no quedarse con una copia vieja del navegador); el servidor web y la CDN la reparten
sin pasar por PHP. Si falta o tiene más de 40 minutos, la app cae a `noticias.php?todo=1`, que además pone a renovar las noticias.
`sw.js` no guarda `/datos/` (la app tiene su propia copia en el teléfono).

## Lector de noticias (texto ampliado)
Al abrir una noticia, la app muestra la entrada del medio (su resumen, si no se repite en el texto) y el texto en párrafos, con subtítulos y viñetas.
- `noticias.php?ext=medio`: v129: hasta 1.500 caracteres y 6 bloques (`EXTRACTO_MAX`; antes ~3.500 y 14) de lo que el medio publica en su propio feed (`content:encoded` o `description`). Los subtítulos van como `## ` y las viñetas como `• `; un bloque sin cortes se parte en párrafos de 3 o 4 líneas (`partir()`).
- `noticias.php?nota=ENLACE&f=medio`: para medios cuyo feed trae solo dos líneas (El Tiempo, BBC, La República, Portafolio…), el servidor lee una vez la página de la nota y guarda la entrada (hasta ~1.500 caracteres del comienzo) en `cache/notas/` por 7 días (6 horas si no sacó nada). Solo acepta enlaces que están en los feeds del portal, máximo 30 descargas de páginas por minuto en total, y no aplica a las notas que llegan vía Google Noticias. Se borra lo de más de 8 días una vez al día.
- Siempre con crédito al medio y el botón "Leer completa" a la nota original. `noticias.php?medir=1` incluye `_notas` (cuántas entradas hay guardadas y cuántas con texto).

## Revisión de los juegos (v136)
- Bloques: la casilla donde cae la pieza sale de la posición del dedo o del cursor (`posTab(x, y)`), y la pieza se mueve con la propiedad CSS `translate`. No usar `transform` para moverla: el brinco de tamaño (`scale`) también escalaba ese desplazamiento y la pieza caía corrida.
- Conecta 4: `minimax` solo revisa la última ficha (`ganaEn`) y usa las 69 líneas precalculadas (`VENT`); elige las mismas jugadas que antes, unas 14 veces más rápido.
- Sudoku: `contar` usa máscaras de bits; las mismas semillas dan los mismos tableros.
- Ajedrez: las respuestas de Stockfish de búsquedas canceladas se descartan (`viejas`) y toda jugada se comprueba antes de ponerla.

## Social como scroll y recetas (v137)
- Social ya no es una lista fija: arriba quedan Guardados y Virales, y debajo va un scroll (`feedSocial` en `src/app/10c-social-scroll-y-recetas.js`) que mezcla las secciones completas (Netflix, Libros, Podcasts, Recetas, búsquedas de Google, Por qué es tendencia, X, playlists, versículo, foto del día) con bloques que se repiten con contenido nuevo (más virales, música, YouTube, una película, un libro, un podcast, una receta, un dato curioso, un día como hoy). Cada visita tiene otra mezcla y otro orden; las secciones grandes salen entre los primeros bloques en un puesto al azar. Si llegan datos nuevos mientras lees más abajo, no se rearma: solo se actualizan las secciones ya puestas.
- Recetas: lista propia en `lib/recetas.json` (47, generada con ingredientes, pasos y consejo). `recetas.php` le pone a cada una la foto del plato del resumen de Wikipedia en español (campo `w`, títulos en orden de preferencia; con `en:` delante se busca en Wikipedia en inglés), la guarda en `cache/recetas-fotos.json` y deja el resultado en `cache/recetas-v1.json` por 24 horas. Sin foto queda el emoji de la receta sobre un degradado. La lista "Navidad" sale solo de noviembre a enero.
- Inicio: también trae una receta suelta (`bReceta`), y el orden se baraja más: cada visita tiene su propia mezcla de tipos y "Lo que todos están contando" cae en un puesto distinto.

## Secciones por tema de Social (v146)
Cada tema de Social tiene su sección con dirección propia: `/social/peliculas/`, `/musica/`, `/libros/`, `/recetas/`, `/podcasts/`, `/tendencias/` y `/virales/`
(`.htaccess` → `seccion.php?s=social&t=…`, que pone título y descripción y le dice a la app qué tema abrir con `HOY_TEMA`). El código está en `src/app/10d-temas.js`.
`peliculas.php` arma con TMDB (la misma clave de `../hoy-config/tmdb.txt`, fuera del repositorio) la cartelera de cines en Colombia con clasificación por edad,
duración y tráiler, los próximos estrenos, lo popular en cada plataforma, la tendencia y las mejor calificadas; lo guarda 6 horas en `cache/pelis-v1.json`.
`peliculas.php?f=movie:123` da la ficha completa (reparto, dirección, tráiler, dónde verla en Colombia), guardada 3 días por título en `cache/pelis-fichas/`,
con un tope de 400 consultas nuevas por hora. Los horarios por sala no tienen una fuente pública y gratis: el botón los busca con el título y la ciudad.
Las recetas se pueden guardar (`portal:misRecetas`) y tienen su pestaña en Guardados. Prueba: `node src/pruebas/temas_prueba.js`.

