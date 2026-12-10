<?php
/**
 * Tendencias para la sección Social (caché de 20 minutos):
 *  - Google: lo más buscado hoy en Colombia (Google Trends)
 *  - X: tendencias de la última hora en Colombia (trends24.in)
 *  - Música: top diario de Spotify Colombia (kworb.net) con carátulas (oEmbed de Spotify)
 *  - YouTube: videos en tendencia en Colombia (kworb.net)
 *  - Netflix: lo más popular disponible en Netflix Colombia (TMDB/JustWatch), si existe la clave de TMDB
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=300');
date_default_timezone_set('America/Bogota');
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$CF = "$DIR/social-v5.json";
$debug = false;   // sin modo de depuración público: cada llamada sin caché dispara 4 descargas externas
if (!$debug && is_file($CF) && time() - filemtime($CF) < 1200) { readfile($CF); exit; }
if (is_file($CF)) @touch($CF);

function traer(array $urls) {
    $mh = curl_multi_init(); $hs = [];
    foreach ($urls as $k => $u) {
        $c = curl_init($u);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_FOLLOWLOCATION => 1, CURLOPT_TIMEOUT => 12, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 PortalHoy/4 (acostacaly.com)']);
        curl_multi_add_handle($mh, $c); $hs[$k] = $c;
    }
    do { curl_multi_exec($mh, $run); if ($run) curl_multi_select($mh, 1); } while ($run);
    $o = [];
    foreach ($hs as $k => $c) { $o[$k] = curl_getinfo($c, CURLINFO_HTTP_CODE) < 400 ? curl_multi_getcontent($c) : ''; curl_multi_remove_handle($mh, $c); curl_close($c); }
    return $o;
}
$r = traer([
    'g' => 'https://trends.google.com/trending/rss?geo=CO',
    'x' => 'https://trends24.in/colombia/',
    'sp' => 'https://kworb.net/spotify/country/co_daily.html',
    'yt' => 'https://kworb.net/youtube/trending/co.html',
]);
$txt = fn($s) => trim(html_entity_decode(strip_tags((string) $s), ENT_QUOTES | ENT_HTML5, 'UTF-8'));

// Google Trends
$google = [];
if ($r['g']) {
    libxml_use_internal_errors(true);
    $doc = simplexml_load_string($r['g'], 'SimpleXMLElement', LIBXML_NOCDATA | LIBXML_NONET);
    if ($doc) foreach ($doc->channel->item as $it) {
        $ht = $it->children('https://trends.google.com/trending/rss');
        $not = [];
        foreach ($ht->news_item as $n) $not[] = ['t' => $txt($n->news_item_title), 'u' => (string) $n->news_item_url, 'src' => $txt($n->news_item_source), 'img' => (string) $n->news_item_picture];
        $google[] = ['q' => $txt($it->title), 'tr' => (string) $ht->approx_traffic, 'f' => date('c', strtotime((string) $it->pubDate)), 'img' => (string) $ht->picture, 'n' => array_slice($not, 0, 3)];
        if (count($google) >= 20) break;
    }
}

// X (trends24): primera lista = última hora
$x = []; $snip = '';
if ($r['x'] && preg_match('/<ol[^>]*class="?[^">]*trend-card__list[^>]*>(.*?)<\/ol>/s', $r['x'], $ol)) {
    $snip = substr($ol[1], 0, 1200);
    if (preg_match_all('/<li[^>]*>(.*?)<\/li>/s', $ol[1], $lis)) foreach ($lis[1] as $li) {
        if (!preg_match('/<a[^>]*>(.*?)<\/a>/s', $li, $a)) continue;
        $t = $txt($a[1]); if ($t === '' || mb_strlen($t) > 60) continue;
        $n = preg_match('/data-count="(\d+)"/', $li, $m) ? (int) $m[1] : (preg_match('/tweet-count[^>]*>([^<]+)</', $li, $m2) ? $txt($m2[1]) : null);
        $x[] = ['t' => $t, 'n' => $n];
        if (count($x) >= 20) break;
    }
}

// Spotify Colombia (top del día) + carátulas cacheadas por canción
$musica = [];
if ($r['sp'] && preg_match_all('/<tr><td class="np">(\d+)<\/td>.*?<td class="text mp">(.*?)<\/td>/s', $r['sp'], $m, PREG_SET_ORDER)) {
    foreach (array_slice($m, 0, 10) as $f) {
        $celda = $f[2];
        if (!preg_match('/<a href="\.\.\/track\/([A-Za-z0-9]+)\.html">(.*?)<\/a>/', $celda, $tr)) continue;
        $antes = explode(' - <a href="../track/', $celda)[0];
        preg_match_all('/<a[^>]*>(.*?)<\/a>/', $antes, $ar);
        $musica[] = ['p' => (int) $f[1], 'id' => $tr[1], 't' => $txt($tr[2]), 'a' => implode(', ', array_map($txt, $ar[1])), 'img' => ''];
    }
    $CI = "$DIR/caratulas.json"; $car = is_file($CI) ? (json_decode(file_get_contents($CI), true) ?: []) : [];
    $faltan = []; foreach ($musica as $s) if (empty($car[$s['id']])) $faltan[$s['id']] = 'https://open.spotify.com/oembed?url=' . urlencode('https://open.spotify.com/track/' . $s['id']);
    if ($faltan) { foreach (traer($faltan) as $id => $b) { $j = json_decode($b, true); if (!empty($j['thumbnail_url'])) $car[$id] = $j['thumbnail_url']; } @file_put_contents($CI, json_encode(array_slice($car, -300, null, true))); }
    foreach ($musica as &$s) $s['img'] = $car[$s['id']] ?? ''; unset($s);
}
// YouTube Colombia (tendencias)
$yt = [];
if ($r['yt'] && preg_match_all('/<a href="https:\/\/youtu\.be\/([\w-]{11})"[^>]*>(.*?)<\/a>/s', $r['yt'], $m, PREG_SET_ORDER)) {
    foreach ($m as $v) { $yt[] = ['id' => $v[1], 't' => $txt($v[2])]; if (count($yt) >= 12) break; }
}

// Playlists sugeridas, variadas (portada y nombre desde el oEmbed de Spotify; las que no respondan se omiten). Se guardan una semana.
$PL = ['37i9dQZEVXbOa2lmxNORXQ' => 'Lo más sonado en Colombia', '37i9dQZF1DX10zKzsJ2jva' => 'Latino', '37i9dQZF1DWY7IeIP1cdjF' => 'Reggaetón',
       '37i9dQZF1DX7SeoIaFyTmA' => 'Salsa', '1OfoNWfyf0MqjsJY2XtFBY' => 'Vallenato', '5aRSVSxBT94O7DMMMeoMPA' => 'Cristiana',
       '37i9dQZF1DXcBWIGoYBM5M' => 'Pop global', '37i9dQZF1DWWQRwui0ExPn' => 'Para concentrarse', '37i9dQZF1DX4sWSpwq3LiO' => 'Para relajarse'];
$PF = "$DIR/playlists2.json"; $pls = is_file($PF) && time() - filemtime($PF) < 7 * 86400 ? (json_decode(file_get_contents($PF), true) ?: []) : [];
if (!$pls) {
    $q = []; foreach ($PL as $id => $g) $q[$id] = 'https://open.spotify.com/oembed?url=' . urlencode("https://open.spotify.com/playlist/$id");
    $r2 = traer($q);
    foreach ($PL as $id => $g) { $j = json_decode((string) ($r2[$id] ?? ''), true); if (!empty($j['title'])) $pls[] = ['id' => $id, 't' => $j['title'], 'g' => $g, 'img' => $j['thumbnail_url'] ?? '']; }
    if (count($pls) >= 3) @file_put_contents($PF, json_encode($pls, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
}
// Popular en Netflix Colombia (TMDB + disponibilidad de JustWatch). La clave vive fuera de la carpeta pública:
// /domains/acostacaly.com/hoy-config/tmdb.txt (clave v3 o token de lectura v4). Sin clave, la sección no aparece.
$netflix = [];
$KF = dirname(__DIR__) . '/hoy-config/tmdb.txt'; $NF = "$DIR/netflix2.json";
if (is_file($KF)) {
    $netflix = is_file($NF) && time() - filemtime($NF) < 6 * 3600 ? (json_decode(file_get_contents($NF), true) ?: []) : [];
    if (!$netflix) {
        $k = trim(file_get_contents($KF)); $v4 = strpos($k, 'eyJ') === 0;
        $base = 'https://api.themoviedb.org/3/discover/%s?watch_region=CO&with_watch_providers=8&with_watch_monetization_types=flatrate&sort_by=popularity.desc&language=es-CO&page=1' . ($v4 ? '' : '&api_key=' . urlencode($k));
        foreach (['tv' => 'Serie', 'movie' => 'Película'] as $tipo => $nom) {
            $c = curl_init(sprintf($base, $tipo)); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 10, CURLOPT_HTTPHEADER => $v4 ? ["Authorization: Bearer $k", 'Accept: application/json'] : ['Accept: application/json']]);
            $j = json_decode((string) curl_exec($c), true); curl_close($c);
            foreach (array_slice($j['results'] ?? [], 0, 10) as $r) $netflix[] = ['t' => $r['name'] ?? $r['title'] ?? '', 'tipo' => $nom, 'id' => $r['id'], 'k' => $tipo,
                'img' => !empty($r['poster_path']) ? 'https://image.tmdb.org/t/p/w342' . $r['poster_path'] : '', 'y' => substr($r['first_air_date'] ?? $r['release_date'] ?? '', 0, 4),
                'n' => round((float) ($r['vote_average'] ?? 0), 1), 'pop' => $r['popularity'] ?? 0, 'sin' => mb_substr($r['overview'] ?? '', 0, 300)];
        }
        // series y películas intercaladas (las series dominan la popularidad y taparían las películas)
        $se = array_values(array_filter($netflix, fn($n) => $n['k'] === 'tv')); $pe = array_values(array_filter($netflix, fn($n) => $n['k'] === 'movie')); $netflix = [];
        for ($i = 0; $i < max(count($se), count($pe)); $i++) { if (isset($se[$i])) $netflix[] = $se[$i]; if (isset($pe[$i])) $netflix[] = $pe[$i]; }
        if ($netflix) @file_put_contents($NF, json_encode($netflix, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }
}
$out = ['google' => $google, 'playlists' => $pls, 'netflix' => $netflix, 'x' => $x, 'musica' => $musica, 'yt' => $yt, 'act' => date('c')];
if ($debug) { $out['debug'] = ['len' => array_map('strlen', $r), 'snip' => $snip]; echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT); exit; }
$js = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if ($google || $x || $musica) @file_put_contents($CF, $js, LOCK_EX);
echo $js;
