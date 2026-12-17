<?php
/**
 * Efemérides para la app (bloque "Un día como hoy" de Hoy y del scroll del inicio): lo de Colombia primero
 * y los hechos destacados del mundo después. Datos de Wikipedia en español (CC BY-SA 4.0), ver lib/efemerides.php.
 *   /efemerides.php?d=17&m=12   → esa fecha (sin parámetros: hoy en Colombia)
 * La respuesta se puede guardar un día en el navegador y en la CDN, así el servidor casi no trabaja aunque haya muchos usuarios.
 */
date_default_timezone_set('America/Bogota');
header('X-Content-Type-Options: nosniff');
require __DIR__ . '/lib/efemerides.php';

$d = (string) ($_GET['d'] ?? date('j')); $m = (string) ($_GET['m'] ?? date('n'));
if (!preg_match('/^[1-9]\d?$/', $d) || !preg_match('/^[1-9]\d?$/', $m) || !checkdate((int) $m, (int) $d, 2024)) {
    http_response_code(400); header('Content-Type: application/json; charset=utf-8'); echo '{"error":"fecha"}'; exit;
}
$E = efe_datos((int) $m, (int) $d);
header('Content-Type: application/json; charset=utf-8');
if (!$E) { http_response_code(503); header('Retry-After: 600'); header('Cache-Control: no-store'); echo '{"error":"fuente"}'; exit; }

$sal = fn($x, $c) => ['y' => $x['y'], 't' => efe_mayus(($x['pre'] ?? '') . $x['t']), 'u' => $x['u'], 'th' => $x['th'] ?? '', 'c' => $c];
$col = efe_colombia($E);
$colT = array_flip(array_column($col, 't'));
$mundo = array_values(array_filter(efe_por_anio($E['selected']), fn($x) => !isset($colT[$x['t']])));
$conm = array_keys(efe_conmemora($E, 8));

header('Cache-Control: public, max-age=21600');
echo json_encode([
    'fecha' => sprintf('%02d-%02d', $m, $d),
    'col' => array_map(fn($x) => $sal($x, 1), array_slice($col, 0, 10)),
    'mundo' => array_map(fn($x) => $sal($x, 0), $mundo),
    'conm' => $conm,
    'fuente' => 'Wikipedia en español, CC BY-SA 4.0',
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
