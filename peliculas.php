<?php
/**
 * Películas y series (v146): la sección ampliada de Social › Películas.
 *  - En cines: la cartelera de cines en Colombia (TMDB, now_playing con región CO), con clasificación por edad,
 *    duración, géneros, calificación y tráiler.
 *  - Próximos estrenos en cines de Colombia (upcoming, región CO), por fecha.
 *  - En plataformas: lo más popular en Netflix, Prime Video, Disney+, Max, Apple TV+ y Paramount+ en Colombia
 *    (disponibilidad de JustWatch vía TMDB), películas y series.
 *  - Tendencia de la semana y las mejor calificadas.
 * La clave de TMDB vive fuera de la carpeta pública (../hoy-config/tmdb.txt, la misma de social.php); el repositorio es público.
 * Todo se arma en el servidor cada 6 horas (cache/pelis-v1.json) y se comparte con todos los visitantes; si TMDB falla
 * queda la copia anterior. Las fichas (reparto, tráiler, dónde verla) se guardan por título 3 días en cache/pelis-fichas/.
 *  ?f=movie:123 o ?f=tv:456 devuelve la ficha completa de un título.
 * Horarios por sala: ninguna cadena (Cine Colombia, Cinemark, Procinal…) tiene una fuente pública y gratis estable,
 * así que la app ofrece buscarlos con el título y la ciudad.
 */
@set_time_limit(60);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
date_default_timezone_set('America/Bogota');
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$FD = "$DIR/pelis-fichas";
if (!is_dir($FD)) @mkdir($FD, 0755, true);
$KF = dirname(__DIR__) . '/hoy-config/tmdb.txt';
if (!is_file($KF)) { http_response_code(503); echo '{"error":"sin clave"}'; exit; }
$KEY = trim((string) file_get_contents($KF));
$V4 = strpos($KEY, 'eyJ') === 0;
$API = getenv('HOY_TMDB_BASE') ?: 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p/';
$GEN = [28 => 'Acción', 12 => 'Aventura', 16 => 'Animación', 35 => 'Comedia', 80 => 'Crimen', 99 => 'Documental', 18 => 'Drama', 10751 => 'Familia',
    14 => 'Fantasía', 36 => 'Historia', 27 => 'Terror', 10402 => 'Música', 9648 => 'Misterio', 10749 => 'Romance', 878 => 'Ciencia ficción',
    53 => 'Suspenso', 10752 => 'Bélica', 37 => 'Western', 10770 => 'Película de TV', 10759 => 'Acción', 10762 => 'Infantil', 10763 => 'Noticias',
    10764 => 'Reality', 10765 => 'Ciencia ficción', 10766 => 'Novela', 10767 => 'Entrevistas', 10768 => 'Política'];

