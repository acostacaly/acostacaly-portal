<?php
// Monitor de fuentes de "Hoy.": qué feed o tendencia dejó de responder. Acceso: estado.php?k=CLAVE (la misma del panel de métricas).
date_default_timezone_set('America/Bogota');
header('X-Robots-Tag: noindex'); header('Cache-Control: no-store');
$kf = null; foreach ([dirname(__DIR__) . '/hoy-metricas/clave.txt', __DIR__ . '/cache/metricas/clave.txt'] as $p) if (is_file($p)) { $kf = $p; break; }
if (!$kf || !hash_equals(trim(file_get_contents($kf)), (string) ($_GET['k'] ?? ''))) { http_response_code(404); exit; }
header('Content-Type: text/html; charset=utf-8');
$DIR = __DIR__ . '/cache'; $h = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
$edad = fn($f) => is_file($f) ? (int) round((time() - filemtime($f)) / 60) : null;
// Feeds declarados en noticias.php
preg_match_all("/^\s*'([a-z0-9]+)'\s*=>\s*(?:GN\(|')/m", file_get_contents(__DIR__ . '/noticias.php'), $m);
$filas = []; $mal = 0;
$fallas = is_file("$DIR/fallas.json") ? (json_decode(file_get_contents("$DIR/fallas.json"), true) ?: []) : [];
foreach (array_unique($m[1]) as $k) {
    $f = "$DIR/v3-$k.json"; $it = is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : [];
    $n = count($it); $img = $n ? round(100 * count(array_filter($it, fn($x) => !empty($x['image']))) / $n) : 0;
    $ult = 0; foreach ($it as $x) $ult = max($ult, strtotime($x['date'] ?? '') ?: 0);
    $hUlt = $ult ? round((time() - $ult) / 3600, 1) : null; $e = $edad($f);
    $est = !$n ? 'mal' : ($e > 120 || $hUlt === null || $hUlt > 48 ? 'ojo' : 'ok'); if ($est !== 'ok') $mal++;
    $filas[] = [$k, $n, $img, $hUlt, $e, $est, $fallas[$k] ?? null];
}
usort($filas, fn($a, $b) => strcmp($a[5] === 'ok' ? 'z' : $a[5], $b[5] === 'ok' ? 'z' : $b[5]) ?: strcmp($a[0], $b[0]));
$soc = []; foreach (glob("$DIR/social-v*.json") as $f) $soc = json_decode(file_get_contents($f), true) ?: $soc;
$sf = glob("$DIR/social-v*.json"); $sfE = $sf ? $edad(end($sf)) : null;
$dep = is_file("$DIR/dep-partidos2.json") ? (json_decode(file_get_contents("$DIR/dep-partidos2.json"), true) ?: []) : [];
$extra = [
    ['Google Trends', count($soc['google'] ?? []), $sfE], ['Tendencias X (trends24)', count($soc['x'] ?? []), $sfE],
    ['Spotify Colombia (kworb)', count($soc['musica'] ?? []), $sfE], ['YouTube Colombia (kworb)', count($soc['yt'] ?? []), $sfE],
    ['Deportes: ligas con partidos', count($dep['ligas'] ?? []), $edad("$DIR/dep-partidos2.json")],
    ['Foto completa de noticias (todo.json)', is_file("$DIR/todo.json") ? count(json_decode(file_get_contents("$DIR/todo.json"), true)['feeds'] ?? []) : 0, $edad("$DIR/todo.json")],
];
foreach ($extra as $x) if (!$x[1]) $mal++;
?><!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Estado · Hoy.</title>
<style>body{font:14px/1.45 system-ui;margin:0;padding:18px;background:#0b1020;color:#e8ecf4}h1{font-size:20px;margin:0 0 4px}p{color:#9aa6bd;margin:0 0 16px}
table{border-collapse:collapse;width:100%;max-width:760px;margin-bottom:22px}td,th{padding:7px 8px;border-bottom:1px solid #22304d;text-align:left}th{color:#9aa6bd;font-weight:500;font-size:12.5px}
.ok{color:#34e0b4}.ojo{color:#ffb020}.mal{color:#ff4757;font-weight:700}td.n{text-align:right;font-variant-numeric:tabular-nums}</style>
<h1><?= $mal ? "<span class='mal'>$mal con problemas</span>" : "<span class='ok'>Todo funcionando</span>" ?></h1>
<p>Revisado <?= date('d/m/Y g:i a') ?>. "ojo" = sin renovar hace más de 2 h o sin notas nuevas en 48 h. "mal" = vacío.</p>
<table><tr><th>Tendencias y deportes</th><th>Elementos</th><th>Caché (min)</th></tr>
<?php foreach ($extra as $x): ?><tr><td><?= $h($x[0]) ?></td><td class="n <?= $x[1] ? 'ok' : 'mal' ?>"><?= $x[1] ?></td><td class="n"><?= $x[2] ?? '—' ?></td></tr><?php endforeach ?></table>
<table><tr><th>Feed</th><th>Notas</th><th>% con foto</th><th>Última nota (h)</th><th>Caché (min)</th><th></th><th>Fallas</th></tr>
<?php foreach ($filas as $f): ?><tr><td><?= $h($f[0]) ?></td><td class="n"><?= $f[1] ?></td><td class="n"><?= $f[2] ?>%</td><td class="n"><?= $f[3] ?? '—' ?></td><td class="n"><?= $f[4] ?? '—' ?></td><td class="<?= $f[5] ?>"><?= $f[5] ?></td><td class="n"><?= $f[6] ? $h($f[6]['n'] . ' (últ. ' . date('d/m g:i a', strtotime($f[6]['t'])) . ', código ' . $f[6]['code'] . ')') : '' ?></td></tr><?php endforeach ?></table>
