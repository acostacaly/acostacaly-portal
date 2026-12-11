<?php
/**
 * Páginas indexables "Un día como hoy".
 *   /un-dia-como-hoy/              → la fecha de hoy (hora de Colombia)
 *   /un-dia-como-hoy/10-de-diciembre/ → cualquier día del año (regla en .htaccess → ?d=10&m=diciembre)
 * Datos: Wikipedia en español (feed "onthisday" de Wikimedia), CC BY-SA 4.0, con enlace a cada artículo.
 * Caché por fecha en ../cache/efemerides/MM-DD.json por 7 días; si la fuente falla se usa la última copia buena.
 */
date_default_timezone_set('America/Bogota');
header('X-Content-Type-Options: nosniff');

const TTL = 7 * 86400;
$MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
$DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
$h = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');

function no_existe() {
    http_response_code(404);
    $f = dirname(__DIR__) . '/404.html';
    if (is_file($f)) readfile($f); else echo 'No encontrado';
    exit;
}

// ---------- Fecha pedida ----------
$esHoy = !isset($_GET['d']) && !isset($_GET['m']);
if ($esHoy) {
    $dia = (int) date('j'); $mes = (int) date('n');
} else {
    $d = (string) ($_GET['d'] ?? ''); $m = strtolower((string) ($_GET['m'] ?? ''));
    $k = array_search($m, $MESES, true);
    if (!preg_match('/^[1-9]\d?$/', $d) || $k === false) no_existe();
    $dia = (int) $d; $mes = $k + 1;
    if (!checkdate($mes, $dia, 2024)) no_existe();   // 2024 es bisiesto: el 29 de febrero existe
}
$slug = fn($dd, $mm) => $dd . '-de-' . $MESES[$mm - 1];
$URL_DIA = 'https://acostacaly.com/un-dia-como-hoy/' . $slug($dia, $mes) . '/';
$URL = $esHoy ? 'https://acostacaly.com/un-dia-como-hoy/' : $URL_DIA;
$nombre = $dia . ' de ' . $MESES[$mes - 1];

$t = mktime(12, 0, 0, $mes, $dia, 2024);
$ant = getdate($t - 86400); $sig = getdate($t + 86400);

// ---------- Datos ----------
function traer($url) {
    if (!function_exists('curl_init')) return null;
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3,
        CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 12, CURLOPT_ENCODING => '',
        CURLOPT_USERAGENT => 'PortalHoy/4 (https://acostacaly.com/)',
    ]);
    $r = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    return ($r !== false && $code === 200) ? json_decode($r, true) : null;
}
function item($e) {
    $p = $e['pages'][0] ?? [];
    $txt = trim(preg_replace('/\s+/u', ' ', strip_tags((string) ($e['text'] ?? ''))));
    if ($txt === '') return null;
    return [
        'y' => isset($e['year']) ? (int) $e['year'] : null,
        't' => $txt,
        'u' => (string) ($p['content_urls']['desktop']['page'] ?? ''),
        'n' => (string) ($p['titles']['normalized'] ?? $p['title'] ?? ''),
    ];
}
function limpiar($j) {
    if (!is_array($j)) return null;
    $o = [];
    foreach (['selected', 'events', 'births', 'deaths', 'holidays'] as $k) {
        $o[$k] = array_values(array_filter(array_map('item', is_array($j[$k] ?? null) ? $j[$k] : [])));
    }
    return ($o['selected'] || $o['events']) ? $o : null;
}
$mm = sprintf('%02d', $mes); $ddz = sprintf('%02d', $dia);
$DIR = dirname(__DIR__) . '/cache/efemerides';
$CACHE = "$DIR/$mm-$ddz.json";
$guardado = is_file($CACHE) ? json_decode((string) @file_get_contents($CACHE), true) : null;
$E = is_array($guardado['e'] ?? null) ? $guardado['e'] : null;
if (!$E || (time() - (int) ($guardado['ts'] ?? 0)) > TTL) {
    $nuevo = limpiar(traer("https://api.wikimedia.org/feed/v1/wikipedia/es/onthisday/all/$mm/$ddz"))
          ?? limpiar(traer("https://es.wikipedia.org/api/rest_v1/feed/onthisday/all/$mm/$ddz"));
    if ($nuevo) {
        $E = $nuevo;
        if (is_dir($DIR) || @mkdir($DIR, 0755, true)) @file_put_contents($CACHE, json_encode(['ts' => time(), 'e' => $E], JSON_UNESCAPED_UNICODE), LOCK_EX);
    }
}
if (!$E) {
    http_response_code(503); header('Retry-After: 600'); header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="es-CO"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
       . '<title>Un día como hoy · Hoy</title><body style="font:16px system-ui;background:#070b14;color:#e9eef7;padding:30px">'
       . '<p>No pudimos traer las efemérides en este momento. Intenta de nuevo en unos minutos o vuelve a <a style="color:#34e0b4" href="/">Hoy</a>.</p></body></html>';
    exit;
}

