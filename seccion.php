<?php
// URLs propias por sección (/finanzas/, /deportes/, /social/, /hoy/, /juegos/).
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
  'juegos' => ['p-juegos', 'Juegos diarios gratis: Sudoku, Palabra del día y más · Hoy',
    'Un reto mental cada día, gratis y sin registrarte: Bloques, Sudoku, Acueducto, Frutería, Conecta 4 y Palabra del día.',
    'Juegos: un reto mental cada día'],
];
$s = $_GET['s'] ?? '';
$html = isset($S[$s]) ? @file_get_contents(__DIR__ . '/index.html') : false;
if ($html === false) { http_response_code(404); header('Content-Type: text/html; charset=utf-8'); readfile(__DIR__ . '/404.html'); exit; }
[$tab, $titulo, $desc, $h1] = $S[$s];
$url = "https://acostacaly.com/$s/";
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
  // Rutas relativas (app.js, manifest, *.php) resueltas desde la raíz, y la sección que la app debe abrir.
  '/<head>/' => '<head>' . "\n" . '<base href="/">' . "\n" . '<script>window.HOY_TAB=' . json_encode($tab) . '</script>',
];
foreach ($reemplazos as $re => $por) $html = preg_replace($re, $por, $html, 1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
echo $html;
