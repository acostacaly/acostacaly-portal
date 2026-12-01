<?php
/**
 * Datos deportivos del portal (fútbol): partidos y tablas por competición.
 *   deportes.php?partidos=1      → partidos del mes anterior, actual y siguiente de todas las ligas (caché 4 min)
 *   deportes.php?tabla=eng.1     → tabla de posiciones de una liga (caché 30 min)
 * Fuente: API pública de marcadores de ESPN. Se compacta para que el celular descargue poco.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=120');
header('X-Content-Type-Options: nosniff');

$BASE  = getenv('ESPN_BASE') ?: 'https://site.api.espn.com/apis';
$LIGAS = [
    'col.1'                 => 'Liga BetPlay',
    'col.copa'              => 'Copa Colombia',
    'conmebol.libertadores' => 'Libertadores',
    'conmebol.sudamericana' => 'Sudamericana',
    'uefa.champions'        => 'Champions',
    'eng.1'                 => 'Premier League',
    'esp.1'                 => 'LaLiga',
    'ita.1'                 => 'Serie A',
    'ger.1'                 => 'Bundesliga',
];
// La Selección Colombia (todas las categorías) se arma filtrando a Colombia en estas competiciones
$SELECCION = [
    'fifa.world' => 'Mundial', 'fifa.worldq.conmebol' => 'Eliminatorias', 'conmebol.america' => 'Copa América', 'fifa.friendly' => 'Amistoso',
    'fifa.world.u20' => 'Mundial Sub-20', 'fifa.world.u17' => 'Mundial Sub-17', 'fifa.olympics' => 'Juegos Olímpicos',
    'fifa.wwc' => 'Mundial Femenino', 'fifa.friendly.w' => 'Amistoso femenino', 'fifa.wworld.u17' => 'Mundial Femenino Sub-17', 'fifa.w.olympics' => 'Olímpicos femenino',
];
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);

function salir($code, $data) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function trae_varios($urls, $timeout = 12) {
    $mh = curl_multi_init(); $hs = [];
    foreach ($urls as $k => $u) {
        $h = curl_init($u);
        curl_setopt_array($h, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_ENCODING => '', CURLOPT_USERAGENT => 'Mozilla/5.0 (portal Hoy)']);
        curl_multi_add_handle($mh, $h); $hs[$k] = $h;
    }
    do { $st = curl_multi_exec($mh, $act); if ($act) curl_multi_select($mh, 1); } while ($act && $st == CURLM_OK);
    $out = [];
    foreach ($hs as $k => $h) {
        $code = curl_getinfo($h, CURLINFO_HTTP_CODE);
        $out[$k] = $code == 200 ? json_decode(curl_multi_getcontent($h), true) : null;
        curl_multi_remove_handle($mh, $h); curl_close($h);
    }
    curl_multi_close($mh);
    return $out;
}
function equipo($c) {
    $t = $c['team'] ?? [];
    return [
        'n'    => $t['shortDisplayName'] ?? ($t['displayName'] ?? ''),
        'full' => $t['displayName'] ?? '',
        'ab'   => $t['abbreviation'] ?? '',
        'logo' => $t['logo'] ?? '',
        'g'    => isset($c['score']) && $c['score'] !== '' ? $c['score'] : null,
        'win'  => !empty($c['winner']),
    ];
}
function partido($e) {
    $c = $e['competitions'][0] ?? [];
    $loc = $vis = null;
    foreach ($c['competitors'] ?? [] as $k) { if (($k['homeAway'] ?? '') === 'home') $loc = equipo($k); else $vis = equipo($k); }
    if (!$loc || !$vis) return null;
    $st = $e['status'] ?? []; $ty = $st['type'] ?? [];
    $nota = '';
    foreach ($c['notes'] ?? [] as $n) if (!empty($n['headline'])) { $nota = $n['headline']; break; }
    return [
        'id' => $e['id'] ?? '', 'f' => $e['date'] ?? '',
        'st' => $ty['state'] ?? 'pre',                 // pre | in | post
        'det' => $ty['shortDetail'] ?? ($ty['detail'] ?? ''),
        'min' => $st['displayClock'] ?? '',
        'loc' => $loc, 'vis' => $vis,
        'sede' => $c['venue']['fullName'] ?? '',
        'nota' => $nota,
    ];
}

if (isset($_GET['partidos'])) {
    $cache = "$DIR/dep-partidos2.json";
    if (is_file($cache) && time() - filemtime($cache) < 240) { readfile($cache); exit; }
    if (is_file($cache)) @touch($cache);   // evita descargas repetidas si llegan varias visitas a la vez
    $hoy = new DateTime('now', new DateTimeZone('America/Bogota'));
    $meses = [(clone $hoy)->modify('first day of last month')->format('Ym'), $hoy->format('Ym'), (clone $hoy)->modify('first day of next month')->format('Ym')];
    $urls = [];
    foreach (array_merge(array_keys($LIGAS), array_keys($SELECCION)) as $l)
        foreach ($meses as $m) $urls["$l|$m"] = "$BASE/site/v2/sports/soccer/$l/scoreboard?dates=$m" . (isset($SELECCION[$l]) ? '&lang=es&region=co' : '');
    $res = trae_varios($urls);
    $out = ['act' => gmdate('c'), 'ligas' => []];
    $sel = [];
    foreach ($res as $k => $j) {
        [$l] = explode('|', $k);
        if (!$j || empty($j['events'])) continue;
        foreach ($j['events'] as $e) {
            $p = partido($e); if (!$p) continue;
            if (isset($SELECCION[$l])) {
                if (stripos($p['loc']['full'] . $p['vis']['full'], 'Colombia') === false) continue;
                $p['comp'] = $SELECCION[$l];
                foreach (['loc', 'vis'] as $lado) foreach (['n', 'full'] as $c) $p[$lado][$c] = preg_replace(['/\bU-?(\d{2})\b/', '/\bSub-?(\d{2})\b/i'], 'Sub-$1', $p[$lado][$c]);
                $sel[$p['id']] = $p;
            } else {
                $out['ligas'][$l][$p['id']] = $p;
            }
        }
    }
    if (!$out['ligas'] && !$sel) {
        if (is_file($cache)) { readfile($cache); exit; }
        salir(502, ['error' => 'Sin datos deportivos por ahora']);
    }
    foreach ($out['ligas'] as $l => $ps) { $ps = array_values($ps); usort($ps, fn($a, $b) => strcmp($a['f'], $b['f'])); $out['ligas'][$l] = $ps; }
    $sel = array_values($sel); usort($sel, fn($a, $b) => strcmp($a['f'], $b['f']));
    $out['ligas']['seleccion'] = $sel;
    $json = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    @file_put_contents($cache, $json, LOCK_EX);
    echo $json; exit;
}

if (isset($_GET['tabla'])) {
    $l = (string) $_GET['tabla'];
    if (!isset($LIGAS[$l])) salir(400, ['error' => 'Liga no válida']);
    $cache = "$DIR/dep-tabla-" . preg_replace('/[^a-z0-9.]/', '', $l) . '.json';
    if (is_file($cache) && time() - filemtime($cache) < 1800) { readfile($cache); exit; }
    if (is_file($cache)) @touch($cache);
    $j = trae_varios(['t' => "$BASE/v2/sports/soccer/$l/standings"])['t'];
    if (!$j) { if (is_file($cache)) { readfile($cache); exit; } salir(502, ['error' => 'Tabla no disponible']); }
    $grupos = [];
    $hijos = $j['children'] ?? [['name' => $j['name'] ?? '', 'standings' => $j['standings'] ?? []]];
    foreach ($hijos as $g) {
        $filas = [];
        foreach ($g['standings']['entries'] ?? [] as $en) {
            $s = [];
            foreach ($en['stats'] ?? [] as $st) $s[$st['name'] ?? ''] = $st['displayValue'] ?? ($st['value'] ?? '');
            $t = $en['team'] ?? [];
            $filas[] = [
                'pos' => (int) ($s['rank'] ?? 0), 'n' => $t['shortDisplayName'] ?? ($t['displayName'] ?? ''),
                'logo' => $t['logos'][0]['href'] ?? '', 'pj' => $s['gamesPlayed'] ?? '', 'g' => $s['wins'] ?? '',
                'e' => $s['ties'] ?? '', 'p' => $s['losses'] ?? '', 'dg' => $s['pointDifferential'] ?? '', 'pts' => $s['points'] ?? '',
                'nota' => $en['note']['description'] ?? '', 'color' => $en['note']['color'] ?? '',
            ];
        }
        usort($filas, fn($a, $b) => ($a['pos'] ?: 99) <=> ($b['pos'] ?: 99));
        if ($filas) $grupos[] = ['n' => $g['name'] ?? '', 'filas' => $filas];
    }
    $json = json_encode(['liga' => $l, 'grupos' => $grupos, 'act' => gmdate('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    @file_put_contents($cache, $json, LOCK_EX);
    echo $json; exit;
}

salir(400, ['error' => 'Usa ?partidos=1 o ?tabla=liga']);
