<?php
/**
 * Página indexable "Dólar hoy en Colombia" (TRM oficial).
 * Datos: Superintendencia Financiera vía datos.gov.co (conjunto 32sa-8pi3), el mismo que usa el portal.
 * El valor va en el HTML (no depende de JavaScript) para que los buscadores lo lean.
 * Caché: ../cache/trm-pagina.json, 30 minutos; si la fuente falla se usa la última copia buena.
 */
date_default_timezone_set('America/Bogota');
header('Content-Type: text/html; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const FUENTE = 'https://www.datos.gov.co/resource/32sa-8pi3.json?$select=valor,vigenciadesde,vigenciahasta&$order=vigenciadesde%20DESC&$limit=60';
const TTL = 1800;
$CACHE_DIR = dirname(__DIR__) . '/cache';
$CACHE = $CACHE_DIR . '/trm-pagina.json';

function traer($url) {
    if (!function_exists('curl_init')) return null;
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3,
        CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 10, CURLOPT_ENCODING => '',
        CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; PortalHoy/4; +https://acostacaly.com/)',
    ]);
    $r = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    return ($r !== false && $code === 200) ? $r : null;
}
function filas($json) {
    $j = json_decode((string) $json, true);
    if (!is_array($j)) return null;
    $o = [];
    foreach ($j as $r) {
        if (!isset($r['valor'], $r['vigenciadesde'])) continue;
        $de = substr($r['vigenciadesde'], 0, 10); $a = substr($r['vigenciahasta'] ?? $r['vigenciadesde'], 0, 10);
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $de) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $a)) continue;
        $v = (float) $r['valor'];
        if ($v < 500 || $v > 20000) continue;   // descarta datos absurdos
        $o[] = ['v' => $v, 'de' => $de, 'a' => $a];
    }
    usort($o, fn($x, $y) => strcmp($y['de'], $x['de']));
    return count($o) >= 2 ? $o : null;
}

// ---------- Datos ----------
$guardado = is_file($CACHE) ? json_decode((string) @file_get_contents($CACHE), true) : null;
$T = is_array($guardado['t'] ?? null) ? $guardado['t'] : null;
if (!$T || (time() - (int) ($guardado['ts'] ?? 0)) > TTL) {
    $nuevo = filas(traer(FUENTE));
    if ($nuevo) {
        $T = $nuevo;
        if (is_dir($CACHE_DIR) || @mkdir($CACHE_DIR, 0755, true)) @file_put_contents($CACHE, json_encode(['ts' => time(), 't' => $T]), LOCK_EX);
    }
}

$h = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
$nf = fn($v) => number_format($v, 2, ',', '.');
$DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
$MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
$fecha = function ($ymd, $dia = true, $anio = true) use ($DIAS, $MESES) {
    $t = strtotime($ymd . ' 12:00');
    $s = date('j', $t) . ' de ' . $MESES[date('n', $t) - 1] . ($anio ? ' de ' . date('Y', $t) : '');
    return $dia ? $DIAS[date('w', $t)] . ' ' . $s : $s;
};
$rango = function ($de, $a) use ($fecha, $DIAS) {
    if ($de === $a) return $fecha($de, true, false);
    if (substr($de, 0, 7) === substr($a, 0, 7)) return $DIAS[date('w', strtotime($de))] . ' ' . date('j', strtotime($de)) . ' al ' . $fecha($a, true, false);
    return $fecha($de, true, false) . ' al ' . $fecha($a, true, false);
};
$corta = fn($ymd) => date('j', strtotime($ymd)) . ' ' . substr($MESES[date('n', strtotime($ymd)) - 1], 0, 3);

$hoy = date('Y-m-d');
$URL = 'https://acostacaly.com/dolar-hoy/';

if (!$T) {
    http_response_code(503); header('Retry-After: 600');
    echo '<!doctype html><html lang="es-CO"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
       . '<title>Dólar hoy en Colombia · Hoy</title><body style="font:16px system-ui;background:#070b14;color:#e9eef7;padding:30px">'
       . '<p>No pudimos traer la TRM en este momento. Intenta de nuevo en unos minutos o mírala en <a style="color:#34e0b4" href="/">Hoy</a>.</p></body></html>';
    exit;
}

$i = 0;
foreach ($T as $k => $r) { if ($r['de'] <= $hoy && $r['a'] >= $hoy) { $i = $k; break; } }
if (!($T[$i]['de'] <= $hoy)) { foreach ($T as $k => $r) { if ($r['de'] <= $hoy) { $i = $k; break; } } }
$act = $T[$i];
$ant = $T[$i + 1] ?? null;
$man = ($i > 0 && $T[$i - 1]['de'] > $hoy) ? $T[$i - 1] : null;
$dif = $ant ? $act['v'] - $ant['v'] : 0;
$pct = $ant ? $dif / $ant['v'] * 100 : 0;
$serie = array_reverse(array_slice($T, $i, 30));
$vals = array_column($serie, 'v');
$min = min($vals); $max = max($vals); $prom = array_sum($vals) / count($vals);
$iMin = array_search($min, $vals); $iMax = array_search($max, $vals);

