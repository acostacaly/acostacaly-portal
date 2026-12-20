<?php
// URLs propias por sección (/finanzas/, /deportes/, /social/, /hoy/, /juegos/) y, desde v146, por tema de Social (/social/peliculas/…).
// Sirve la misma app (index.html) con título, descripción, canonical y H1 de esa sección,
// y le dice a la app qué sección abrir. La portada (/) sigue siendo Noticias.
$S = [
  'finanzas' => ['p-finanzas', 'Finanzas hoy: TRM, euro y conversor de monedas en Colombia · Hoy',
    'TRM oficial del día, el euro con la TRM, conversor de dólares, euros y pesos, indicadores económicos y la gráfica de los últimos días.',
    'Finanzas: TRM, euro y conversor de monedas en Colombia'],
  'deportes' => ['p-deportes', 'Deportes hoy: partidos, resultados y tablas del fútbol · Hoy',
    'Próximos partidos, resultados recientes y tablas de la Liga BetPlay, la Selección Colombia, la Libertadores y las grandes ligas del mundo.',
    'Deportes: partidos, resultados y tablas del fútbol'],
  'social' => ['p-social', 'Tendencias en redes hoy en Colombia · Hoy',
    'Lo que se mueve hoy en redes sociales en Colombia, en un solo lugar.',
    'Social: tendencias en redes en Colombia'],
  'hoy' => ['p-hoy', 'Hoy en Colombia: festivos, clima y un día como hoy · Hoy',
    'Próximo festivo y puentes de Colombia, el clima de tu ciudad, las fechas que se conmemoran y lo que pasó un día como hoy.',
    'Hoy: festivos, clima y un día como hoy en Colombia'],
  'juegos' => ['p-juegos', 'Juegos diarios gratis: Sudoku, Enredo del día y más · Hoy',
    'Un reto mental cada día, gratis y sin registrarte: Bloques, Sudoku, Acueducto, Frutería, Conecta 4 y Enredo del día.',
    'Juegos: un reto mental cada día'],
];
// v146: los temas de Social abren la sección de Social y, encima, la del tema (la app lee HOY_TEMA).
$TEMAS = [
  'peliculas' => ['Cartelera de cine en Colombia, estrenos y qué ver en plataformas · Hoy',
    'Películas en cartelera en los cines de Colombia con clasificación por edad, duración y tráiler; próximos estrenos y lo más visto en Netflix, Prime Video, Disney+, Max y más.',
    'Películas y series: cartelera de cines en Colombia, estrenos y plataformas'],
  'musica' => ['Lo que suena hoy en Colombia: top de Spotify y playlists · Hoy', 'El top diario de Spotify en Colombia, playlists para cada momento y los videos en tendencia en YouTube.', 'Música: lo que suena hoy en Colombia'],
  'libros' => ['Libros recomendados con reseñas cortas · Hoy', 'Más de cien libros recomendados por tema, con reseñas cortas, para leer o regalar.', 'Libros recomendados'],
  'recetas' => ['Recetas fáciles paso a paso · Hoy', 'Recetas colombianas y del mundo, con ingredientes, pasos y un consejo. Busca por plato o por ingrediente.', 'Recetas paso a paso'],
  'podcasts' => ['Podcasts más escuchados en Colombia · Hoy', 'Los podcasts más escuchados y en tendencia en Colombia, por categoría.', 'Podcasts más escuchados en Colombia'],
  'tendencias' => ['Lo más buscado hoy en Colombia y de qué se habla en X · Hoy', 'Las búsquedas más populares de hoy en Google en Colombia, por qué son tendencia y los temas del momento en X.', 'Tendencias de hoy en Colombia'],
  'virales' => ['Virales y redes de hoy en Colombia · Hoy', 'Lo más reciente y viral de entretenimiento y redes sociales en Colombia.', 'Virales y redes'],
];
$s = $_GET['s'] ?? '';
$t = ($s === 'social' && isset($TEMAS[$_GET['t'] ?? ''])) ? $_GET['t'] : '';
if ($t !== '') { [$tt, $td, $th] = $TEMAS[$t]; $S['social'] = ['p-social', $tt, $td, $th]; }
$html = isset($S[$s]) ? @file_get_contents(__DIR__ . '/index.html') : false;
if ($html === false) { http_response_code(404); header('Content-Type: text/html; charset=utf-8'); readfile(__DIR__ . '/404.html'); exit; }
[$tab, $titulo, $desc, $h1] = $S[$s];
$url = "https://acostacaly.com/$s/" . ($t !== '' ? "$t/" : '');
$e = fn($t) => htmlspecialchars($t, ENT_QUOTES, 'UTF-8');
$reemplazos = [
  '/<title>.*?<\/title>/s' => '<title>' . $e($titulo) . '</title>',
  '/<meta name="description" content="[^"]*">/' => '<meta name="description" content="' . $e($desc) . '">',
  '/<link rel="canonical" href="[^"]*">/' => '<link rel="canonical" href="' . $url . '">',
  '/<meta property="og:url" content="[^"]*">/' => '<meta property="og:url" content="' . $url . '">',
  '/<meta property="og:title" content="[^"]*">/' => '<meta property="og:title" content="' . $e($titulo) . '">',
  '/<meta property="og:description" content="[^"]*">/' => '<meta property="og:description" content="' . $e($desc) . '">',
  '/<meta name="twitter:title" content="[^"]*">/' => '<meta name="twitter:title" content="' . $e($titulo) . '">',
  '/<meta name="twitter:description" content="[^"]*">/' => '<meta name="twitter:description" content="' . $e($desc) . '">',
  '/(<h1 class="marca-h">.*?<span class="sr">)[^<]*(<\/span><\/h1>)/s' => '${1} · ' . $e($h1) . '${2}',
  // La sección que la app debe abrir (index.html ya trae <base href="/"> para las rutas relativas).
  '/<base href="\/">/' => '<base href="/">' . "\n" . '<script>window.HOY_TAB=' . json_encode($tab) . ($t !== '' ? ';window.HOY_TEMA=' . json_encode($t) : '') . '</script>',
];
foreach ($reemplazos as $re => $por) $html = preg_replace($re, $por, $html, 1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
echo $html;
