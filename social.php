<?php
/**
 * Tendencias para la sección Social (caché de 20 minutos):
 *  - Google: lo más buscado hoy en Colombia (Google Trends)
 *  - X: tendencias de la última hora en Colombia (trends24.in)
 *  - Música: top 50 diario de Spotify Colombia (kworb.net) con carátulas (oEmbed de Spotify, guardadas por canción)
 *  - YouTube: videos en tendencia en Colombia (kworb.net)
 *  - Netflix: sugerencias de Netflix Colombia en varias listas (TMDB/JustWatch), si existe la clave de TMDB
 *  - Podcasts: lo más escuchado y en tendencia en Colombia, por categoría (Spotify y Apple Podcasts)
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=300');
date_default_timezone_set('America/Bogota');
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$CF = "$DIR/social-v8.json";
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
// Cada fila se lee completa (<tr …>…</tr>) y se toleran clases o atributos extra en celdas y enlaces;
// antes una fila con otro marcado (p. ej. la que marca un nuevo pico) se perdía y la lista saltaba un puesto.
if ($r['sp'] && preg_match_all('/<tr[^>]*>\s*<td[^>]*>\s*(\d+)\s*<\/td>(.*?)<\/tr>/s', $r['sp'], $m, PREG_SET_ORDER)) {
    foreach ($m as $f) {
        if (!preg_match('/<td class="text[^"]*">(.*?)<\/td>/s', $f[2], $cd)) continue;
        $celda = $cd[1];
        if (!preg_match('/<a[^>]*href="\.\.\/track\/([A-Za-z0-9]+)\.html"[^>]*>(.*?)<\/a>/s', $celda, $tr, PREG_OFFSET_CAPTURE)) continue;
        $antes = substr($celda, 0, $tr[0][1]);
        preg_match_all('/<a[^>]*>(.*?)<\/a>/s', $antes, $ar);
        $musica[] = ['p' => (int) $f[1], 'id' => $tr[1][0], 't' => $txt($tr[2][0]), 'a' => implode(', ', array_map($txt, $ar[1])), 'img' => ''];
        if (count($musica) >= 50) break;   // v146: el top 50 completo (la sección Música lo muestra entero)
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
// Netflix Colombia (TMDB + disponibilidad de JustWatch). La clave vive fuera de la carpeta pública:
// /domains/acostacaly.com/hoy-config/tmdb.txt (clave v3 o token de lectura v4). Sin clave, la sección no aparece.
// Arma varias listas (lo más visto, estrenos, en español, por género, joyas) en un solo "pool" que la app mezcla:
// una selección distinta cada día, filtros por gusto y "Sorpréndeme". Se renueva cada 6 horas; si TMDB falla, queda la copia anterior.
$GEN = [28 => 'Acción', 12 => 'Aventura', 16 => 'Animación', 35 => 'Comedia', 80 => 'Crimen', 99 => 'Documental', 18 => 'Drama', 10751 => 'Familia',
    14 => 'Fantasía', 36 => 'Historia', 27 => 'Terror', 10402 => 'Música', 9648 => 'Misterio', 10749 => 'Romance', 878 => 'Ciencia ficción',
    53 => 'Suspenso', 10752 => 'Bélica', 37 => 'Western', 10759 => 'Acción', 10762 => 'Infantil', 10764 => 'Reality', 10765 => 'Ciencia ficción',
    10766 => 'Novela', 10767 => 'Entrevistas', 10768 => 'Política'];
function netflixArmar(string $k, array $GEN): array {
    $v4 = strpos($k, 'eyJ') === 0; $api = getenv('HOY_TMDB_BASE') ?: 'https://api.themoviedb.org/3';
    $hoy = date('Y-m-d'); $hace = date('Y-m-d', strtotime('-120 days')); $p2 = mt_rand(1, 2); $p3 = mt_rand(1, 3);
    // id => [nombre del filtro, descripción, [tipo => parámetros]]
    $L = [
        'top' => ['Lo más visto', 'lo más visto en Colombia', ['tv' => '', 'movie' => '']],
        'nuevo' => ['Estrenos', 'estrenadas en los últimos meses', ['tv' => "first_air_date.gte=$hace&first_air_date.lte=$hoy", 'movie' => "primary_release_date.gte=$hace&primary_release_date.lte=$hoy"]],
        'es' => ['En español', 'series y películas en español', ['tv' => "with_original_language=es&page=$p2", 'movie' => "with_original_language=es&page=$p2"]],
        'reir' => ['Para reír', 'comedias', ['tv' => "with_genres=35&page=$p2", 'movie' => "with_genres=35&page=$p2"]],
        'suspenso' => ['Suspenso', 'misterio, crimen y suspenso', ['tv' => "with_genres=9648%7C80&page=$p2", 'movie' => "with_genres=53%7C9648&page=$p2"]],
        'accion' => ['Acción', 'acción y aventura', ['tv' => "with_genres=10759&page=$p2", 'movie' => "with_genres=28&page=$p2"]],
        'familia' => ['En familia', 'para ver con los niños', ['tv' => 'with_genres=10751', 'movie' => "with_genres=10751&page=$p2"]],
        'terror' => ['Terror', 'para no dormir', ['movie' => "with_genres=27&page=$p2"]],
        'docs' => ['Documentales', 'historias reales', ['tv' => 'with_genres=99', 'movie' => 'with_genres=99']],
        'joyas' => ['Joyas', 'las mejor calificadas', ['tv' => "sort_by=vote_average.desc&vote_count.gte=500&page=$p3", 'movie' => "sort_by=vote_average.desc&vote_count.gte=1500&page=$p3"]],
    ];
    $mh = curl_multi_init(); $hs = [];
    foreach ($L as $id => [, , $tipos]) foreach ($tipos as $tipo => $q) {
        $u = "$api/discover/$tipo?watch_region=CO&with_watch_providers=8&with_watch_monetization_types=flatrate&language=es-CO&include_adult=false"
            . (strpos($q, 'sort_by=') === false ? '&sort_by=popularity.desc' : '') . ($q !== '' ? "&$q" : '') . ($v4 ? '' : '&api_key=' . urlencode($k));
        $c = curl_init($u);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 10, CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_HTTPHEADER => $v4 ? ["Authorization: Bearer $k", 'Accept: application/json'] : ['Accept: application/json']]);
        curl_multi_add_handle($mh, $c); $hs["$id|$tipo"] = $c;
    }
    do { curl_multi_exec($mh, $run); if ($run) curl_multi_select($mh, 1); } while ($run);
    $pool = []; $listas = [];
    foreach ($L as $id => [$nom, $desc, $tipos]) {
        $porTipo = [];
        foreach ($tipos as $tipo => $q) {
            $c = $hs["$id|$tipo"]; $j = json_decode((string) curl_multi_getcontent($c), true); curl_multi_remove_handle($mh, $c); curl_close($c);
            $porTipo[$tipo] = [];
            foreach ($j['results'] ?? [] as $r) {
                if (empty($r['poster_path'])) continue;
                $key = "$tipo:" . $r['id'];
                if (!isset($pool[$key])) $pool[$key] = ['t' => $r['name'] ?? $r['title'] ?? '', 'tipo' => $tipo === 'tv' ? 'Serie' : 'Película', 'id' => $r['id'], 'k' => $tipo,
                    'img' => 'https://image.tmdb.org/t/p/w342' . $r['poster_path'], 'bg' => !empty($r['backdrop_path']) ? 'https://image.tmdb.org/t/p/w780' . $r['backdrop_path'] : '',
                    'y' => substr($r['first_air_date'] ?? $r['release_date'] ?? '', 0, 4), 'n' => round((float) ($r['vote_average'] ?? 0), 1),
                    'g' => array_values(array_unique(array_filter(array_map(fn($g) => $GEN[$g] ?? null, array_slice($r['genre_ids'] ?? [], 0, 3))))),
                    'sin' => mb_substr(trim($r['overview'] ?? ''), 0, 240)];
                if (in_array($key, $porTipo[$tipo], true)) continue;
                $porTipo[$tipo][] = $key;
                if (count($porTipo[$tipo]) >= 12) break;
            }
        }
        // series y películas intercaladas (las series dominan la popularidad y taparían las películas)
        $se = $porTipo['tv'] ?? []; $pe = $porTipo['movie'] ?? []; $ks = [];
        for ($i = 0; $i < max(count($se), count($pe)); $i++) { if (isset($se[$i])) $ks[] = $se[$i]; if (isset($pe[$i])) $ks[] = $pe[$i]; }
        if (count($ks) >= 4) $listas[] = ['id' => $id, 'n' => $nom, 'd' => $desc, 'k' => $ks];
    }
    curl_multi_close($mh);
    return $listas ? ['pool' => $pool, 'listas' => $listas, 'act' => date('c')] : [];
}
$netflix = []; $nf = null;
$KF = dirname(__DIR__) . '/hoy-config/tmdb.txt'; $NF = "$DIR/netflix3.json";
if (is_file($KF)) {
    $viejo = is_file($NF) ? (json_decode(file_get_contents($NF), true) ?: null) : null;
    $nf = $viejo && time() - filemtime($NF) < 6 * 3600 ? $viejo : null;
    if (!$nf) {
        @touch($NF);   // evita que varias visitas a la vez disparen la descarga
        $nf = netflixArmar(trim(file_get_contents($KF)), $GEN) ?: $viejo;
        if ($nf && $nf !== $viejo) @file_put_contents($NF, json_encode($nf, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    }
    // Lista simple de lo más visto, para la versión anterior de la app mientras se actualiza
    if ($nf) foreach ($nf['listas'] as $l) if ($l['id'] === 'top') foreach ($l['k'] as $key) { $n = $nf['pool'][$key]; unset($n['bg'], $n['g']); $netflix[] = $n; }
}
// Podcasts en tendencia en Colombia, por categoría. Fuentes públicas y gratis, sin cuenta ni clave:
//  - Spotify (podcastcharts.byspotify.com): lo más escuchado y lo que va en tendencia en Colombia.
//  - Apple Podcasts (rankings públicos de Colombia, en general y por género): las listas por categoría.
// La categoría de un programa que solo sale en Spotify se averigua en el buscador público de Apple (se guarda 30 días
// por programa en cache/podgen.json, y como mucho 20 consultas por vuelta). Todo se arma en el servidor cada 6 horas
// en cache/podcasts1.json y se comparte con todos los visitantes; si las fuentes fallan, queda la copia anterior.
$POD_CATS = [   // id => [nombre del filtro, descripción, géneros de Apple Podcasts]
    'charla' => ['Entrevistas', 'charlas y entrevistas', [1324]],
    'plata' => ['Finanzas y negocios', 'plata, inversión y emprendimiento', [1321]],
    'risa' => ['Comedia', 'para reír un rato', [1303]],
    'dep' => ['Deportes', 'fútbol y más', [1545]],
    'bien' => ['Bienestar', 'salud, mente y crecimiento personal', [1512, 1500]],
    'real' => ['Historias reales', 'crimen, misterio e historia', [1488, 1487]],
    'noti' => ['Noticias', 'actualidad y política', [1489]],
    'fe' => ['Fe', 'religión y espiritualidad', [1314]],
];
function podClave(string $t): string {
    $t = mb_strtolower(trim($t), 'UTF-8');
    $t = strtr($t, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n']);
    $t = preg_replace('/\s*[\(\[].*?[\)\]]\s*/u', ' ', $t);          // "(podcast)", "[en vivo]"
    $t = preg_replace('/\b(the |el |la )?podcast\b|\bpodcast$/u', '', $t);
    return substr(preg_replace('/[^a-z0-9]+/', '', $t), 0, 40);
}
$podImg = fn($u) => preg_replace('#/\d+x\d+(bb|cc)?\.(jpg|png|webp)$#', '/400x400bb.$2', (string) $u);
$podTxt = fn($s, $n = 200) => mb_substr(trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags((string) $s), ENT_QUOTES | ENT_HTML5, 'UTF-8'))), 0, $n);
function podSpotify(string $b, $podTxt): array {
    $j = json_decode($b, true); if (!is_array($j)) return [];
    foreach (['items', 'shows', 'entries', 'data'] as $k) if (isset($j[$k]) && is_array($j[$k])) { $j = $j[$k]; break; }
    $o = [];
    foreach ($j as $s) {
        if (!is_array($s)) continue;
        if (isset($s['show']) && is_array($s['show'])) $s = $s['show'] + $s;
        $t = trim((string) ($s['showName'] ?? $s['name'] ?? '')); if ($t === '') continue;
        $id = '';
        foreach (['showUri', 'uri', 'showUrl', 'url', 'showId', 'id'] as $k) if (!empty($s[$k]) && preg_match('/(?:^|show[:\/])([A-Za-z0-9]{22})(?:$|[?\/])/', (string) $s[$k], $m)) { $id = $m[1]; break; }
        $img = $s['showImageUrl'] ?? $s['artworkUrl'] ?? $s['imageUrl'] ?? ($s['images'][0]['url'] ?? '');
        $o[] = ['t' => $t, 'a' => trim((string) ($s['showPublisher'] ?? $s['publisher'] ?? '')), 'img' => (string) $img, 'sp' => $id,
            'd' => $podTxt($s['showDescription'] ?? $s['description'] ?? ''), 'mv' => strtoupper((string) ($s['chartRankMove'] ?? ''))];
        if (count($o) >= 50) break;
    }
    return $o;
}
function podAppleGenero(string $b, $podImg, $podTxt): array {   // RSS clásico de iTunes: /co/rss/toppodcasts/genre=N/json
    $j = json_decode($b, true); $e = $j['feed']['entry'] ?? []; if (isset($e['im:name'])) $e = [$e];
    $o = [];
    foreach ($e as $x) {
        $t = trim((string) ($x['im:name']['label'] ?? '')); if ($t === '') continue;
        $im = $x['im:image'] ?? []; $img = $im ? end($im)['label'] ?? '' : '';
        $o[] = ['t' => $t, 'a' => trim((string) ($x['im:artist']['label'] ?? '')), 'img' => $podImg($img), 'ap' => (string) ($x['id']['attributes']['im:id'] ?? ''), 'd' => $podTxt($x['summary']['label'] ?? '')];
    }
    return $o;
}
function podAppleTop(string $b, $podImg): array {   // feed nuevo de Apple: /api/v2/co/podcasts/top/100/podcasts.json (trae los géneros)
    $j = json_decode($b, true); $o = [];
    foreach ($j['feed']['results'] ?? [] as $x) {
        if (empty($x['name'])) continue;
        $o[] = ['t' => trim($x['name']), 'a' => trim((string) ($x['artistName'] ?? '')), 'img' => $podImg($x['artworkUrl100'] ?? ''), 'ap' => (string) ($x['id'] ?? ''),
            'gid' => array_values(array_filter(array_map(fn($g) => (int) ($g['genreId'] ?? 0), $x['genres'] ?? [])))];
    }
    return $o;
}
function podcastsArmar(array $CATS, string $DIR, $podImg, $podTxt): array {
    $u = ['sp' => 'https://podcastcharts.byspotify.com/api/charts/top?region=co', 'spt' => 'https://podcastcharts.byspotify.com/api/charts/trending?region=co',
          'ap' => 'https://rss.applemarketingtools.com/api/v2/co/podcasts/top/100/podcasts.json'];
    $gens = []; foreach ($CATS as $c) foreach ($c[2] as $g) $gens[$g] = 1;
    foreach ($gens as $g => $_) $u["g$g"] = "https://itunes.apple.com/co/rss/toppodcasts/limit=40/genre=$g/json";
    $r = traer($u);
    $sp = podSpotify($r['sp'] ?? '', $podTxt); $spt = podSpotify($r['spt'] ?? '', $podTxt); $apTop = podAppleTop($r['ap'] ?? '', $podImg);
    $pool = []; $cats = [];   // clave => item; clave => [id de categoría => 1]
    $gCat = []; foreach ($CATS as $id => $c) foreach ($c[2] as $g) $gCat[$g] = $id;
    $mete = function (array $x) use (&$pool) {
        $k = podClave($x['t']); if ($k === '') return '';
        if (!isset($pool[$k])) $pool[$k] = ['t' => $x['t'], 'a' => $x['a'] ?? '', 'img' => '', 'sp' => '', 'ap' => '', 'd' => ''];
        foreach (['img', 'sp', 'ap', 'd', 'a'] as $f) if (empty($pool[$k][$f]) && !empty($x[$f])) $pool[$k][$f] = $x[$f];
        if (!empty($x['img']) && strpos($x['img'], '400x400') !== false) $pool[$k]['img'] = $x['img'];   // la carátula grande de Apple gana
        return $k;
    };
    $kSp = array_values(array_filter(array_map($mete, $sp))); $kSpt = array_values(array_filter(array_map($mete, $spt)));
    foreach ($sp as $i => $x) if (!empty($x['mv']) && isset($kSp[$i])) $pool[$kSp[$i]]['mv'] = $x['mv'];
    $kAp = [];
    foreach ($apTop as $x) { $k = $mete($x); if (!$k) continue; $kAp[] = $k; foreach ($x['gid'] as $g) if (isset($gCat[$g])) $cats[$k][$gCat[$g]] = 1; }
    $porCat = []; $nAp = count($apTop);
    foreach ($CATS as $id => $c) foreach ($c[2] as $g) {
        $l = podAppleGenero($r["g$g"] ?? '', $podImg, $podTxt); $nAp += count($l);
        foreach ($l as $x) { $k = $mete($x); if (!$k) continue; $cats[$k][$id] = 1; $porCat[$id][$g][] = $k; }
    }
    // Lo de Spotify que Apple no ubicó: su género sale del buscador de Apple (guardado por programa)
    $GF = "$DIR/podgen.json"; $gen = is_file($GF) ? (json_decode(file_get_contents($GF), true) ?: []) : [];
    $falta = []; $hoy = time();
    foreach (array_unique(array_merge($kSp, $kSpt)) as $k) {
        if (!empty($cats[$k])) continue;
        if (isset($gen[$k]) && $hoy - ($gen[$k]['f'] ?? 0) < 30 * 86400) continue;
        $falta[$k] = 'https://itunes.apple.com/search?media=podcast&entity=podcast&country=CO&limit=5&term=' . urlencode($pool[$k]['t']);
    }
    $pend = max(0, count($falta) - 20); $falta = array_slice($falta, 0, 20, true);
    if ($falta) {
        foreach (traer($falta) as $k => $b) {
            $j = json_decode((string) $b, true); if (!is_array($j)) continue;   // falló: se intenta en la próxima vuelta
            $hit = null;
            foreach ($j['results'] ?? [] as $x) { $c = podClave($x['collectionName'] ?? ''); if ($c !== '' && ($c === $k || (strlen($k) >= 6 && (strpos($c, $k) === 0 || strpos($k, $c) === 0)))) { $hit = $x; break; } }
            $gen[$k] = ['f' => $hoy, 'g' => $hit ? array_map('intval', $hit['genreIds'] ?? []) : [], 'ap' => $hit ? (string) ($hit['collectionId'] ?? '') : '', 'img' => $hit ? $podImg($hit['artworkUrl600'] ?? $hit['artworkUrl100'] ?? '') : ''];
        }
        uasort($gen, fn($a, $b) => ($a['f'] ?? 0) <=> ($b['f'] ?? 0));
        @file_put_contents($GF, json_encode(array_slice($gen, -800, null, true), JSON_UNESCAPED_SLASHES), LOCK_EX);
    }
    foreach (array_unique(array_merge($kSp, $kSpt)) as $k) {
        if (empty($gen[$k])) continue; $x = $gen[$k];
        if (empty($pool[$k]['ap']) && $x['ap']) $pool[$k]['ap'] = $x['ap'];
        if ((empty($pool[$k]['img']) || strpos($pool[$k]['img'], '400x400') === false) && $x['img']) $pool[$k]['img'] = $x['img'];
        if (empty($cats[$k])) foreach ($x['g'] as $g) if (isset($gCat[$g])) $cats[$k][$gCat[$g]] = 1;
    }
    $listas = [];
    $top = $kSp ?: $kAp;
    if (count($top) >= 4) $listas[] = ['id' => 'top', 'n' => 'Lo más escuchado', 'd' => $kSp ? 'lo más escuchado en Colombia en Spotify' : 'lo más escuchado en Colombia', 'k' => array_slice(array_values(array_unique($top)), 0, 30)];
    if (count($kSpt) >= 4) $listas[] = ['id' => 'tend', 'n' => 'En tendencia', 'd' => 'los que más están subiendo en Colombia', 'k' => array_slice(array_values(array_unique($kSpt)), 0, 30)];
    $spOrden = array_values(array_unique(array_merge($kSp, $kSpt, $kAp)));
    foreach ($CATS as $id => [$nom, $desc]) {
        // primero lo que más se escucha en Colombia (Spotify), intercalado con el ranking de Apple de ese género
        $a = array_values(array_filter($spOrden, fn($k) => isset($cats[$k][$id])));
        $b = []; $gl = array_values($porCat[$id] ?? []);
        for ($i = 0; $i < 40; $i++) foreach ($gl as $l) if (isset($l[$i])) $b[] = $l[$i];
        $ks = []; for ($i = 0; $i < 40 && count($ks) < 24; $i++) { foreach ([$a[$i] ?? null, $b[$i] ?? null] as $k) if ($k && !in_array($k, $ks, true)) $ks[] = $k; }
        if (count($ks) >= 4) $listas[] = ['id' => $id, 'n' => $nom, 'd' => $desc, 'k' => array_slice($ks, 0, 24)];
    }
    $usa = []; foreach ($listas as $l) foreach ($l['k'] as $k) $usa[$k] = 1;
    $pool = array_intersect_key($pool, $usa);
    foreach ($pool as $k => &$x) {
        $x['c'] = array_keys($cats[$k] ?? []);
        if ($x['img'] === '') unset($x['img']); if ($x['sp'] === '') unset($x['sp']); if ($x['ap'] === '') unset($x['ap']); if ($x['d'] === '') unset($x['d']); if (!$x['c']) unset($x['c']);
    } unset($x);
    if (count($listas) < 2) return [];
    return ['pool' => $pool, 'listas' => $listas, 'act' => date('c'), 'f' => ['sp' => count($sp), 'spt' => count($spt), 'ap' => $nAp, 'pend' => $pend]];
}
$pod = null; $PODF = "$DIR/podcasts1.json";
$podViejo = is_file($PODF) ? (json_decode(file_get_contents($PODF), true) ?: null) : null;
$podTtl = $podViejo && !empty($podViejo['f']['pend']) ? 2700 : 6 * 3600;   // si quedaron programas por ubicar, vuelve antes
$pod = $podViejo && time() - filemtime($PODF) < $podTtl ? $podViejo : null;
if (!$pod) {
    if (is_file($PODF)) @touch($PODF); else @file_put_contents($PODF, '');   // evita que varias visitas a la vez disparen la descarga
    $pod = podcastsArmar($POD_CATS, $DIR, $podImg, $podTxt) ?: $podViejo;
    if ($pod && $pod !== $podViejo) @file_put_contents($PODF, json_encode($pod, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
}
$out = ['google' => $google, 'playlists' => $pls, 'netflix' => $netflix, 'nf' => $nf, 'pod' => $pod, 'x' => $x, 'musica' => $musica, 'yt' => $yt, 'act' => date('c')];
if ($debug) { $out['debug'] = ['len' => array_map('strlen', $r), 'snip' => $snip]; echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT); exit; }
$js = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if ($google || $x || $musica) @file_put_contents($CF, $js, LOCK_EX);
echo $js;
