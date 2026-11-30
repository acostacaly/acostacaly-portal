<?php
/**
 * Proxy de noticias del portal.
 *   noticias.php?f=clave   → un feed
 *   noticias.php?todo=1    → todos los feeds. Se sirve siempre una foto ya armada (cache/todo.json) al instante;
 *                            la renovación ocurre aparte: tarea programada (cron) o, de respaldo, después de responder.
 *   php noticias.php cron  → renueva todo (para la tarea programada de Hostinger, cada 10 minutos)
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
    'espectador'    => 'https://news.google.com/rss/search?q=site%3Aelespectador.com+when%3A1d&hl=es-419&gl=CO&ceid=CO%3Aes-419',
    'caracoltv'     => 'https://news.google.com/rss/search?q=site%3Anoticiascaracol.com+when%3A1d&hl=es-419&gl=CO&ceid=CO%3Aes-419',
    'caracolradio'  => 'https://caracol.com.co/arc/outboundfeeds/rss/?outputType=xml',
    'colombiano'    => 'https://www.elcolombiano.com/rss/colombia.xml',
    'heraldo'       => 'https://www.elheraldo.co/arc/outboundfeeds/rss/?outputType=xml',
    'elpaiscali'    => 'https://www.elpais.com.co/arc/outboundfeeds/rss/?outputType=xml',
    'infobaecol'    => 'https://www.infobae.com/arc/outboundfeeds/rss/category/colombia/?outputType=xml',
    'silla'         => 'https://www.lasillavacia.com/feed/',
    'orillas'       => 'https://www.las2orillas.co/feed/',
    'infobaeam'     => 'https://www.infobae.com/arc/outboundfeeds/rss/?outputType=xml',
    'cnn'           => 'https://news.google.com/rss/search?q=site%3Acnnespanol.cnn.com+when%3A1d&hl=es-419&gl=CO&ceid=CO%3Aes-419',
    'dw'            => 'https://rss.dw.com/rdf/rss-sp-all',
    'francia'       => 'https://www.france24.com/es/rss',
    'elmundo'       => 'https://e00-elmundo.uecdn.es/elmundo/rss/portada.xml',
    'europapress'   => 'https://www.europapress.es/rss/rss.aspx',
    'rtve'          => 'https://api2.rtve.es/rss/temas_noticias.xml',
    'valora'        => 'https://www.valoraanalitik.com/feed/',
    'semanaeco'     => 'https://www.semana.com/arc/outboundfeeds/rss/category/economia/?outputType=xml',
    'semanadep'     => 'https://www.semana.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
    'genbeta'       => 'https://www.genbeta.com/feedburner.xml',
    'tiempotec'     => 'https://www.eltiempo.com/rss/tecnosfera_novedades-tecnologia.xml',
    'xatakaredes'   => 'https://www.xataka.com/tag/redes-sociales/rss2.xml',
    'pubentre'      => 'https://www.publimetro.co/arc/outboundfeeds/rss/category/entretenimiento/?outputType=xml',
    'infovir'       => 'https://www.infobae.com/arc/outboundfeeds/rss/category/virales/?outputType=xml',
];
$TTL = 900;   // caché por feed (segundos)
$MAX = 12;    // noticias que se leen de cada feed
$GUARDA = 16; // noticias que se conservan por medio (se suman a las anteriores: si un medio falla, no se queda vacío)
$GNEWS = ['espectador', 'caracoltv', 'cnn'];   // vía Google Noticias: se limpia el nombre del medio del título
// Ruido que no es noticia (loterías, horóscopos)
$RUIDO = '/\b(loter[ií]a|chontico|baloto|chance|sin[uú]\s?fresco|astro\s?luz|super\s?astro|hor[oó]scopo|resultados? (del|de la) (loter|sorteo))/iu';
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
function parsear($xml, $max, $gn = false) {
    global $RUIDO;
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
        if ($gn) $titulo = preg_replace('/\s+-\s+[^-]{2,40}$/u', '', $titulo);
        if ($titulo === '' || !preg_match('#^https?://#i', $link) || preg_match($RUIDO, $titulo)) continue;
        $resumen = limpio((string) $it->description);
        if ($resumen === '') $resumen = limpio((string) $it->summary . (string) $it->children('http://purl.org/rss/1.0/modules/content/')->encoded);
        if ($resumen === $titulo || $gn) $resumen = '';
        $items[] = ['title' => $titulo, 'link' => $link, 'date' => $ts ? date('c', $ts) : null, 'image' => imagen($it), 'summary' => corta($resumen, 320)];
    }
    return $items;
}
function nuevoCurl($url) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3,
        CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 10, CURLOPT_ENCODING => '',
        CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 PortalHoy/4',
    ]);
    return $ch;
}
/** Une lo nuevo con lo que ya había (sin repetir), más reciente primero, sin notas de más de 3 días. */
function unir(array $nuevas, array $viejas, $cap) {
    $vistos = []; $out = [];
    foreach (array_merge($nuevas, $viejas) as $x) { $l = $x['link'] ?? ''; if ($l === '' || isset($vistos[$l])) continue; $vistos[$l] = 1; $out[] = $x; }
    usort($out, fn($a, $b) => strcmp($b['date'] ?? '', $a['date'] ?? ''));
    $lim = date('c', time() - 3 * 86400);
    $rec = array_values(array_filter($out, fn($x) => ($x['date'] ?? '') >= $lim));
    return array_slice(count($rec) >= 4 ? $rec : $out, 0, $cap);
}
/** Devuelve [clave => items] usando caché; descarga en paralelo lo vencido. */
function obtener(array $claves, array $FEEDS, $DIR, $TTL, $MAX) {
    global $GNEWS, $GUARDA;
    $out = []; $pend = [];
    foreach ($claves as $k) {
        $f = "$DIR/v3-$k.json";
        if (is_file($f) && time() - filemtime($f) < $TTL) { $out[$k] = json_decode(file_get_contents($f), true) ?: []; }
        else $pend[$k] = $f;
    }
    foreach ($pend as $f) if (is_file($f)) @touch($f);   // marca "en renovación" para que nadie más repita la descarga
    if ($pend) {
        $mh = curl_multi_init(); $hs = [];
        foreach ($pend as $k => $f) { $hs[$k] = nuevoCurl($FEEDS[$k]); curl_multi_add_handle($mh, $hs[$k]); }
        $activo = null;
        do { $st = curl_multi_exec($mh, $activo); if ($activo) curl_multi_select($mh, 1.0); } while ($activo && $st == CURLM_OK);
        foreach ($hs as $k => $ch) {
            $xml = curl_multi_getcontent($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_multi_remove_handle($mh, $ch); curl_close($ch);
            $viejas = is_file($pend[$k]) ? (json_decode(file_get_contents($pend[$k]), true) ?: []) : [];
            $items = ($xml && $code < 400) ? parsear($xml, $MAX, in_array($k, $GNEWS)) : null;
            if ($items) { $items = unir($items, $viejas, $GUARDA); @file_put_contents($pend[$k], json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX); $out[$k] = $items; }
            else { $out[$k] = $viejas; if (!is_file($pend[$k])) @file_put_contents($pend[$k], '[]', LOCK_EX); registrarFalla($k, $code); }
        }
        curl_multi_close($mh);
    }
    return $out;
}
function registrarFalla($k, $code) {
    global $DIR; $f = "$DIR/fallas.json"; $d = is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : [];
    $d[$k] = ['n' => ($d[$k]['n'] ?? 0) + 1, 'code' => $code, 't' => date('c')]; @file_put_contents($f, json_encode($d), LOCK_EX);
}
/** Renueva todo y deja una foto completa en cache/todo.json. Un solo proceso a la vez. */
function renovarTodo(array $FEEDS, $DIR, $TTL, $MAX, $forzar = false) {
    $lk = fopen("$DIR/renovar.lock", 'c'); if (!$lk || !flock($lk, LOCK_EX | LOCK_NB)) return null;
    @set_time_limit(120);
    $feeds = obtener(array_keys($FEEDS), $FEEDS, $DIR, $forzar ? 0 : $TTL, $MAX);
    $js = json_encode(['feeds' => $feeds, 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if (array_sum(array_map('count', $feeds)) > 50) { @file_put_contents("$DIR/todo.tmp", $js, LOCK_EX); @rename("$DIR/todo.tmp", "$DIR/todo.json"); }
    flock($lk, LOCK_UN); fclose($lk);
    return $js;
}

if (PHP_SAPI === 'cli') { renovarTodo($FEEDS, $DIR, 540, $MAX); echo "ok\n"; exit; }

if (isset($_GET['todo'])) {
    $T = "$DIR/todo.json";
    if (is_file($T)) {
        // Siempre al instante: la foto guardada. Si está vieja, se renueva después de responder.
        readfile($T);
        if (time() - filemtime($T) >= $TTL) {
            if (function_exists('litespeed_finish_request')) litespeed_finish_request(); elseif (function_exists('fastcgi_finish_request')) fastcgi_finish_request(); else exit;
            ignore_user_abort(true); renovarTodo($FEEDS, $DIR, $TTL, $MAX);
        }
        exit;
    }
    $js = renovarTodo($FEEDS, $DIR, $TTL, $MAX);
    if ($js === null) { $feeds = []; foreach (array_keys($FEEDS) as $k) { $f = "$DIR/v3-$k.json"; $feeds[$k] = is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : []; } $js = json_encode(['feeds' => $feeds, 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); }
    echo $js; exit;
}
$f = isset($_GET['f']) ? preg_replace('/[^a-z]/', '', strtolower($_GET['f'])) : '';
if (!isset($FEEDS[$f])) salir(400, ['error' => 'feed desconocido']);
$r = obtener([$f], $FEEDS, $DIR, $TTL, $MAX);
echo json_encode(['items' => $r[$f], 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