// Varias consultas a TMDB a la vez. Devuelve [clave => arreglo decodificado o null].
function tmdb(array $q): array {
    global $KEY, $V4, $API;
    $mh = curl_multi_init(); $hs = [];
    foreach ($q as $k => $ruta) {
        $u = $API . $ruta . (strpos($ruta, '?') === false ? '?' : '&') . 'language=es-CO' . ($V4 ? '' : '&api_key=' . urlencode($KEY));
        $c = curl_init($u);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 12, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_ENCODING => '',
            CURLOPT_HTTPHEADER => $V4 ? ["Authorization: Bearer $KEY", 'Accept: application/json'] : ['Accept: application/json']]);
        curl_multi_add_handle($mh, $c); $hs[$k] = $c;
    }
    do { curl_multi_exec($mh, $run); if ($run) curl_multi_select($mh, 1); } while ($run);
    $o = [];
    foreach ($hs as $k => $c) {
        $ok = curl_getinfo($c, CURLINFO_HTTP_CODE) === 200;
        $o[$k] = $ok ? json_decode((string) curl_multi_getcontent($c), true) : null;
        curl_multi_remove_handle($mh, $c); curl_close($c);
    }
    curl_multi_close($mh);
    return $o;
}
$corta = fn($s, $n) => mb_substr(trim(preg_replace('/\s+/u', ' ', (string) $s)), 0, $n);
// Un resultado de lista de TMDB, en corto.
function item(array $r, string $tipo, array $GEN, $corta): ?array {
    if (empty($r['poster_path'])) return null;
    $f = (string) ($r['release_date'] ?? $r['first_air_date'] ?? '');
    return ['k' => $tipo, 'id' => (int) $r['id'], 't' => (string) ($r['title'] ?? $r['name'] ?? ''), 'tipo' => $tipo === 'tv' ? 'Serie' : 'Película',
        'img' => IMG . 'w342' . $r['poster_path'], 'bg' => !empty($r['backdrop_path']) ? IMG . 'w780' . $r['backdrop_path'] : '',
        'y' => substr($f, 0, 4), 'f' => $f, 'n' => round((float) ($r['vote_average'] ?? 0), 1), 'v' => (int) ($r['vote_count'] ?? 0),
        'g' => array_values(array_unique(array_filter(array_map(fn($g) => $GEN[$g] ?? null, array_slice($r['genre_ids'] ?? [], 0, 3))))),
        'sin' => $corta($r['overview'] ?? '', 260), 'p' => round((float) ($r['popularity'] ?? 0))];
}
// Clasificación por edad: la de Colombia si TMDB la tiene; si no, la de EE. UU. marcada como tal.
function clasif(array $d, string $tipo): string {
    $por = [];
    if ($tipo === 'movie') foreach ($d['release_dates']['results'] ?? [] as $p) {
        foreach ($p['release_dates'] ?? [] as $x) if (trim((string) ($x['certification'] ?? '')) !== '') { $por[$p['iso_3166_1']] = trim($x['certification']); break; }
    } else foreach ($d['content_ratings']['results'] ?? [] as $p) if (trim((string) ($p['rating'] ?? '')) !== '') $por[$p['iso_3166_1']] = trim($p['rating']);
    $sin = '/^(NR|UR|Unrated|Not Rated|-)$/i';   // «sin clasificar» no es una clasificación
    if (!empty($por['CO']) && !preg_match($sin, $por['CO'])) return $por['CO'];
    if (!empty($por['US']) && !preg_match($sin, $por['US'])) return 'EE. UU. ' . $por['US'];
    return '';
}
// La ficha completa de un título (se guarda 3 días por título).
function ficha(string $tipo, int $id, array $d, array $GEN, $corta): array {
    $tr = ''; $mejor = -1;
    foreach ($d['videos']['results'] ?? [] as $v) {
        if (($v['site'] ?? '') !== 'YouTube' || !preg_match('/^[\w-]{11}$/', (string) ($v['key'] ?? ''))) continue;
        $s = (($v['type'] ?? '') === 'Trailer' ? 4 : (($v['type'] ?? '') === 'Teaser' ? 2 : 0)) + (($v['iso_639_1'] ?? '') === 'es' ? 3 : 0) + (!empty($v['official']) ? 1 : 0);
        if ($s > $mejor) { $mejor = $s; $tr = $v['key']; }
    }
    $rep = [];
    foreach (array_slice($d['credits']['cast'] ?? [], 0, 10) as $c) $rep[] = ['n' => (string) $c['name'], 'p' => $corta($c['character'] ?? '', 50), 'img' => !empty($c['profile_path']) ? IMG . 'w185' . $c['profile_path'] : ''];
    $dir = [];
    if ($tipo === 'movie') { foreach ($d['credits']['crew'] ?? [] as $c) if (($c['job'] ?? '') === 'Director') $dir[] = (string) $c['name']; }
    else foreach ($d['created_by'] ?? [] as $c) $dir[] = (string) $c['name'];
    $donde = [];
    $wp = $d['watch/providers']['results']['CO'] ?? [];
    foreach (['flatrate' => 'sus', 'free' => 'sus', 'ads' => 'sus', 'rent' => 'alq', 'buy' => 'com'] as $c => $k)
        foreach ($wp[$c] ?? [] as $p) { $n = (string) $p['provider_name']; if (!isset($donde[$k][$n])) $donde[$k][$n] = ['n' => $n, 'logo' => !empty($p['logo_path']) ? IMG . 'w92' . $p['logo_path'] : '']; }
    foreach ($donde as $k => $l) $donde[$k] = array_values(array_slice($l, 0, 8));
    $f = (string) ($d['release_date'] ?? $d['first_air_date'] ?? '');
    // Fecha de estreno en cines de Colombia, si TMDB la tiene (tipo 3 = cines, 2 = cines limitado)
    $fco = '';
    if ($tipo === 'movie') foreach ($d['release_dates']['results'] ?? [] as $p) if ($p['iso_3166_1'] === 'CO')
        foreach ($p['release_dates'] ?? [] as $x) if (in_array((int) ($x['type'] ?? 0), [2, 3], true)) { $fco = substr((string) $x['release_date'], 0, 10); break 2; }
    return array_filter([
        'k' => $tipo, 'id' => $id, 't' => (string) ($d['title'] ?? $d['name'] ?? ''), 'ot' => (string) ($d['original_title'] ?? $d['original_name'] ?? ''),
        'tipo' => $tipo === 'tv' ? 'Serie' : 'Película',
        'img' => !empty($d['poster_path']) ? IMG . 'w342' . $d['poster_path'] : '', 'bg' => !empty($d['backdrop_path']) ? IMG . 'w780' . $d['backdrop_path'] : '',
        'y' => substr($f, 0, 4), 'f' => $f, 'fco' => $fco,
        'dur' => (int) ($d['runtime'] ?? (($d['episode_run_time'] ?? [0])[0] ?? 0)),
        'temp' => (int) ($d['number_of_seasons'] ?? 0), 'eps' => (int) ($d['number_of_episodes'] ?? 0),
        'cl' => clasif($d, $tipo), 'g' => array_values(array_map(fn($g) => $GEN[$g['id']] ?? $g['name'], array_slice($d['genres'] ?? [], 0, 4))),
        'n' => round((float) ($d['vote_average'] ?? 0), 1), 'v' => (int) ($d['vote_count'] ?? 0),
        'sin' => $corta($d['overview'] ?? '', 700), 'tag' => $corta($d['tagline'] ?? '', 140),
        'dir' => array_slice($dir, 0, 3), 'rep' => $rep, 'tr' => $tr, 'donde' => $donde, 'act' => time(),
    ], fn($v) => $v !== '' && $v !== [] && $v !== 0);
}
$rutaFicha = fn($tipo, $id) => "/$tipo/$id?append_to_response=" . ($tipo === 'movie' ? 'release_dates' : 'content_ratings') . ',videos,credits,watch/providers&include_video_language=es,en,null';
$archFicha = fn($tipo, $id) => "$FD/$tipo-$id.json";

