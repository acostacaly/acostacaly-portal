<?php
/**
 * Proxy de noticias del portal.
 *   noticias.php?f=clave   → un feed
 *   noticias.php?todo=1    → todos los feeds. Se sirve siempre una foto ya armada (cache/todo.json) al instante;
 *                            la renovación ocurre aparte: tarea programada (cron) o, de respaldo, después de responder.
 *   noticias.php?ext=clave → los extractos largos de un medio ({enlace: texto}); la app los pide al abrir una noticia
 *   noticias.php?medir=1   → cuánto texto da cada medio (promedio de caracteres del resumen y del extracto)
 *   php noticias.php cron  → renueva todo (para la tarea programada de Hostinger, cada 10 minutos)
 * Devuelve título, enlace, fecha, imagen y un resumen corto de cada noticia.
 * El extracto largo (hasta ~3 párrafos) sale solo de lo que el medio publica en su propio feed (description o
 * content:encoded), nunca de la página del artículo; se guarda aparte para que la carga de la portada no pese más.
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
    'colombtend'    => 'https://www.elcolombiano.com/rss/tendencias.xml',
    // v104: más medios (Colombia, Latinoamérica, deporte y tenis) para que el inicio no repita siempre los mismos
    'vanguardia'    => 'https://www.vanguardia.com/arc/outboundfeeds/rss/?outputType=xml',
    'pubnoti'       => 'https://www.publimetro.co/arc/outboundfeeds/rss/category/noticias/?outputType=xml',
    'minutotreinta' => 'https://www.minuto30.com/feed/',
    'occidente'     => 'https://occidente.co/feed/',
    'radional'      => 'https://www.radionacional.co/rss.xml',
    'colombneg'     => 'https://www.elcolombiano.com/rss/negocios.xml',
    'eltmundo'      => 'https://www.eltiempo.com/rss/mundo.xml',
    'colombmundo'   => 'https://www.elcolombiano.com/rss/internacional.xml',
    'eltlatam'      => 'https://www.eltiempo.com/rss/mundo_latinoamerica.xml',
    'infobaelat'    => 'https://www.infobae.com/arc/outboundfeeds/rss/category/america/?outputType=xml',
    'lanacion'      => 'https://www.lanacion.com.ar/arc/outboundfeeds/rss/?outputType=xml',
    'clarin'        => 'https://www.clarin.com/rss/lo-ultimo/',
    'universalmx'   => 'https://www.eluniversal.com.mx/arc/outboundfeeds/rss/?outputType=xml',
    'latercera'     => 'https://www.latercera.com/arc/outboundfeeds/rss/?outputType=xml',
    'eluniverso'    => 'https://www.eluniverso.com/arc/outboundfeeds/rss/?outputType=xml',
    'ascol'         => 'https://feeds.as.com/mrss-s/pages/as/site/colombia.as.com/portada',
    'heraldodep'    => 'https://www.elheraldo.co/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
    'vanguardiadep' => 'https://www.vanguardia.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
    'pubdep'        => 'https://www.publimetro.co/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
    'astenis'       => 'https://feeds.as.com/mrss-s/pages/as/site/as.com/section/tenis/portada',
    'mdtenis'       => 'https://www.mundodeportivo.com/rss/tenis.xml',
];
$TTL = 900;   // caché por feed (segundos)
$MAX = 12;    // noticias que se leen de cada feed
$GUARDA = 16; // noticias que se conservan por medio (se suman a las anteriores: si un medio falla, no se queda vacío)
$GNEWS = ['espectador', 'caracoltv', 'cnn'];   // vía Google Noticias: se limpia el nombre del medio del título
// Ruido que no es noticia (loterías, horóscopos)
$RUIDO = '/\b(loter[ií]a|chontico|baloto|chance|sin[uú]\s?fresco|astro\s?luz|super\s?astro|hor[oó]scopo|resultados? (del|de la|de) (loter|sorteo|hoy)|dorado (ma[ñn]ana|tarde|noche)|cafeterito|paisita|culona|pijao de oro|motil[oó]n|antioque[ñn]ita|sinuano (d[ií]a|noche)|sorteo realizado)/iu';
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
/** Texto en párrafos a partir del HTML del feed. */
function parrafos($html, $titulo) {
    // Fuera: publicaciones incrustadas de redes (van en blockquote), fotos, videos y tablas.
    $h = preg_replace('/<(script|style|figure|figcaption|iframe|table|blockquote)\b[^>]*>.*?<\/\1>/is', ' ', (string) $html);
    $h = preg_replace('/<\/(p|div|li|h[1-6])>|<br\s*\/?>/i', "\n\n", $h);
    $t = html_entity_decode(strip_tags($h), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $out = []; $nt = mb_strtolower($titulo, 'UTF-8');
    foreach (preg_split('/\n\s*\n/u', $t) as $p) {
        $p = trim(preg_replace('/\s+/u', ' ', $p));
        $p = trim(preg_replace('/\s*(\[(…|\.\.\.|&hellip;)\]|\(…\))\s*$/u', '', $p));
        if (mb_strlen($p, 'UTF-8') < 40 || mb_strtolower($p, 'UTF-8') === $nt) continue;
        if (preg_match('/^(the post|la entrada|el artículo|lea también|lee también|le puede interesar|te puede interesar|siga leyendo|sigue leyendo|continúa leyendo|continuar leyendo|leer más|haga clic|suscr|vea también|mira también|también le puede|recomendado|en video|ver video)\b/iu', $p)) continue;
        if (preg_match('/appeared first on|apareció primero en|se publicó primero en/iu', $p)) continue;
        if (preg_match('/pic\.twitter\.com|https?:\/\/t\.co\/|\(@\w+\)\s*\w+ \d/iu', $p)) continue;
        $le = preg_match_all('/\p{L}/u', $p); if ($le && preg_match_all('/\p{Lu}/u', $p) / $le > 0.6) continue;   // gritos en mayúsculas
        $out[] = $p;
    }
    return $out;
}
/** Extracto para leer en la app: hasta 3 párrafos y ~1000 caracteres, cortado en una frase. Vacío si no aporta más que el resumen. */
function extracto($desc, $cont, $titulo, $resumen) {
    $a = parrafos($desc, $titulo); $b = parrafos($cont, $titulo);
    $la = mb_strlen(implode(' ', $a), 'UTF-8'); $lb = mb_strlen(implode(' ', $b), 'UTF-8');
    $ps = $lb > $la + 60 ? $b : $a;
    $sel = []; $n = 0;
    foreach ($ps as $p) {
        if (count($sel) >= 5 || $n >= 1100) break;   // v104: hasta 5 párrafos (~1.500 caracteres) para un resumen ampliado más completo
        $lp = mb_strlen($p, 'UTF-8');
        if ($n + $lp > 1500) {
            $c = mb_substr($p, 0, 1500 - $n, 'UTF-8');
            if (preg_match('/^(.{80,}[.!?…»”"])\s/su', $c . ' ', $m)) { $sel[] = $m[1]; }
            elseif (!$sel) { $sel[] = preg_replace('/\s+\S*$/u', '', $c) . '…'; }
            break;
        }
        $sel[] = $p; $n += $lp;
    }
    $txt = implode("\n\n", $sel);
    return mb_strlen($txt, 'UTF-8') > mb_strlen($resumen, 'UTF-8') + 80 ? $txt : '';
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
        $resumen = corta($resumen, 320);
        $cont = (string) $it->children('http://purl.org/rss/1.0/modules/content/')->encoded;
        if ($cont === '') $cont = (string) $it->content;
        $ext = $gn ? '' : extracto((string) $it->description ?: (string) $it->summary, $cont, $titulo, $resumen);
        $items[] = ['title' => $titulo, 'link' => $link, 'date' => $ts ? date('c', $ts) : null, 'image' => imagen($it), 'summary' => $resumen, 'ext' => $ext];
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
/** Une lo nuevo con lo que ya había (sin repetir), más reciente primero, sin notas de más de 3 días (14 si el medio publica poco). */
function unir(array $nuevas, array $viejas, $cap) {
    $vistos = []; $out = [];
    foreach (array_merge($nuevas, $viejas) as $x) { $l = $x['link'] ?? ''; if ($l === '' || isset($vistos[$l])) continue; $vistos[$l] = 1; $out[] = $x; }
    usort($out, fn($a, $b) => strcmp($b['date'] ?? '', $a['date'] ?? ''));
    $lim = date('c', time() - 3 * 86400);
    $rec = array_values(array_filter($out, fn($x) => ($x['date'] ?? '') >= $lim));
    // Si un medio publica poco, se completa con notas de hasta 14 días, nunca más viejas (antes salían notas de hace años).
    $lim2 = date('c', time() - 14 * 86400);
    $alt = array_values(array_filter($out, fn($x) => ($x['date'] ?? '') === '' || $x['date'] >= $lim2));
    return array_slice(count($rec) >= 4 ? $rec : $alt, 0, $cap);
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
    // v106: de a 12 medios por tanda y soltando cada respuesta al leerla, para no pasar el límite de memoria
    // del servidor con tantos medios; si un medio trae algo raro, se salta ese y siguen los demás.
    foreach (array_chunk($pend, 12, true) as $tanda) {
        $mh = curl_multi_init(); $hs = [];
        foreach ($tanda as $k => $f) { $hs[$k] = nuevoCurl($FEEDS[$k]); curl_multi_add_handle($mh, $hs[$k]); }
        $activo = null;
        do { $st = curl_multi_exec($mh, $activo); if ($activo) curl_multi_select($mh, 1.0); } while ($activo && $st == CURLM_OK);
        foreach ($hs as $k => $ch) {
            $xml = curl_multi_getcontent($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_multi_remove_handle($mh, $ch); curl_close($ch); unset($hs[$k]);
            $viejas = is_file($pend[$k]) ? (json_decode(file_get_contents($pend[$k]), true) ?: []) : [];
            try { $items = ($xml && $code < 400) ? parsear($xml, $MAX, in_array($k, $GNEWS)) : null; } catch (Throwable $e) { $items = null; }
            $xml = null;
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
/** Quita los extractos largos (van aparte, en ?ext=). */
function sinExt(array $feeds) { foreach ($feeds as $k => $l) foreach ($l as $i => $x) unset($feeds[$k][$i]['ext']); return $feeds; }
/** Renueva todo y deja una foto completa en cache/todo.json. Un solo proceso a la vez. */
function renovarTodo(array $FEEDS, $DIR, $TTL, $MAX, $forzar = false) {
    $lk = fopen("$DIR/renovar.lock", 'c'); if (!$lk || !flock($lk, LOCK_EX | LOCK_NB)) return null;
    @set_time_limit(120);
    $feeds = obtener(array_keys($FEEDS), $FEEDS, $DIR, $forzar ? 0 : $TTL, $MAX);
    $js = json_encode(['feeds' => sinExt($feeds), 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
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
    if ($js === null) { $feeds = []; foreach (array_keys($FEEDS) as $k) { $f = "$DIR/v3-$k.json"; $feeds[$k] = is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : []; } $js = json_encode(['feeds' => sinExt($feeds), 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); }
    echo $js; exit;
}
if (isset($_GET['ext'])) {
    // Solo lee la copia del servidor (no descarga nada): sirve igual para uno o para miles de usuarios.
    $k = preg_replace('/[^a-z]/', '', strtolower((string) $_GET['ext']));
    if (!isset($FEEDS[$k])) salir(400, ['error' => 'feed desconocido']);
    $f = "$DIR/v3-$k.json"; $x = [];
    foreach ((is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : []) as $it) if (!empty($it['ext'])) $x[$it['link']] = $it['ext'];
    echo json_encode(['x' => (object) $x], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit;
}
if (isset($_GET['medir'])) {
    header('Cache-Control: no-store');
    $r = [];
    foreach (array_keys($FEEDS) as $k) {
        $f = "$DIR/v3-$k.json"; $l = is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : [];
        $n = count($l); $s = $e = $ce = 0;
        foreach ($l as $it) { $s += mb_strlen($it['summary'] ?? '', 'UTF-8'); $le = mb_strlen($it['ext'] ?? '', 'UTF-8'); $e += $le; if ($le) $ce++; }
        $r[$k] = ['notas' => $n, 'resumen' => $n ? round($s / $n) : 0, 'extracto' => $ce ? round($e / $ce) : 0, 'con_extracto' => $ce];
    }
    $T = "$DIR/todo.json"; $fa = "$DIR/fallas.json";
    $r['_estado'] = ['todo_hace_seg' => is_file($T) ? time() - filemtime($T) : null, 'memoria' => ini_get('memory_limit'), 'fallas' => is_file($fa) ? (json_decode(file_get_contents($fa), true) ?: []) : []];
    echo json_encode($r, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT); exit;
}
$f = isset($_GET['f']) ? preg_replace('/[^a-z]/', '', strtolower($_GET['f'])) : '';
if (!isset($FEEDS[$f])) salir(400, ['error' => 'feed desconocido']);
$r = obtener([$f], $FEEDS, $DIR, $TTL, $MAX);
echo json_encode(['items' => sinExt($r)[$f], 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
