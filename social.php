<?php
/**
 * Tendencias para la sección Social (caché de 20 minutos):
 *  - Google: lo más buscado hoy en Colombia (Google Trends)
 *  - X: tendencias de la última hora en Colombia (trends24.in)
 *  - Wikipedia: artículos más leídos ayer en español
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=300');
date_default_timezone_set('America/Bogota');
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$CF = "$DIR/social-v1.json";
$debug = isset($_GET['debug']);
if (!$debug && is_file($CF) && time() - filemtime($CF) < 1200) { readfile($CF); exit; }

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
$ayer = date('Y/m/d', strtotime('-1 day')); $antier = date('Y/m/d', strtotime('-2 day'));
$r = traer([
    'g' => 'https://trends.google.com/trending/rss?geo=CO',
    'x' => 'https://trends24.in/colombia/',
    'w' => "https://wikimedia.org/api/rest_v1/metrics/pageviews/top/es.wikipedia/all-access/$ayer",
    'w2' => "https://wikimedia.org/api/rest_v1/metrics/pageviews/top/es.wikipedia/all-access/$antier",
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
if ($r['x']) {
    $i = strpos($r['x'], 'trend-card__list');
    if ($i !== false) {
        $j = strpos($r['x'], '</ol>', $i); $blk = substr($r['x'], $i, ($j ?: $i + 12000) - $i); $snip = substr($blk, 0, 1500);
        if (preg_match_all('/<li[^>]*>(.*?)<\/li>/s', $blk, $lis)) foreach ($lis[1] as $li) {
            if (!preg_match('/<a[^>]*>(.*?)<\/a>/s', $li, $a)) continue;
            $t = $txt($a[1]); if ($t === '') continue;
            $n = preg_match('/data-count="(\d+)"/', $li, $m) ? (int) $m[1] : (preg_match('/tweet-count[^>]*>([^<]+)</', $li, $m2) ? $txt($m2[1]) : null);
            $x[] = ['t' => $t, 'n' => $n];
            if (count($x) >= 20) break;
        }
    }
}

// Wikipedia
$wiki = [];
$wj = json_decode($r['w'] ?: $r['w2'], true);
if (!empty($wj['items'][0]['articles'])) foreach ($wj['items'][0]['articles'] as $a) {
    $t = $a['article'];
    if (preg_match('/^(Wikipedia|Especial|Special|Archivo|Ayuda|Portal|Categoría|Usuario|Anexo:Especial)[:_]|^Wikipedia:Portada$|^-$/u', $t) || $t === 'Wikipedia:Portada') continue;
    $wiki[] = ['t' => str_replace('_', ' ', $t), 'v' => $a['views']];
    if (count($wiki) >= 15) break;
}

$out = ['google' => $google, 'x' => $x, 'wiki' => $wiki, 'act' => date('c')];
if ($debug) { $out['debug'] = ['len' => array_map('strlen', $r), 'snip' => $snip]; echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT); exit; }
$js = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if ($google || $x || $wiki) @file_put_contents($CF, $js, LOCK_EX);
echo $js;
