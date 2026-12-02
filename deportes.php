<?php
/**
 * Datos deportivos del portal (fútbol): partidos y tablas por competición.
 *   deportes.php?partidos=1      → partidos de todas las ligas (calendario por meses cada 30 min + capa del día cada minuto)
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

// Nombres de selecciones en español (ESPN los entrega en inglés) y categorías U17/U20 → Sub-17/Sub-20
function pais($n) {
    static $M = ['Japan' => 'Japón', 'Egypt' => 'Egipto', 'Brazil' => 'Brasil', 'Argentina' => 'Argentina', 'Uruguay' => 'Uruguay', 'Paraguay' => 'Paraguay', 'Chile' => 'Chile', 'Peru' => 'Perú', 'Ecuador' => 'Ecuador', 'Bolivia' => 'Bolivia', 'Venezuela' => 'Venezuela',
        'Mexico' => 'México', 'United States' => 'Estados Unidos', 'USA' => 'Estados Unidos', 'Canada' => 'Canadá', 'Costa Rica' => 'Costa Rica', 'Honduras' => 'Honduras', 'Panama' => 'Panamá', 'Jamaica' => 'Jamaica', 'Haiti' => 'Haití', 'El Salvador' => 'El Salvador', 'Guatemala' => 'Guatemala',
        'Spain' => 'España', 'France' => 'Francia', 'Germany' => 'Alemania', 'Italy' => 'Italia', 'England' => 'Inglaterra', 'Portugal' => 'Portugal', 'Netherlands' => 'Países Bajos', 'Belgium' => 'Bélgica', 'Croatia' => 'Croacia', 'Serbia' => 'Serbia', 'Switzerland' => 'Suiza', 'Poland' => 'Polonia',
        'Sweden' => 'Suecia', 'Norway' => 'Noruega', 'Denmark' => 'Dinamarca', 'Austria' => 'Austria', 'Scotland' => 'Escocia', 'Wales' => 'Gales', 'Ireland' => 'Irlanda', 'Republic of Ireland' => 'Irlanda', 'Ukraine' => 'Ucrania', 'Czechia' => 'Chequia', 'Czech Republic' => 'Chequia', 'Turkey' => 'Turquía', 'Türkiye' => 'Turquía', 'Greece' => 'Grecia', 'Russia' => 'Rusia',
        'Morocco' => 'Marruecos', 'Senegal' => 'Senegal', 'Nigeria' => 'Nigeria', 'Ghana' => 'Ghana', 'Cameroon' => 'Camerún', 'Ivory Coast' => 'Costa de Marfil', "Côte d'Ivoire" => 'Costa de Marfil', 'Tunisia' => 'Túnez', 'Algeria' => 'Argelia', 'South Africa' => 'Sudáfrica', 'Mali' => 'Malí', 'Burkina Faso' => 'Burkina Faso', 'Zambia' => 'Zambia',
        'South Korea' => 'Corea del Sur', 'Korea Republic' => 'Corea del Sur', 'North Korea' => 'Corea del Norte', 'China' => 'China', 'China PR' => 'China', 'Australia' => 'Australia', 'New Zealand' => 'Nueva Zelanda', 'Saudi Arabia' => 'Arabia Saudita', 'Qatar' => 'Catar', 'Iran' => 'Irán', 'Iraq' => 'Irak', 'United Arab Emirates' => 'Emiratos Árabes', 'Uzbekistan' => 'Uzbekistán', 'Indonesia' => 'Indonesia', 'New Caledonia' => 'Nueva Caledonia', 'Fiji' => 'Fiyi', 'Tahiti' => 'Tahití'];
    $suf = ''; if (preg_match('/\s+(?:U-?|Sub-?)(\d{2})$/i', $n, $m)) { $suf = ' Sub-' . $m[1]; $n = trim(substr($n, 0, -strlen($m[0]))); }
    $n = preg_replace('/\s+(Women|W)$/i', '', $n);
    return ($M[$n] ?? $n) . $suf;
}
function salir($code, $data) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function trae_varios($urls, $timeout = 12, $alLlegar = null) {
    $mh = curl_multi_init(); $hs = []; $out = [];
    foreach ($urls as $k => $u) {
        $h = curl_init($u);
        curl_setopt_array($h, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_ENCODING => '', CURLOPT_USERAGENT => 'Mozilla/5.0 (portal Hoy)']);
        curl_multi_add_handle($mh, $h); $hs[(int)$h] = [$k, $h];
    }
    $listo = function ($h) use (&$hs, &$out, $mh, $alLlegar) {
        [$k] = $hs[(int)$h];
        $j = curl_getinfo($h, CURLINFO_HTTP_CODE) == 200 ? json_decode(curl_multi_getcontent($h), true) : null;
        curl_multi_remove_handle($mh, $h); curl_close($h); unset($hs[(int)$h]);
        if ($alLlegar) $alLlegar($k, $j); else $out[$k] = $j;
    };
    do {
        $st = curl_multi_exec($mh, $act);
        while ($inf = curl_multi_info_read($mh)) $listo($inf['handle']);
        if ($act) curl_multi_select($mh, 1);
    } while ($act && $st == CURLM_OK);
    foreach ($hs as [$k, $h]) $listo($h);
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
    @ini_set('memory_limit', '256M'); @set_time_limit(60);
    // Dos capas: un calendario base (−10 a +40 días, se renueva cada 30 min) y una capa en vivo
    // (ayer, hoy y mañana, cada minuto). Así los marcadores en vivo no dependen de descargar todo.
    $tz = new DateTimeZone('America/Bogota'); $hoy = new DateTime('now', $tz);
    $f = fn($d) => (clone $hoy)->modify("$d days")->format('Ymd');
    $comps = array_merge(array_keys($LIGAS), array_keys($SELECCION));
    $baseF = "$DIR/dep-base.json"; $vivoF = "$DIR/dep-vivo.json";
    $lee = fn($p) => is_file($p) ? (json_decode(file_get_contents($p), true) ?: null) : null;
    $junta = function ($res) use ($SELECCION) {
        $ligas = [];
        foreach ($res as $k => $evs) {
            [$l] = explode('|', $k);
            foreach ($evs as $p) {
                if (isset($SELECCION[$l])) {
                    if (stripos($p['loc']['full'] . $p['vis']['full'], 'Colombia') === false) continue;
                    $p['comp'] = $SELECCION[$l];
                    foreach (['loc', 'vis'] as $lado) foreach (['n', 'full'] as $c) $p[$lado][$c] = pais($p[$lado][$c]);
                    $ligas['seleccion'][$p['id']] = $p;
                } else $ligas[$l][$p['id']] = $p;
            }
        }
        return $ligas;
    };
    // ESPN acepta un día (Ymd) o un mes (Ym) en "dates", no rangos
    $descarga = function ($fechas, $timeout) use ($comps, $BASE, $junta) {
        $urls = [];
        foreach ($comps as $l) foreach ($fechas as $d) $urls["$l|$d"] = "$BASE/site/v2/sports/soccer/$l/scoreboard?limit=300&dates=$d";
        $res = []; $ok = 0;
        trae_varios($urls, $timeout, function ($k, $j) use (&$res, &$ok) {
            if (!is_array($j)) return; $ok++;
            $res[$k] = array_values(array_filter(array_map('partido', $j['events'] ?? [])));
        });
        return $ok ? $junta($res) : null;
    };
    // Si ESPN rechaza al servidor, se respeta: no se vuelve a intentar en 30 minutos (los celulares consultan directo)
    $pausaF = "$DIR/dep-pausa.txt";
    $enPausa = is_file($pausaF) && time() - filemtime($pausaF) < 1800;
    $renueva = function ($archivo, $ttl, $fn) use ($lee, $pausaF, &$enPausa) {
        $d = $lee($archivo);
        if ($enPausa || ($d && time() - ($d['t'] ?? 0) < $ttl)) return $d;
        $lk = @fopen($archivo . '.lock', 'c');
        if ($lk && !flock($lk, LOCK_EX | LOCK_NB)) return $d;   // otro proceso ya lo está renovando: se sirve lo que hay
        $n = $fn();
        if ($n === null) { @touch($pausaF); $enPausa = true; }
        if ($n !== null) { $d = ['t' => time(), 'ligas' => $n]; @file_put_contents($archivo, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX); }
        if ($lk) { flock($lk, LOCK_UN); fclose($lk); }
        return $d;
    };
    $meses = array_values(array_unique([substr($f(-10), 0, 6), substr($f(0), 0, 6), substr($f(40), 0, 6)]));
    $dias = (int)$hoy->format('G') < 5 ? [$f(-1), $f(0)] : [$f(0)];
    $base = $renueva($baseF, 3600, fn() => $descarga($meses, 25));
    $vivo = $renueva($vivoF, 90, fn() => $descarga($dias, 8));
    if (!$base && !$vivo) salir(502, ['error' => 'Sin datos deportivos por ahora', 'pausa' => $enPausa]);
    $ligas = $base['ligas'] ?? [];
    foreach (($vivo['ligas'] ?? []) as $l => $ps) foreach ($ps as $id => $p) $ligas[$l][$id] = $p;   // lo en vivo manda
    foreach ($ligas as $l => $ps) { $ps = array_values($ps); usort($ps, fn($a, $b) => strcmp($a['f'], $b['f'])); $ligas[$l] = $ps; }
    if (!isset($ligas['seleccion'])) $ligas['seleccion'] = [];
    header('Cache-Control: public, max-age=45');
    echo json_encode(['act' => gmdate('c', $vivo['t'] ?? $base['t']), 'base' => gmdate('c', $base['t'] ?? 0), 'pausa' => $enPausa, 'ligas' => $ligas], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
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