$rumbo = abs($dif) < 0.005 ? 'se mantiene igual' : ($dif > 0 ? 'sube' : 'baja');
$cambio = $ant ? ($rumbo === 'se mantiene igual'
    ? "Se mantiene igual frente a la TRM anterior (\${$nf($ant['v'])})."
    : ucfirst($rumbo) . ' $' . $nf(abs($dif)) . ' (' . number_format(abs($pct), 2, ',', '.') . ' %) frente a la TRM anterior, que fue de $' . $nf($ant['v']) . '.') : '';
$vigencia = $act['de'] === $act['a'] ? 'Rige el ' . $fecha($act['de']) . '.' : 'Rige del ' . $rango($act['de'], $act['a']) . '.';

$titulo = 'Dólar hoy en Colombia: TRM del ' . $fecha($hoy, false) . ' · Hoy';
$desc = 'El dólar hoy en Colombia (' . $fecha($hoy, true) . ') tiene una TRM oficial de $' . $nf($act['v']) . ' pesos. '
      . ($ant ? ucfirst($rumbo) . ' frente a la anterior. ' : '') . 'Mira cómo ha cambiado en los últimos 30 días.';

// Gráfico simple en SVG (sin JavaScript)
$W = 640; $H = 170; $pad = 8; $n = count($vals); $amp = max($max - $min, 1);
$px = fn($k) => round($pad + ($n > 1 ? $k * ($W - 2 * $pad) / ($n - 1) : 0), 1);
$py = fn($v) => round($pad + ($max - $v) * ($H - 2 * $pad) / $amp, 1);
$pts = []; foreach ($vals as $k => $v) $pts[] = $px($k) . ',' . $py($v);
$linea = implode(' ', $pts);
$area = $px(0) . ',' . $H . ' ' . $linea . ' ' . $px($n - 1) . ',' . $H;