// ---------- Armado ----------
$porAnio = function ($a) { usort($a, fn($x, $y) => ($y['y'] ?? 0) <=> ($x['y'] ?? 0)); return $a; };
$COL = '/\b(Colombia|colombian[oa]s?|Nueva Granada|neogranadin|Bogotá|Santa Fe de Bogotá|Medellín|Cali|Barranquilla|Cartagena de Indias|Bucaramanga|Popayán|Tunja|Boyacá|Antioquia|Cundinamarca|Gran Colombia)\b/iu';
$enCol = [];
foreach (['selected' => '', 'events' => '', 'births' => 'Nace ', 'deaths' => 'Muere '] as $k => $pre) {
    foreach ($E[$k] as $x) if (preg_match($COL, $x['t'])) $enCol[$x['y'] . '|' . $x['t']] = $x + ['pre' => $pre];
}
$enCol = $porAnio(array_values($enCol));
$sel = $porAnio($E['selected']);
$selT = array_flip(array_column($sel, 't'));
$eventos = array_slice($porAnio(array_values(array_filter($E['events'], fn($x) => !isset($selT[$x['t']])))), 0, 30);
$nac = array_slice($porAnio($E['births']), 0, 20);
$fal = array_slice($porAnio($E['deaths']), 0, 20);
// Mayúscula inicial (algunos textos de Wikipedia empiezan en minúscula).
function mayus($t) { return mb_strtoupper(mb_substr($t, 0, 1, 'UTF-8'), 'UTF-8') . mb_substr($t, 1, null, 'UTF-8'); }
// Etiqueta corta para "Se conmemora": solo el nombre de la fecha y el país, sin la explicación.
function etiqueta($t) {
    $t = preg_replace('/\s*Por (estados|provincias|regiones|departamentos|comunidades autónomas):\s*/iu', ' ', $t);
    if (preg_match('/^(.+?[^\s.])\.(?=\s*\p{Lu}|\s*$)/u', $t, $m)) $t = $m[1];
    if (preg_match('/^([^:]+):\s*(.+)$/u', $t, $m)) {
        $pais = $m[1];
        do { $antes = $pais; $pais = preg_replace('/^(\p{L}[\p{L} ]*?)\s*\1(?=\s|$)/u', '$1', $pais); } while ($pais !== $antes);
        $t = trim($pais) . ': ' . trim($m[2]);
    }
    $t = trim(preg_replace('/\s+/u', ' ', $t));
    if (mb_strlen($t, 'UTF-8') > 90) $t = rtrim(mb_substr($t, 0, 88, 'UTF-8'), ' ,;:') . '…';
    return mayus($t);
}
$conm = [];
foreach ($E['holidays'] as $x) { $e = etiqueta($x['t']); if ($e !== '' && !isset($conm[$e])) $conm[$e] = $x; if (count($conm) >= 12) break; }

$lista = function ($arr, $pre = false) use ($h) {
    $o = '<ul class="ef">';
    foreach ($arr as $x) {
        $txt = $h(($pre && !empty($x['pre']) ? $x['pre'] : '') . mayus($x['t']));
        $o .= '<li>' . ($x['y'] !== null ? '<b>' . $h($x['y'] < 0 ? abs($x['y']) . ' a. C.' : $x['y']) . '</b>' : '')
            . '<span>' . $txt . ($x['u'] ? ' <a href="' . $h($x['u']) . '" rel="noopener" target="_blank" title="' . $h($x['n']) . ' en Wikipedia">Leer más</a>' : '') . '</span></li>';
    }
    return $o . '</ul>';
};

$primero = $sel[0] ?? $eventos[0] ?? null;
$titulo = ($esHoy ? 'Un día como hoy, ' . $nombre : $nombre . ': qué pasó un día como hoy') . ' · Hoy';
$desc = 'Qué pasó un ' . $nombre . ' en la historia de Colombia y del mundo: hechos, nacimientos y fallecimientos.'
      . ($primero ? ' Por ejemplo, en ' . $primero['y'] . ': ' . mb_substr($primero['t'], 0, 110, 'UTF-8') . (mb_strlen($primero['t'], 'UTF-8') > 110 ? '…' : '') : '');
$intro = $esHoy
    ? 'Hoy, ' . $DIAS[(int) date('w')] . ' ' . $nombre . ' de ' . date('Y') . ', se cumplen aniversarios de estos hechos.'
    : 'Esto pasó un ' . $nombre . ' en distintos años.';

