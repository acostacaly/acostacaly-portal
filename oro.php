<?php
/**
 * Precio de la onza troy de oro (XAU) en dólares, con un año de cierres diarios.
 *  - Precio al momento: gold-api.com (gratis, sin clave). Se renueva cada 10 minutos.
 *  - Cierres diarios: currency-api de fawazahmed0 (jsDelivr, gratis, sin clave), una consulta por fecha.
 *    Cada fecha se guarda para siempre en la caché, así que tras la primera vez solo se pide la del día.
 * Todos los visitantes leen la misma copia del servidor (cache/oro1.json); nunca consultan las fuentes.
 * Si una fuente falla se queda la copia anterior. Los pesos los calcula la app con la TRM oficial.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=300');
header('X-Robots-Tag: noindex');
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$CF = "$DIR/oro1.json";        // respuesta lista para servir
$HF = "$DIR/oro-hist.json";    // cierres guardados: { "AAAA-MM-DD": precio }
$FRESCO = 600;

if (is_file($CF) && time() - filemtime($CF) < $FRESCO) { readfile($CF); exit; }

// Solo un proceso renueva a la vez; los demás sirven la copia que haya.
$lk = @fopen("$DIR/oro.lock", 'c');
if ($lk && !flock($lk, LOCK_EX | LOCK_NB)) {
    if (is_file($CF)) { readfile($CF); exit; }
    flock($lk, LOCK_EX);
    if (is_file($CF) && time() - filemtime($CF) < $FRESCO) { readfile($CF); exit; }
}

function traer(array $urls, $to = 10) {
    $mh = curl_multi_init(); $hs = [];
    foreach ($urls as $k => $u) {
        $c = curl_init($u);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_FOLLOWLOCATION => 1, CURLOPT_TIMEOUT => $to, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => 'Mozilla/5.0 PortalHoy/1 (acostacaly.com)']);
        curl_multi_add_handle($mh, $c); $hs[$k] = $c;
    }
    do { curl_multi_exec($mh, $run); if ($run) curl_multi_select($mh, 1); } while ($run);
    $o = [];
    foreach ($hs as $k => $c) { $o[$k] = curl_getinfo($c, CURLINFO_HTTP_CODE) == 200 ? curl_multi_getcontent($c) : ''; curl_multi_remove_handle($mh, $c); curl_close($c); }
    curl_multi_close($mh);
    return $o;
}
$ok = fn($v) => is_numeric($v) && $v > 100 && $v < 100000;

$prev = is_file($CF) ? (json_decode(@file_get_contents($CF), true) ?: []) : [];
$hist = is_file($HF) ? (json_decode(@file_get_contents($HF), true) ?: []) : [];

// Fechas que faltan (último año y algo más). El archivo de la fecha D trae el precio de las 00:00 UTC de D.
$hoyU = gmdate('Y-m-d');
$falta = [];
for ($i = 0; $i <= 372; $i++) {
    $d = gmdate('Y-m-d', strtotime("-$i day"));
    if (!isset($hist[$d]) || ($d === $hoyU && !$ok($hist[$d]))) $falta[] = $d;
}
foreach (array_keys($hist) as $d) if ($d < gmdate('Y-m-d', strtotime('-380 day'))) unset($hist[$d]);
$falta = array_slice($falta, 0, 60);   // máximo 60 fechas por vuelta (la primera vez se completa en pocas visitas)

$urls = ['spot' => 'https://api.gold-api.com/price/XAU'];
foreach ($falta as $d) $urls["h$d"] = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@$d/v1/currencies/xau.json";
$r = traer($urls);

// Respaldo para las fechas que jsDelivr no dio
$otra = [];
foreach ($falta as $d) if (!$r["h$d"]) $otra["h$d"] = "https://$d.currency-api.pages.dev/v1/currencies/xau.json";
if ($otra) $r = array_merge($r, traer(array_slice($otra, 0, 20, true)));

foreach ($falta as $d) {
    $j = json_decode($r["h$d"] ?? '', true);
    $v = $j['xau']['usd'] ?? null;
    if ($ok($v)) $hist[$d] = round((float) $v, 2);
    elseif ($d < gmdate('Y-m-d', strtotime('-3 day')) && !empty($r["h$d"])) $hist[$d] = 0;   // fecha que la fuente no tiene: no volver a pedirla
}
ksort($hist);
@file_put_contents($HF, json_encode($hist), LOCK_EX);

// Precio al momento
$spot = $prev['spot'] ?? null;
$js = json_decode($r['spot'] ?? '', true);
if ($js && $ok($js['price'] ?? null)) {
    $t = strtotime($js['updatedAt'] ?? '') ?: time();
    $spot = ['v' => round((float) $js['price'], 2), 't' => gmdate('c', $t)];
}

// Cierres por día de mercado: el archivo de D es el cierre de D-1. Sábados y domingos no cuentan.
$cierres = [];
foreach ($hist as $d => $v) {
    if (!$ok($v)) continue;
    $c = gmdate('Y-m-d', strtotime("$d -1 day"));
    if ((int) gmdate('N', strtotime($c)) >= 6) continue;
    $cierres[$c] = $v;
}
ksort($cierres);

if (!$spot && !$cierres) {
    if ($prev) { @touch($CF); readfile($CF); exit; }
    http_response_code(503); echo json_encode(['error' => 'sin datos']); exit;
}

// Día de mercado (hora de Nueva York): el oro abre el domingo a las 6 p. m. y cada día hace una pausa de 5 a 6 p. m.
// Lo que se negocia desde las 6 p. m. cuenta para el día siguiente, así que la sesión del lunes empieza el domingo en la noche.
// El precio del fin de semana (vie 5 p. m. a dom 6 p. m.) es el cierre del viernes.
$NY = new DateTimeZone('America/New_York');
$diaSesion = function ($ts) use ($NY) {
    $d = (new DateTime('@' . ($ts + 6 * 3600)))->setTimezone($NY);
    while ((int) $d->format('N') >= 6) $d->modify('-1 day');
    return $d->format('Y-m-d');
};
$abierto = function ($ts) use ($NY) {
    $d = (new DateTime('@' . $ts))->setTimezone($NY);
    $n = (int) $d->format('N'); $h = (int) $d->format('G');
    if ($n === 6 || ($n === 7 && $h < 18) || ($n === 5 && $h >= 17)) return false;
    return $h !== 17;
};
$ahora = time();
$ab = $spot ? $abierto($ahora) : false;
$dSpot = $spot ? $diaSesion($ab ? $ahora : min($ahora, strtotime($spot['t']))) : array_key_last($cierres);
while ((int) gmdate('N', strtotime($dSpot)) >= 6) $dSpot = gmdate('Y-m-d', strtotime("$dSpot -1 day"));
$ant = null;
foreach ($cierres as $d => $v) if ($d < $dSpot) $ant = ['d' => $d, 'v' => $v];
$v = $spot ? $spot['v'] : end($cierres);

$serie = [];
foreach ($cierres as $d => $x) if ($d < $dSpot) $serie[] = [$d, $x];
$serie[] = [$dSpot, $v];

$out = json_encode([
    'v' => $v,                                // US$ por onza troy
    't' => $spot ? $spot['t'] : null,         // hora del precio (UTC)
    'd' => $dSpot,                            // día de mercado al que corresponde
    'ab' => $ab,                              // mercado abierto ahora (si no, v es el último cierre)
    'ant' => $ant,                            // cierre anterior {d, v}
    'h' => array_slice($serie, -400),         // [[fecha, precio], ...] ascendente
    'f' => ['spot' => $spot ? 'gold-api.com' : null, 'hist' => 'currency-api (fawazahmed0)', 'falta' => count($falta)],
]);
@file_put_contents($CF, $out, LOCK_EX);
if (count($falta) > 30) @touch($CF, time() - $FRESCO + 20);   // aún falta historia: la próxima visita (en 20 s o más) trae otra tanda
echo $out;