$ld = ['@context' => 'https://schema.org', '@graph' => [
    ['@type' => 'WebPage', '@id' => $URL, 'url' => $URL, 'name' => 'Dólar hoy en Colombia', 'description' => $desc, 'inLanguage' => 'es-CO',
     'dateModified' => date('c'), 'isPartOf' => ['@id' => 'https://acostacaly.com/#website']],
    ['@type' => 'BreadcrumbList', 'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Hoy', 'item' => 'https://acostacaly.com/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'Dólar hoy', 'item' => $URL]]],
]];

header('Cache-Control: public, max-age=600');
header('Last-Modified: ' . gmdate('D, d M Y H:i:s', (int) ($guardado['ts'] ?? time())) . ' GMT');
?><!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= $h($titulo) ?></title>
<meta name="description" content="<?= $h($desc) ?>">
<link rel="canonical" href="<?= $URL ?>">
<meta name="robots" content="index, follow, max-snippet:-1">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Hoy">
<meta property="og:locale" content="es_CO">
<meta property="og:url" content="<?= $URL ?>">
<meta property="og:title" content="Dólar hoy en Colombia: $<?= $nf($act['v']) ?>">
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
.valor{margin-top:20px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:18px 20px}
.valor .k{font-size:13px;color:#9aa3b2;text-transform:uppercase;letter-spacing:.06em}
.valor .v{font-size:44px;font-weight:600;letter-spacing:-.02em;margin-top:2px;font-variant-numeric:tabular-nums}
.valor .v small{font-size:16px;color:#9aa3b2;font-weight:400;margin-left:6px}
.valor .c{font-size:15px;margin-top:4px} .sube{color:#ff8a8a} .baja{color:#34e0b4} .igual{color:#9aa3b2}
.res{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.res div{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:10px 14px;flex:1;min-width:140px}
.res b{display:block;font-size:20px;font-variant-numeric:tabular-nums} .res span{font-size:13px;color:#9aa3b2}
svg{display:block;width:100%;height:auto;margin-top:16px}
svg .l{fill:none;stroke:#34e0b4;stroke-width:2.5;stroke-linejoin:round} svg .a{fill:rgba(52,224,180,.12)}
.ejes{display:flex;justify-content:space-between;font-size:12px;color:#9aa3b2;margin-top:4px}
table{width:100%;border-collapse:collapse;margin-top:16px;font-variant-numeric:tabular-nums}
td,th{padding:9px 8px;border-bottom:1px solid rgba(255,255,255,.07);text-align:left}
th{color:#9aa3b2;font-weight:500;font-size:13px} td.r,th.r{text-align:right}
.btn{display:inline-block;margin-top:32px;padding:13px 22px;border-radius:14px;background:#34e0b4;color:#070b14;font-weight:600;text-decoration:none}
footer{margin-top:40px;font-size:13px;color:#9aa3b2} footer a{color:#9aa3b2}
@media (prefers-color-scheme:light){body{background:#eef2f7;color:#0d1320;background-image:none}.marca,h1,h2{color:#0d1320}p{color:#334}
  td,th{border-color:rgba(0,0,0,.08)}.valor,.res div{background:#fff;border-color:rgba(0,0,0,.06)}.baja{color:#0a8a6b}.sube{color:#c0392b}
  svg .l{stroke:#0a8a6b} svg .a{fill:rgba(10,138,107,.12)}}
</style>
</head>
<body>
<main>
  <a class="marca" href="/">Hoy<i>.</i></a>
  <nav class="migas"><a href="/">Inicio</a> › Dólar hoy</nav>
  <h1>Dólar hoy en Colombia</h1>
  <p>Hoy, <?= $h($fecha($hoy)) ?>, el dólar en Colombia tiene una TRM oficial de <b>$<?= $nf($act['v']) ?> pesos</b>. <?= $h($cambio) ?></p>

  <div class="valor">
    <div class="k">TRM de hoy</div>
    <div class="v">$<?= $nf($act['v']) ?><small>COP</small></div>
    <?php if ($ant): ?><div class="c <?= $rumbo === 'sube' ? 'sube' : ($rumbo === 'baja' ? 'baja' : 'igual') ?>"><?= $rumbo === 'sube' ? '▲' : ($rumbo === 'baja' ? '▼' : '=') ?> $<?= $nf(abs($dif)) ?> (<?= number_format(abs($pct), 2, ',', '.') ?> %)</div><?php endif; ?>
    <p style="font-size:13px;margin-top:6px"><?= $h($vigencia) ?></p>
  </div>
  <div class="res">
    <?php if ($man): ?><div><b>$<?= $nf($man['v']) ?></b><span>TRM para mañana, <?= $h($fecha($man['de'], true, false)) ?></span></div><?php endif; ?>
    <?php if ($ant): ?><div><b>$<?= $nf($ant['v']) ?></b><span>TRM anterior</span></div><?php endif; ?>
    <div><b>$<?= $nf($prom) ?></b><span>promedio de <?= $n ?> TRM</span></div>
  </div>

  <h2>Cómo ha cambiado el dólar</h2>
  <p>En las últimas <?= $n ?> TRM el dólar estuvo entre $<?= $nf($min) ?> (<?= $h($fecha($serie[$iMin]['de'], false, false)) ?>) y $<?= $nf($max) ?> (<?= $h($fecha($serie[$iMax]['de'], false, false)) ?>).</p>
  <svg viewBox="0 0 <?= $W ?> <?= $H ?>" role="img" aria-label="Gráfico de la TRM de las últimas <?= $n ?> vigencias"><polygon class="a" points="<?= $area ?>"/><polyline class="l" points="<?= $linea ?>"/></svg>
  <div class="ejes"><span><?= $h($corta($serie[0]['de'])) ?></span><span><?= $h($corta($serie[$n - 1]['de'])) ?></span></div>

  <h2>TRM de los últimos días</h2>
  <table>
    <tr><th>Fecha</th><th class="r">TRM</th><th class="r">Cambio</th></tr>
<?php foreach (array_slice($T, $man ? $i - 1 : $i, 15) as $k => $r):
    $prev = null; foreach ($T as $x) { if ($x['de'] < $r['de']) { $prev = $x; break; } }
    $d = $prev ? $r['v'] - $prev['v'] : null; ?>
    <tr><td><?= $h($rango($r['de'], $r['a'])) ?></td>
      <td class="r">$<?= $nf($r['v']) ?></td>
      <td class="r <?= $d === null ? '' : ($d > 0 ? 'sube' : ($d < 0 ? 'baja' : 'igual')) ?>"><?= $d === null ? '' : ($d > 0 ? '+' : ($d < 0 ? '−' : '')) . $nf(abs($d)) ?></td></tr>
<?php endforeach; ?>
  </table>

  <h2>¿Qué es la TRM?</h2>
  <p>La Tasa Representativa del Mercado (TRM) es el precio oficial del dólar en Colombia. La calcula y certifica la Superintendencia Financiera con el promedio de las compras y ventas de dólares que hacen los bancos y otras entidades el día hábil anterior. La TRM de los sábados, domingos y festivos es la misma del día hábil siguiente, por eso a veces rige varios días.</p>
  <h2>¿Por qué en la casa de cambio el dólar cuesta distinto?</h2>
  <p>La TRM es una referencia. Las casas de cambio y los bancos compran por debajo y venden por encima de ella para ganar en la operación, así que el precio que te dan en ventanilla casi nunca coincide con la TRM.</p>

  <a class="btn" href="/">Convertir monedas en Hoy</a>
  <footer>Fuente: Superintendencia Financiera de Colombia, publicada en datos.gov.co. Se actualiza cada 30 minutos. <a href="/festivos/2027/">Festivos de Colombia 2027</a> · <a href="/un-dia-como-hoy/">Un día como hoy</a></footer>
</main>
</body>
</html>
