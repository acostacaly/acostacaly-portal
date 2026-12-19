<?php
// Métricas propias de "Hoy." — sin cookies ni servicios externos.
// POST (sendBeacon): {id, d0, ev:[ "nombre" | ["nombre", valor] ]}  → suma contadores del día.
// GET ?panel=CLAVE → panel con los últimos 30 días.
date_default_timezone_set('America/Bogota');
header('X-Robots-Tag: noindex');

function dir_datos() {
    foreach ([dirname(__DIR__) . '/hoy-metricas', __DIR__ . '/cache/metricas'] as $d) {
        if (is_dir($d) || @mkdir($d, 0755, true)) {
            if (is_writable($d)) {
                if (strpos($d, __DIR__) === 0 && !is_file("$d/.htaccess")) @file_put_contents("$d/.htaccess", "Require all denied\n");
                return $d;
            }
        }
    }
    http_response_code(500); exit;
}
$D = dir_datos();

// v128: los contadores del día van en 16 archivos (según el id de cada teléfono) en vez de uno solo. Antes cada envío
// leía y reescribía el archivo entero del día con candado: con miles de personas a la vez se hacía fila y frenaba todo el sitio.
function cubeta($id) { return sprintf('%x', crc32($id) % 16); }
function leerDia($D, $k) {
    $d = ['u' => [], 'n' => [], 's' => []];
    foreach (array_merge(["$D/$k.json"], glob("$D/$k.b?.json") ?: []) as $f) {
        $x = is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : [];
        $d['u'] += $x['u'] ?? [];
        foreach ($x['n'] ?? [] as $e => $c) $d['n'][$e] = ($d['n'][$e] ?? 0) + $c;
        foreach ($x['s'] ?? [] as $e => $v) { $o = $d['s'][$e] ?? [0, 0]; $d['s'][$e] = [$o[0] + $v[0], $o[1] + $v[1]]; }
    }
    return $d;
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents('php://input', false, null, 0, 20000);
    $j = json_decode($raw, true);
    if (!is_array($j) || !preg_match('/^[a-z0-9]{6,16}$/', $j['id'] ?? '') || !is_array($j['ev'] ?? null)) { http_response_code(204); exit; }
    $d0 = preg_match('/^\d{4}-\d{2}-\d{2}$/', $j['d0'] ?? '') ? $j['d0'] : date('Y-m-d');
    $hoy = date('Y-m-d');
    // v128: errores de la app con su mensaje y su lugar (archivo:línea), para saber QUÉ falló y no solo cuántas veces.
    if (is_array($j['er'] ?? null) && $j['er']) {
        $fe = fopen("$D/$hoy-err.json", 'c+');
        if ($fe) {
            flock($fe, LOCK_EX); $E = json_decode(stream_get_contents($fe) ?: '{}', true) ?: [];
            foreach (array_slice($j['er'], 0, 5) as $x) {
                if (!is_array($x)) continue;
                $m = mb_substr(preg_replace('/\s+/u', ' ', (string) ($x['m'] ?? '')), 0, 220, 'UTF-8'); if ($m === '') continue;
                $src = mb_substr(preg_replace('#^.*/#', '', (string) ($x['s'] ?? '')), 0, 60, 'UTF-8'); $l = (int) ($x['l'] ?? 0); $c = (int) ($x['c'] ?? 0); $v = (int) ($x['v'] ?? 0);
                $key = md5("$m|$src|$l|$c");
                if (!isset($E[$key]) && count($E) >= 300) continue;
                $o = $E[$key] ?? ['m' => $m, 's' => $src, 'l' => $l, 'c' => $c, 'n' => 0, 'p' => [], 'v' => $v, 't0' => date('H:i')];
                $o['n']++; $o['v'] = max($o['v'], $v); $o['t1'] = date('H:i'); $o['p'][$j['id']] = 1; if (count($o['p']) > 50) $o['p'] = array_slice($o['p'], -50, null, true);
                $E[$key] = $o;
            }
            ftruncate($fe, 0); rewind($fe); fwrite($fe, json_encode($E, JSON_UNESCAPED_UNICODE)); fflush($fe); flock($fe, LOCK_UN); fclose($fe);
        }
    }
    $f = "$D/$hoy.b" . cubeta($j['id']) . '.json';
    $fh = fopen($f, 'c+');
    if (!$fh) { http_response_code(204); exit; }
    flock($fh, LOCK_EX);
    $dat = json_decode(stream_get_contents($fh) ?: '{}', true) ?: [];
    $dat += ['u' => [], 'n' => [], 's' => []];
    if (!isset($dat['u'][$j['id']]) && count($dat['u']) >= 20000) { flock($fh, LOCK_UN); fclose($fh); http_response_code(204); exit; }   // tope diario contra abuso (por archivo)
    $dat['u'][$j['id']] = $d0;
    foreach (array_slice($j['ev'], 0, 120) as $e) {
        $v = null;
        if (is_array($e)) { $v = is_numeric($e[1] ?? null) ? (float)$e[1] : null; $e = $e[0] ?? ''; }
        if (!is_string($e) || !preg_match('/^[a-z0-9_:.\-]{1,40}$/', $e)) continue;
        if (!isset($dat['n'][$e]) && count($dat['n']) >= 1500) continue;   // tope de nombres distintos por día (evita llenar el disco)
        $dat['n'][$e] = ($dat['n'][$e] ?? 0) + 1;
        if ($v !== null && $v >= 0 && $v < 1e7) { $s = $dat['s'][$e] ?? [0, 0]; $dat['s'][$e] = [$s[0] + $v, $s[1] + 1]; }
    }
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($dat)); fflush($fh); flock($fh, LOCK_UN); fclose($fh);
    // Una vez al día: fuera los archivos de más de 90 días.
    $mk = "$D/limpieza.txt";
    if (!is_file($mk) || time() - filemtime($mk) > 86400) { @touch($mk); foreach (glob("$D/20*.json") ?: [] as $x) if (time() - filemtime($x) > 90 * 86400) @unlink($x); }
    http_response_code(204); exit;
}

