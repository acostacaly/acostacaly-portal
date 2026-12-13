<?php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
// Prueba: recibe por stdin una línea JSON por caso {fen, uci?} y responde con las jugadas legales, la FEN y el final.
define('HOY_LIGA', 1);
require __DIR__ . '/../../lib/ajedrez.php';
$claves = [];
while (($l = fgets(STDIN)) !== false) {
    $c = json_decode($l, true);
    if (!empty($c['reset'])) { $claves = []; }
    $e = ajLeer($c['fen']);
    if (!empty($c['reset'])) $claves[] = ajClave($e);
    $leg = array_map(fn($m) => ajCasilla($m[0]) . ajCasilla($m[1]) . $m[2], ajLegales($e)); sort($leg);
    $o = ['legales' => $leg, 'fen' => ajFen($e), 'jaque' => ajJaque($e)];
    if (isset($c['uci'])) { $m = ajBuscar($e, $c['uci']); if ($m) { $n = ajHacer($e, $m); $claves[] = ajClave($n); $o['nueva'] = ajFen($n); $o['final'] = ajFinal($n, $claves); } else $o['nueva'] = null; }
    echo json_encode($o), "\n";
}