/* ---------- una ficha: ?f=movie:123 ---------- */
if (isset($_GET['f'])) {
    if (!preg_match('/^(movie|tv):(\d{1,9})$/', (string) $_GET['f'], $m)) { http_response_code(400); echo '{"error":"ficha"}'; exit; }
    [$tipo, $id] = [$m[1], (int) $m[2]];
    $af = $archFicha($tipo, $id);
    if (is_file($af) && time() - filemtime($af) < 3 * 86400) { header('Cache-Control: public, max-age=3600'); readfile($af); exit; }
    // Tope de consultas nuevas por hora (cualquiera puede pedir cualquier número): lo que pase de ahí espera a la hora siguiente.
    $CF = "$DIR/pelis-cupo.json"; $cupo = is_file($CF) ? (json_decode((string) file_get_contents($CF), true) ?: []) : [];
    $h = date('YmdH'); $usadas = (int) ($cupo[$h] ?? 0);
    if ($usadas >= 400) { if (is_file($af)) { readfile($af); exit; } http_response_code(429); echo '{"error":"cupo"}'; exit; }
    @file_put_contents($CF, json_encode([$h => $usadas + 1]), LOCK_EX);
    $d = tmdb(['d' => $rutaFicha($tipo, $id)])['d'];
    if (!$d || empty($d['id'])) { if (is_file($af)) { readfile($af); exit; } http_response_code(404); echo '{"error":"no"}'; exit; }
    $js = json_encode(ficha($tipo, $id, $d, $GEN, $corta), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    @file_put_contents($af, $js, LOCK_EX);
    header('Cache-Control: public, max-age=3600');
    echo $js; exit;
}

/* ---------- la sección completa ---------- */
$CF = "$DIR/pelis-v3.json";
if (is_file($CF) && filesize($CF) > 100 && time() - filemtime($CF) < 6 * 3600) { header('Cache-Control: public, max-age=900'); readfile($CF); exit; }
$viejo = is_file($CF) && filesize($CF) > 100 ? (string) file_get_contents($CF) : '';
if (is_file($CF)) @touch($CF); else @file_put_contents($CF, '');   // las visitas que lleguen mientras se arma leen la copia anterior

$hoy = date('Y-m-d');
$PLAT = [   // id de JustWatch en TMDB => nombre (se confirma con la lista de proveedores de Colombia)
    8 => 'Netflix', 119 => 'Prime Video', 337 => 'Disney+', 1899 => 'Max', 350 => 'Apple TV+', 531 => 'Paramount+',
];
$r = tmdb([
    'c1' => '/movie/now_playing?region=CO&page=1', 'c2' => '/movie/now_playing?region=CO&page=2',
    'p1' => '/movie/upcoming?region=CO&page=1', 'p2' => '/movie/upcoming?region=CO&page=2',
    'tm' => '/trending/movie/week', 'tt' => '/trending/tv/week',
    'qm' => '/movie/top_rated?region=CO', 'qt' => '/tv/top_rated',
    'wm' => '/watch/providers/movie?watch_region=CO', 'wt' => '/watch/providers/tv?watch_region=CO',
]);
// Proveedores de Colombia: logo y, si Max cambió de número, el nuevo (se busca por nombre).
$prov = [];
foreach (['wm', 'wt'] as $w) foreach ($r[$w]['results'] ?? [] as $p) $prov[(int) $p['provider_id']] = ['n' => (string) $p['provider_name'], 'logo' => $p['logo_path'] ?? ''];
if ($prov && !isset($prov[1899])) foreach ($prov as $pid => $p) if (preg_match('/^(hbo )?max$/i', $p['n'])) { $PLAT = [$pid => 'Max'] + array_diff_key($PLAT, [1899 => 1]); break; }
$q = [];
foreach ($PLAT as $pid => $n) foreach (['movie', 'tv'] as $tipo)
    $q["$pid|$tipo"] = "/discover/$tipo?watch_region=CO&with_watch_providers=$pid&with_watch_monetization_types=flatrate&sort_by=popularity.desc&include_adult=false"
        . ($tipo === 'movie' ? '&vote_count.gte=20' : '&vote_count.gte=10');
$r2 = $q ? tmdb($q) : [];

$pool = [];
$mete = function (array $res, string $tipo, int $max, ?callable $filtro = null) use (&$pool, $GEN, $corta): array {
    $ks = [];
    foreach ($res as $x) {
        $it = item($x, $tipo, $GEN, $corta); if (!$it || ($filtro && !$filtro($it))) continue;
        $key = "$tipo:" . $it['id']; if (in_array($key, $ks, true)) continue;
        if (!isset($pool[$key])) $pool[$key] = $it;
        $ks[] = $key; if (count($ks) >= $max) break;
    }
    return $ks;
};
$res = fn(...$ks) => array_merge(...array_map(fn($k) => $r[$k]['results'] ?? [], $ks));
// En cines: estrenadas hace menos de 4 meses, por popularidad (TMDB a veces deja títulos viejos en la lista).
$hace = date('Y-m-d', strtotime('-120 days'));
$cin = $res('c1', 'c2'); usort($cin, fn($a, $b) => ($b['popularity'] ?? 0) <=> ($a['popularity'] ?? 0));
$cines = $mete($cin, 'movie', 36, fn($it) => $it['f'] === '' || $it['f'] >= $hace);
// Próximos: lo que aún no se estrena en Colombia, por fecha.
$pro = $res('p1', 'p2'); usort($pro, fn($a, $b) => strcmp((string) ($a['release_date'] ?? ''), (string) ($b['release_date'] ?? '')));
$prox = $mete($pro, 'movie', 30, fn($it) => $it['f'] > $hoy && !in_array('movie:' . $it['id'], $cines, true));
$tend = []; $tm = $mete($r['tm']['results'] ?? [], 'movie', 12); $tt = $mete($r['tt']['results'] ?? [], 'tv', 12);
for ($i = 0; $i < 12; $i++) { if (isset($tt[$i])) $tend[] = $tt[$i]; if (isset($tm[$i])) $tend[] = $tm[$i]; }
$top = []; $qm = $mete($r['qm']['results'] ?? [], 'movie', 14, fn($it) => $it['v'] >= 500); $qt = $mete($r['qt']['results'] ?? [], 'tv', 14, fn($it) => $it['v'] >= 300);
for ($i = 0; $i < 14; $i++) { if (isset($qm[$i])) $top[] = $qm[$i]; if (isset($qt[$i])) $top[] = $qt[$i]; }
$plat = [];
foreach ($PLAT as $pid => $n) {
    $pm = $mete($r2["$pid|movie"]['results'] ?? [], 'movie', 16); $pt = $mete($r2["$pid|tv"]['results'] ?? [], 'tv', 16);
    if (count($pm) + count($pt) < 6) continue;
    $plat[] = ['id' => $pid, 'n' => $n, 'logo' => !empty($prov[$pid]['logo']) ? IMG . 'w92' . $prov[$pid]['logo'] : '', 'pel' => $pm, 'ser' => $pt];
}

// Duración, clasificación, tráiler y fecha en Colombia para lo que está en cines o por llegar (fichas guardadas 3 días;
// como mucho 40 nuevas por vuelta, en grupos de 10).
$falta = [];
foreach (array_merge($cines, array_slice($prox, 0, 24)) as $key) {
    [$tipo, $id] = explode(':', $key); $af = $archFicha($tipo, (int) $id);
    if (!is_file($af) || time() - filemtime($af) > 3 * 86400) $falta[$key] = $rutaFicha($tipo, (int) $id);
}
foreach (array_chunk(array_slice($falta, 0, 60, true), 10, true) as $grupo)
    foreach (tmdb($grupo) as $key => $d) {
        if (!$d || empty($d['id'])) continue;
        [$tipo, $id] = explode(':', $key);
        @file_put_contents($archFicha($tipo, (int) $id), json_encode(ficha($tipo, (int) $id, $d, $GEN, $corta), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    }
foreach (array_merge($cines, $prox) as $key) {
    [$tipo, $id] = explode(':', $key); $af = $archFicha($tipo, (int) $id);
    $fi = is_file($af) ? (json_decode((string) file_get_contents($af), true) ?: []) : [];
    foreach (['dur', 'cl', 'tr', 'fco'] as $c) if (!empty($fi[$c])) $pool[$key][$c] = $fi[$c];
}
// Limpieza de la cartelera: TMDB mezcla cortos, funciones de festival y títulos sin traducir que no están en las salas
// del país. Queda lo que tiene estreno en cines de Colombia en los últimos 5 meses; lo que no tiene esa fecha, solo si es
// un estreno grande (muchos votos y popularidad). Fuera los cortos (menos de 60 min) y los títulos sin letras latinas.
$hace5 = date('Y-m-d', strtotime('-150 days'));
$cines = array_values(array_filter($cines, function ($k) use ($pool, $hoy, $hace5) {
    $x = $pool[$k];
    if (!preg_match('/\p{Latin}/u', $x['t']) || (!empty($x['dur']) && $x['dur'] < 60)) return false;
    if (!empty($x['fco'])) return $x['fco'] <= $hoy && $x['fco'] >= $hace5;
    return $x['v'] >= 40 && $x['p'] >= 20;
}));
$prox = array_values(array_filter($prox, fn($k) => preg_match('/\p{Latin}/u', $pool[$k]['t']) && (!empty($pool[$k]['fco']) || $pool[$k]['p'] >= 8)));
// Los próximos con fecha propia de Colombia van por esa fecha.
usort($prox, fn($a, $b) => strcmp($pool[$a]['fco'] ?? $pool[$a]['f'], $pool[$b]['fco'] ?? $pool[$b]['f']));
$prox = array_values(array_filter($prox, fn($k) => ($pool[$k]['fco'] ?? $pool[$k]['f']) > $hoy));

// Limpieza: fichas de más de 30 días (una vez al día)
$LF = "$DIR/pelis-limpieza.txt";
if (!is_file($LF) || time() - filemtime($LF) > 86400) { @touch($LF); foreach (glob("$FD/*.json") ?: [] as $f) if (time() - filemtime($f) > 30 * 86400) @unlink($f); }

if (count($cines) < 4 && count($plat) < 2) {   // TMDB no respondió: queda la copia anterior
    if ($viejo !== '') { @file_put_contents($CF, $viejo, LOCK_EX); echo $viejo; exit; }
    @unlink($CF); http_response_code(503); echo '{"error":"tmdb"}'; exit;
}
// Solo lo que sale en alguna lista (la cartelera limpia deja títulos sueltos en el pool)
$usa = array_flip(array_merge($cines, $prox, $tend, $top, ...array_map(fn($p) => array_merge($p['pel'], $p['ser']), $plat)));
$pool = array_intersect_key($pool, $usa);
$out = ['pool' => $pool, 'cines' => $cines, 'prox' => $prox, 'tend' => $tend, 'top' => $top, 'plat' => $plat, 'act' => date('c')];
$js = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
@file_put_contents($CF, $js, LOCK_EX);
header('Cache-Control: public, max-age=900');
echo $js;