// ---------- Panel ----------
if (!isset($_GET['panel'])) { http_response_code(404); exit; }
$kf = "$D/clave.txt";
if (!is_file($kf)) { $nueva = bin2hex(random_bytes(12)); @file_put_contents($kf, $nueva); }
$clave = trim(@file_get_contents($kf));
header('Content-Type: text/html; charset=utf-8');
if (!hash_equals($clave, (string)$_GET['panel'])) {
    if (isset($nueva)) { echo "<p style='font:16px system-ui;padding:30px'>Panel creado. Guarda este enlace:<br><b>https://{$_SERVER['HTTP_HOST']}/m.php?panel=$clave</b></p>"; exit; }
    http_response_code(403); echo 'Sin acceso'; exit;
}
$dias = [];
for ($i = 29; $i >= 0; $i--) { $k = date('Y-m-d', strtotime("-$i day")); $dias[$k] = leerDia($D, $k); if (!$dias[$k]['u'] && !$dias[$k]['n']) $dias[$k] = []; }
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$fila = []; $tot7 = []; $s7 = []; $k7 = array_slice(array_keys($dias), -7);
foreach ($dias as $k => $d) {
    $u = $d['u'] ?? []; $n = $d['n'] ?? [];
    $nuevos = array_keys(array_filter($u, fn($d0) => $d0 === $k));
    // retorno: de los nuevos de ese día, cuántos volvieron al día siguiente / en los 7 siguientes
    $sig = $dias[date('Y-m-d', strtotime("$k +1 day"))]['u'] ?? null;
    $r1 = $sig === null || !$nuevos ? null : count(array_intersect($nuevos, array_keys($sig)));
    $r7 = 0; $hay7 = false;
    if ($nuevos) { $vistos = [];
        for ($i = 1; $i <= 7; $i++) { $dd = date('Y-m-d', strtotime("$k +$i day")); if (isset($dias[$dd]) && $dias[$dd]) { $hay7 = true; $vistos += $dias[$dd]['u'] ?? []; } }
        $r7 = count(array_intersect($nuevos, array_keys($vistos))); }
    $tt = $d['s']['ttfc'] ?? null;
    $fila[$k] = ['u' => count($u), 'v' => $n['visita'] ?? 0, 'nu' => count($nuevos), 'r1' => $r1, 'r7' => $hay7 ? $r7 : null, 'tt' => $tt ? round($tt[0] / $tt[1]) : null, 'err' => $n['error_js'] ?? 0];
    if (in_array($k, $k7)) { foreach ($n as $e => $c) $tot7[$e] = ($tot7[$e] ?? 0) + $c; }
}
arsort($tot7);
$grupo = function ($pre) use ($tot7) { $o = []; foreach ($tot7 as $e => $c) if (strpos($e, $pre) === 0) $o[substr($e, strlen($pre))] = $c; return $o; };
$tabla = function ($titulo, $arr) use ($h) {
    if (!$arr) return "<section><h2>$titulo</h2><p class=v>Sin datos todavía.</p></section>";
    $mx = max($arr); $o = "<section><h2>$titulo</h2>";
    foreach ($arr as $k => $c) $o .= "<div class=b><span>{$h($k)}</span><i style='width:" . round($c / $mx * 100) . "%'></i><b>$c</b></div>";
    return $o . '</section>';
};
?><!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Métricas · Hoy.</title>
<style>body{font:14px/1.5 system-ui,sans-serif;background:#070b14;color:#e9eef7;margin:0;padding:24px;max-width:980px;margin:auto}h1{font-size:22px}h2{font-size:15px;color:#97a3b8;margin:26px 0 10px}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}td,th{padding:6px 8px;border-bottom:1px solid #1e2638;text-align:right}th{color:#97a3b8;font-weight:500}td:first-child,th:first-child{text-align:left}
.b{display:grid;grid-template-columns:150px 1fr 50px;gap:10px;align-items:center;margin:4px 0}.b i{height:8px;border-radius:6px;background:linear-gradient(90deg,#34e0b4,#4cc3ff)}.b b{text-align:right}.v{color:#5d6880}
.k{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.k div{background:#111a2c;border-radius:12px;padding:12px}.k b{display:block;font-size:24px}.k span{color:#97a3b8;font-size:12px}
section{background:#0d1320;border-radius:14px;padding:4px 16px 14px;margin-top:14px}</style>
<h1>Hoy. · métricas</h1>
<?php $u7 = []; foreach ($k7 as $k) $u7 += $dias[$k]['u'] ?? []; $nu7 = array_sum(array_map(fn($k) => $fila[$k]['nu'], $k7)); $tts = array_filter(array_map(fn($k) => $fila[$k]['tt'], $k7)); ?>
<div class="k"><div><b><?= count($u7) ?></b><span>personas, últimos 7 días</span></div><div><b><?= array_sum(array_map(fn($k) => $fila[$k]['v'], $k7)) ?></b><span>visitas, últimos 7 días</span></div>
<div><b><?= $nu7 ?></b><span>personas nuevas</span></div><div><b><?= $tts ? round(array_sum($tts) / count($tts)) . ' ms' : '—' ?></b><span>tiempo hasta ver noticias</span></div>
<div><b><?= $tot7['instalada'] ?? 0 ?></b><span>instalaciones como app</span></div><div><b><?= $tot7['error_js'] ?? 0 ?></b><span>errores de la app</span></div></div>
<section><h2>Día a día</h2><table><tr><th>Día</th><th>Personas</th><th>Visitas</th><th>Nuevas</th><th>Volvieron al día siguiente</th><th>Volvieron en 7 días</th><th>Carga (ms)</th><th>Errores</th></tr>
<?php foreach (array_reverse($fila, true) as $k => $f) { if (!$f['u']) continue; $pc = fn($x) => $x === null ? '—' : ($f['nu'] ? $x . ' (' . round($x / $f['nu'] * 100) . ' %)' : '—');
echo "<tr><td>$k</td><td>{$f['u']}</td><td>{$f['v']}</td><td>{$f['nu']}</td><td>{$pc($f['r1'])}</td><td>{$pc($f['r7'])}</td><td>" . ($f['tt'] ?? '—') . "</td><td>{$f['err']}</td></tr>"; } ?>
</table></section>
<?php // v128: errores de la app con mensaje y lugar, últimos 7 días (los más repetidos arriba)
$errs = [];
foreach ($k7 as $k) foreach ((is_file("$D/$k-err.json") ? (json_decode(file_get_contents("$D/$k-err.json"), true) ?: []) : []) as $key => $x) {
    $o = $errs[$key] ?? $x + ['dias' => [], 'per' => []]; if (isset($errs[$key])) $o['n'] += $x['n'];
    $o['dias'][$k] = 1; $o['per'] += $x['p'] ?? []; $o['v'] = max($o['v'] ?? 0, $x['v'] ?? 0); $errs[$key] = $o; }
uasort($errs, fn($a, $b) => $b['n'] <=> $a['n']);
echo '<section><h2>Errores de la app (últimos 7 días)</h2>';
if (!$errs) echo '<p class=v>Ninguno registrado.</p>';
foreach (array_slice($errs, 0, 40) as $x) echo '<div class=b style="display:block;padding:6px 0;border-bottom:1px solid #2a2924"><b>' . $x['n'] . '×</b> · ' . count($x['per']) . ' personas · v' . (int) $x['v'] . ' · ' . $h(implode(', ', array_keys($x['dias']))) . '<br><code>' . $h($x['m']) . '</code><br><span class=v>' . $h($x['s']) . ':' . (int) $x['l'] . ':' . (int) ($x['c'] ?? 0) . '</span></div>';
echo '</section>'; ?>
<?= $tabla('Secciones (últimos 7 días)', $grupo('tab:')) ?>
<?= $tabla('Noticias leídas por categoría', $grupo('leer:')) ?>
<?= $tabla('Herramientas de Más', $grupo('herr:')) ?>
<?= $tabla('Calculadoras de salud', $grupo('salud:')) ?>
<?php $otros = array_filter($tot7, fn($c, $e) => !preg_match('/^(tab|leer|herr|salud):/', $e), ARRAY_FILTER_USE_BOTH); echo $tabla('Otros eventos', $otros); ?>
</html>
