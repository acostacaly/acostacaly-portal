<?php
/**
 * Proxy de noticias del portal.
 *   noticias.php?f=clave   → un feed
 *   noticias.php?todo=1    → todos los feeds (en paralelo, con caché de 15 min por feed)
 * Devuelve título, enlace, fecha, imagen y un resumen corto de cada noticia.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=300');
header('X-Content-Type-Options: nosniff');

$FEEDS = [
    'eltiempo'      => 'https://www.eltiempo.com/rss/colombia.xml',
    'semana'        => 'https://www.semana.com/arc/outboundfeeds/rss/?outputType=xml',
    'bbc'           => 'https://feeds.bbci.co.uk/mundo/rss.xml',
    'elpais'        => 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/america/portada',
    'elpaisint'     => 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/internacional/portada',
    'xataka'        => 'https://www.xataka.com/index.xml',
    'elpaistec'     => 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/tecnologia/portada',
    'tecnosfera'    => 'https://www.eltiempo.com/rss/tecnosfera.xml',
    'xatakaia'      => 'https://www.xataka.com/tag/inteligencia-artificial/rss2.xml',
    'elpaisia'      => 'https://feeds.elpais.com/mrss-s/list/ep/site/elpais.com/tag/inteligencia_artificial_a',
    'wwwhatia'      => 'https://wwwhatsnew.com/category/inteligencia-artificial/feed/',
    'elpaiscien'    => 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ciencia/portada',
    'bbccien'       => 'https://feeds.bbci.co.uk/mundo/temas/ciencia/rss.xml',
    'nasa'          => 'https://ciencia.nasa.gov/feed/',
    'eltiemposalud' => 'https://www.eltiempo.com/rss/salud.xml',
    'bbcsalud'      => 'https://feeds.bbci.co.uk/mundo/temas/salud/rss.xml',
    'elpaissalud'   => 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/salud-y-bienestar/portada',
    'larepublica'   => 'https://www.larepublica.co/rss/',
    'portafolio'    => 'https://www.portafolio.co/rss/economia.xml',
    'elpaiseco'     => 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/economia/portada',
    'eltiempodep'   => 'https://www.eltiempo.com/rss/deportes.xml',
    'marca'         => 'https://e00-marca.uecdn.es/rss/portada.xml',
    'md'            => 'https://www.mundodeportivo.com/rss/home.xml',
    'eltdepfut'     => 'https://www.eltiempo.com/rss/deportes_futbol-colombiano.xml',
    'elpdep'        => 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/deportes/portada',
    'semgente'      => 'https://www.semana.com/arc/outboundfeeds/rss/category/gente/?outputType=xml',
    'm20gente'      => 'https://www.20minutos.es/rss/gente/',
    'elpgente'      => 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/gente/portada',
    'elptv'         => 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/television/portada',
    'eltentret'     => 'https://www.eltiempo.com/rss/cultura_entretenimiento.xml',
    'eltcine'       => 'https://www.eltiempo.com/rss/cultura_cine-y-tv.xml',
    'espinof'       => 'https://www.espinof.com/feedburner.xml',
    'cinemania'     => 'https://www.20minutos.es/rss/cinemania/',
    'eom'           => 'https://elordenmundial.com/feed/',
];
$TTL = 900;   // caché por feed (segundos)
$MAX = 12;    // noticias por feed
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);

function salir($code, $data) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function limpio($s) {
    $s = preg_replace('/<(script|style)\b[^>]*>.*?<\/\1>/is', ' ', (string) $s);
    return trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($s), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
}
function corta($s, $n) {
    if (mb_strlen($s, 'UTF-8') <= $n) return $s;
    $s = mb_substr($s, 0, $n, 'UTF-8');
    return preg_replace('/\s+\S*$/u', '', $s) . '…';
}
function imagen($it) {
    $img = '';
    $media = $it->children('http://search.yahoo.com/mrss/');
    $grupos = [$media];
    if (isset($media->group)) $grupos[] = $media->group;
    foreach ($grupos as $g) {
        if ($img) break;
        if (isset($g->content)) foreach ($g->content as $mc) {
            $a = $mc->attributes(); $t = (string) $a['type']; $m = (string) $a['medium'];
            if ((string) $a['url'] && ($t === '' || stripos($t, 'image') === 0 || $m === 'image')) { $img = (string) $a['url']; break; }
        }
        if (!$img && isset($g->thumbnail)) $img = (string) $g->thumbnail->attributes()['url'];
    }
    if (!$img && isset($it->enclosure)) {
        $a = $it->enclosure->attributes(); $t = (string) $a['type'];
        if ($t === '' || stripos($t, 'image') === 0) $img = (string) $a['url'];
    }
    if (!$img) {
        $html = (string) $it->description . (string) $it->children('http://purl.org/rss/1.0/modules/content/')->encoded . (string) $it->content . (string) $it->summary;
        if (preg_match('/<img[^>]+src=["\']([^"\']+)/i', $html, $m)) $img = html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
    return preg_match('#^https?://#i', $img) ? $img : '';
}
function parsear($xml, $max) {
    libxml_use_internal_errors(true);
    $doc = simplexml_load_string($xml, 'SimpleXMLElement', LIBXML_NOCDATA | LIBXML_NONET);
    if ($doc === false) return null;
    $nodos = isset($doc->channel->item) ? $doc->channel->item : (isset($doc->item) ? $doc->item : $doc->entry);
    $items = [];
    foreach ($nodos as $it) {
        if (count($items) >= $max) break;
        $titulo = limpio($it->title);
        $link = (string) $it->link;
        if ($link === '' && isset($it->link['href'])) $link = (string) $it->link['href'];
        if ($link === '') foreach ($it->link as $l) { if ((string) $l['rel'] !== 'self') { $link = (string) $l['href']; break; } }
        $fecha = (string) ($it->pubDate ?: $it->published ?: $it->updated);
        if ($fecha === '') { $dc = $it->children('http://purl.org/dc/elements/1.1/'); $fecha = (string) $dc->date; }
        $ts = $fecha ? strtotime($fecha) : false;
        if ($titulo === '' || !preg_match('#^https?://#i', $link)) continue;
        $resumen = limpio((string) $it->description);
        if ($resumen === '') $resumen = limpio((string) $it->summary . (string) $it->children('http://purl.org/rss/1.0/modules/content/')->encoded);
        if ($resumen === $titulo) $resumen = '';
        $items[] = ['title' => $titulo, 'link' => $link, 'date' => $ts ? date('c', $ts) : null, 'image' => imagen($it), 'summary' => corta($resumen, 320)];
    }
    return $items;
}
function nuevoCurl($url) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3,
        CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 10, CURLOPT_ENCODING => '',
        CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; PortalHoy/3.0)',
    ]);
    return $ch;
}
/** Devuelve [clave => items] usando caché; descarga en paralelo lo vencido. */
function obtener(array $claves, array $FEEDS, $DIR, $TTL, $MAX) {
    $out = []; $pend = [];
    foreach ($claves as $k) {
        $f = "$DIR/v3-$k.json";
        if (is_file($f) && time() - filemtime($f) < $TTL) { $out[$k] = json_decode(file_get_contents($f), true) ?: []; }
        else $pend[$k] = $f;
    }
    if ($pend) {
        $mh = curl_multi_init(); $hs = [];
        foreach ($pend as $k => $f) { $hs[$k] = nuevoCurl($FEEDS[$k]); curl_multi_add_handle($mh, $hs[$k]); }
        $activo = null;
        do { $st = curl_multi_exec($mh, $activo); if ($activo) curl_multi_select($mh, 1.0); } while ($activo && $st == CURLM_OK);
        foreach ($hs as $k => $ch) {
            $xml = curl_multi_getcontent($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_multi_remove_handle($mh, $ch); curl_close($ch);
            $items = ($xml && $code < 400) ? parsear($xml, $MAX) : null;
            if ($items) { @file_put_contents($pend[$k], json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX); $out[$k] = $items; }
            elseif (is_file($pend[$k])) { $out[$k] = json_decode(file_get_contents($pend[$k]), true) ?: []; }   // mejor algo viejo que nada
            else $out[$k] = [];
        }
        curl_multi_close($mh);
    }
    return $out;
}

if (isset($_GET['todo'])) {
    $feeds = obtener(array_keys($FEEDS), $FEEDS, $DIR, $TTL, $MAX);
    echo json_encode(['feeds' => $feeds, 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
$f = isset($_GET['f']) ? preg_replace('/[^a-z]/', '', strtolower($_GET['f'])) : '';
if (!isset($FEEDS[$f])) salir(400, ['error' => 'feed desconocido']);
$r = obtener([$f], $FEEDS, $DIR, $TTL, $MAX);
echo json_encode(['items' => $r[$f], 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