$ld = ['@context' => 'https://schema.org', '@graph' => [
    ['@type' => 'WebPage', '@id' => $URL, 'url' => $URL, 'name' => 'Un día como hoy, ' . $nombre, 'description' => $desc, 'inLanguage' => 'es-CO',
     'isPartOf' => ['@id' => 'https://acostacaly.com/#website']],
    ['@type' => 'BreadcrumbList', 'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Hoy', 'item' => 'https://acostacaly.com/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'Un día como hoy', 'item' => 'https://acostacaly.com/un-dia-como-hoy/']]
        + ($esHoy ? [] : [2 => ['@type' => 'ListItem', 'position' => 3, 'name' => $nombre, 'item' => $URL]])],
]];

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=' . ($esHoy ? 900 : 86400));
?><!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= $h($titulo) ?></title>
<meta name="description" content="<?= $h($desc) ?>">
<link rel="canonical" href="<?= $URL ?>">
<meta name="robots" content="index, follow, max-snippet:-1">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Hoy">
<meta property="og:locale" content="es_CO">
<meta property="og:url" content="<?= $URL ?>">
<meta property="og:title" content="Un día como hoy, <?= $h($nombre) ?>">
<meta property="og:description" content="<?= $h($desc) ?>">
<meta property="og:image" content="https://acostacaly.com/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#070b14">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<script type="application/ld+json"><?= json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) ?></script>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#070b14;color:#e9eef7;font:16px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;padding:28px 18px 60px;
  background-image:radial-gradient(60% 40% at 0% 0%,rgba(52,224,180,.18),transparent 70%)}
main{max-width:680px;margin:0 auto}
.marca{font-family:Georgia,serif;font-size:34px;letter-spacing:-.02em;color:#e9eef7;text-decoration:none}
.marca i{font-style:normal;color:#34e0b4}
nav.migas{font-size:13px;color:#9aa3b2;margin-top:18px} nav.migas a{color:#9aa3b2}
h1{font-family:Georgia,serif;font-weight:400;font-size:34px;line-height:1.15;margin-top:8px}
h2{font-family:Georgia,serif;font-weight:400;font-size:24px;margin-top:36px}
p{color:#c3cad6;margin-top:12px}
ul.ef{list-style:none;margin-top:14px}
ul.ef li{display:flex;gap:14px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07);color:#c3cad6}
ul.ef b{flex:none;width:64px;color:#34e0b4;font-variant-numeric:tabular-nums}
ul.ef a{color:#9aa3b2;font-size:13px;white-space:nowrap}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.chips span{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:999px;padding:6px 12px;font-size:14px;color:#c3cad6}
.pag{display:flex;justify-content:space-between;gap:10px;margin-top:36px;flex-wrap:wrap}
.pag a{color:#e9eef7;text-decoration:none;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:10px 16px;font-size:14px}
.btn{display:inline-block;margin-top:28px;padding:13px 22px;border-radius:14px;background:#34e0b4;color:#070b14;font-weight:600;text-decoration:none}
footer{margin-top:40px;font-size:13px;color:#9aa3b2} footer a{color:#9aa3b2}
@media (prefers-color-scheme:light){body{background:#eef2f7;color:#0d1320;background-image:none}.marca,h1,h2{color:#0d1320}p,ul.ef li,.chips span{color:#334}
  ul.ef li{border-color:rgba(0,0,0,.08)}ul.ef b{color:#0a8a6b}.chips span,.pag a{background:#fff;border-color:rgba(0,0,0,.06);color:#0d1320}}
</style>
</head>
<body>
<main>
  <a class="marca" href="/">Hoy<i>.</i></a>
  <nav class="migas"><a href="/">Inicio</a> › <?= $esHoy ? 'Un día como hoy' : '<a href="/un-dia-como-hoy/">Un día como hoy</a> › ' . $h($nombre) ?></nav>
  <h1>Un día como hoy, <?= $h($nombre) ?></h1>
  <p><?= $h($intro) ?></p>
<?php if ($conm): ?>
  <h2>Se conmemora</h2>
  <div class="chips"><?php foreach ($conm as $e => $x) echo '<span>' . $h($e) . '</span>'; ?></div>
<?php endif; if ($enCol): ?>
  <h2>En Colombia</h2>
  <?= $lista($enCol, true) ?>
<?php endif; if ($sel): ?>
  <h2>Hechos destacados</h2>
  <?= $lista($sel) ?>
<?php endif; if ($eventos): ?>
  <h2>Otros acontecimientos</h2>
  <?= $lista($eventos) ?>
<?php endif; if ($nac): ?>
  <h2>Nacimientos</h2>
  <?= $lista($nac) ?>
<?php endif; if ($fal): ?>
  <h2>Fallecimientos</h2>
  <?= $lista($fal) ?>
<?php endif; ?>
  <nav class="pag" aria-label="Otros días">
    <a href="/un-dia-como-hoy/<?= $slug($ant['mday'], $ant['mon']) ?>/">‹ <?= $h($ant['mday'] . ' de ' . $MESES[$ant['mon'] - 1]) ?></a>
    <a href="/un-dia-como-hoy/<?= $slug($sig['mday'], $sig['mon']) ?>/"><?= $h($sig['mday'] . ' de ' . $MESES[$sig['mon'] - 1]) ?> ›</a>
  </nav>
  <a class="btn" href="/">Ver más de hoy en Hoy</a>
  <footer>Textos de <a href="https://es.wikipedia.org/" rel="noopener" target="_blank">Wikipedia en español</a>, bajo licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" rel="noopener license" target="_blank">CC BY-SA 4.0</a>. Cada hecho enlaza a su artículo.
    <br><a href="/dolar-hoy/">Dólar hoy en Colombia</a> · <a href="/festivos/2027/">Festivos de Colombia 2027</a></footer>
</main>
</body>
</html>
