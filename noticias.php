<?php
/**
 * Proxy de noticias del portal.
 *   noticias.php?f=clave   → un feed
 *   datos/noticias.json    → v129: la misma foto que ?todo=1 como archivo estático (lo que pide la app primero).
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
    // v125: Noticias Caracol directo de su mapa de noticias (antes vía Google Noticias, que hoy respondía 429 y no traía fotos)
    'caracoltv'     => 'https://www.noticiascaracol.com/content-sitemap-latest.xml',
    'rcn'           => 'https://www.noticiasrcn.com/feed-kiosko-google',
    // v132: más medios colombianos (variedad): Blu Radio por su mapa de noticias (como Caracol) y El Nuevo Siglo por RSS
    'blu'           => 'https://www.bluradio.com/content-sitemap-latest.xml',
    'nuevosiglo'    => 'https://www.elnuevosiglo.com.co/rss.xml',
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
    'valora'        => 'https://www.valoraanalitik.com/feed/',
    'semanaeco'     => 'https://www.semana.com/arc/outboundfeeds/rss/category/economia/?outputType=xml',
    'semanadep'     => 'https://www.semana.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
    'genbeta'       => 'https://www.genbeta.com/feedburner.xml',
    'tiempotec'     => 'https://www.eltiempo.com/rss/tecnosfera_novedades-tecnologia.xml',
    'xatakaredes'   => 'https://www.xataka.com/tag/redes-sociales/rss2.xml',
    'pubentre'      => 'https://www.publimetro.co/arc/outboundfeeds/rss/category/entretenimiento/?outputType=xml',
    'infovir'       => 'https://www.infobae.com/arc/outboundfeeds/rss/category/virales/?outputType=xml',
    'colombtend'    => 'https://www.elcolombiano.com/rss/tendencias.xml',
    // v153: más fuentes para Virales y redes (las de antes publicaban muy poco y el carrusel parecía quieto)
    // v157: recetas del día (las lee recetas.php; la app no las muestra como noticias)
    'inforecetas'   => 'https://www.infobae.com/arc/outboundfeeds/rss/category/recetas/?outputType=xml',
    'dapaladar'     => 'https://www.directoalpaladar.com/index.xml',
    'infotend'      => 'https://www.infobae.com/arc/outboundfeeds/rss/category/tendencias/?outputType=xml',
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
const EXTRACTO_MAX = 1500;   // v129: tope del texto que se muestra de cada nota (el resto, en el medio)
$TTL = 900;   // caché por feed (segundos)
$MAX = 12;    // noticias que se leen de cada feed
$GUARDA = 16; // noticias que se conservan por medio (se suman a las anteriores: si un medio falla, no se queda vacío)
$GNEWS = ['espectador', 'cnn'];   // vía Google Noticias: se limpia el nombre del medio del título
$OGIMG = ['caracoltv', 'blu'];   // v125: su mapa no trae fotos; se toma la foto de la página de cada nota nueva (pocas por vuelta)
// Ruido que no es noticia (loterías, horóscopos)
$RUIDO = '/\b(loter[ií]a|chontico|baloto|chance|sin[uú]\s?fresco|astro\s?luz|super\s?astro|hor[oó]scopo|resultados? (del|de la|de) (loter|sorteo|hoy)|dorado (ma[ñn]ana|tarde|noche)|cafeterito|paisita|culona|pijao de oro|motil[oó]n|antioque[ñn]ita|sinuano (d[ií]a|noche)|carib[eé][ñn]a (d[ií]a|noche)|sorteo realizado|pico y placa)/iu';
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
/** Texto en bloques a partir del HTML del feed o de la página: párrafos, subtítulos ("## ") y viñetas ("• "). */
function parrafos($html, $titulo) {
    // Fuera: publicaciones incrustadas de redes (van en blockquote), fotos, videos y tablas.
    $h = preg_replace('/<(script|style|figure|figcaption|iframe|table|blockquote|aside|nav|form|button)\b[^>]*>.*?<\/\1>/is', ' ', (string) $html);
    // v110: los subtítulos y las listas del medio se conservan para que el texto quede ordenado.
    $h = preg_replace('/<h[2-4]\b[^>]*>(.*?)<\/h[2-4]>/is', "\n\n\x01$1\n\n", $h);
    $h = preg_replace('/<p\b[^>]*>\s*<(strong|b)\b[^>]*>([^<]{4,110})<\/\1>\s*<\/p>/is', "\n\n\x01$2\n\n", $h);
    $h = preg_replace('/<li\b[^>]*>/i', "\n\n\x02", $h);
    $h = preg_replace('/<\/(p|div|li|ul|ol|h[1-6])>|<br\s*\/?>/i', "\n\n", $h);
    $t = html_entity_decode(strip_tags($h), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $out = []; $nt = mb_strtolower($titulo, 'UTF-8');
    $promo = '/^(the post|la entrada|el artículo|lea también|lee también|le puede interesar|te puede interesar|puede interesarle|siga leyendo|sigue leyendo|continúa leyendo|continuar leyendo|leer más|lea más|haga clic|suscr|vea también|mira también|también le puede|recomendado|en video|ver video|noticias relacionadas|más noticias|últimas noticias|síguenos|siga a|únete|unete|descarga|escucha|whatsapp|canal de)\b/iu';
    foreach (preg_split('/\n\s*\n/u', $t) as $p) {
        $tipo = '';
        if (preg_match('/^\s*([\x01\x02])/', $p, $m)) $tipo = $m[1];
        $p = trim(preg_replace('/[\x01\x02]/', '', $p));
        $p = trim(preg_replace('/\s+/u', ' ', $p));
        $p = trim(preg_replace('/\s*(\[(…|\.\.\.|&hellip;)\]|\(…\))\s*$/u', '', $p));
        // v113: frases pegadas al unir viñetas ("…mientras se sirve.Comida fría…"): se separan con un espacio.
        $p = preg_replace('/(?<=\p{Ll}\p{Ll}[.!?])(?=\p{Lu}\p{Ll})/u', ' ', $p);
        if ($p === '' || mb_strtolower($p, 'UTF-8') === $nt) continue;
        if (preg_match($promo, $p) || preg_match('/appeared first on|apareció primero en|se publicó primero en/iu', $p)) continue;
        if (preg_match('/pic\.twitter\.com|https?:\/\/t\.co\/|\(@\w+\)\s*\w+ \d/iu', $p)) continue;
        // Titulares de otras notas metidos entre paréntesis en medio del texto: "…domingo. (Otra nota: hora y TV) Pablo…".
        $p = trim(preg_replace('/(?<=[.!?…»”"])\s*\((?:[^().]{35,220})\)\s*(?=[\p{Lu}¿¡«"“])/u', ' ', $p));
        $lp = mb_strlen($p, 'UTF-8');
        if ($tipo === "\x01" && $lp >= 4 && $lp <= 120 && !preg_match('/\.$/u', $p)) { $out[] = '## ' . rtrim($p, ': '); continue; }
        if ($tipo === "\x02" && $lp >= 15) { $out[] = '• ' . $p; continue; }
        if ($lp < 40) continue;
        $le = preg_match_all('/\p{L}/u', $p); if ($le && preg_match_all('/\p{Lu}/u', $p) / $le > 0.6) continue;   // gritos en mayúsculas
        foreach (partir($p) as $q) $out[] = $q;
    }
    // Sin subtítulos sueltos: uno al final o dos seguidos no aportan.
    $r = [];
    foreach ($out as $i => $b) { if (str_starts_with($b, '## ') && (!isset($out[$i + 1]) || str_starts_with($out[$i + 1], '## '))) continue; $r[] = $b; }
    // Las viñetas solo si hay al menos dos seguidas (una sola suele ser un menú o un enlace).
    $f = [];
    foreach ($r as $i => $b) { if (str_starts_with($b, '• ') && !str_starts_with($r[$i - 1] ?? '', '• ') && !str_starts_with($r[$i + 1] ?? '', '• ')) { if (mb_strlen($b, 'UTF-8') >= 60) $f[] = mb_substr($b, 2, null, 'UTF-8'); continue; } $f[] = $b; }
    return $f;
}
/** Un párrafo muy largo (un bloque sin cortes) se parte en frases, en párrafos de unas 3 o 4 líneas. */
function partir($p) {
    if (mb_strlen($p, 'UTF-8') <= 650) return [$p];
    $fr = preg_split('/(?<=[.!?…»”"])\s+(?=[«"“¿¡\p{Lu}0-9])/u', $p);
    $out = []; $cur = '';
    foreach ($fr as $f) {
        if ($cur !== '' && mb_strlen($cur, 'UTF-8') >= 280 && mb_strlen($cur . ' ' . $f, 'UTF-8') > 460) { $out[] = $cur; $cur = $f; }
        else $cur = $cur === '' ? $f : "$cur $f";
    }
    if ($cur !== '') { if ($out && mb_strlen($cur, 'UTF-8') < 120) $out[count($out) - 1] .= " $cur"; else $out[] = $cur; }
    return $out;
}
/** Elige bloques hasta $max caracteres de texto, cortando en una frase completa. */
function escoger(array $ps, $max, $bloques) {
    $sel = []; $n = 0;
    foreach ($ps as $p) {
        if (count($sel) >= $bloques || $n >= $max - 120) break;
        $lp = mb_strlen($p, 'UTF-8');
        if ($n + $lp > $max) {
            if (str_starts_with($p, '## ')) break;
            $c = mb_substr($p, 0, $max - $n, 'UTF-8');
            if (preg_match('/^(.{80,}[.!?…»”"])\s/su', $c . ' ', $m)) { $sel[] = $m[1]; }
            elseif (!$sel) { $sel[] = preg_replace('/\s+\S*$/u', '', $c) . '…'; }
            break;
        }
        $sel[] = $p; $n += $lp;
    }
    while ($sel && str_starts_with(end($sel), '## ')) array_pop($sel);
    return implode("\n\n", $sel);
}
/**
 * Texto para leer en la app, de lo que el medio publica en su propio feed (description o content:encoded).
 * v110: con subtítulos y viñetas. v129: hasta 1.500 caracteres y 6 bloques (antes 3.500 y 14), para mostrar solo la entrada
 * de la nota y mandar al medio por el resto (menos riesgo de derechos de autor). Vacío si no aporta más que el resumen.
 */
function extracto($desc, $cont, $titulo, $resumen) {
    $a = parrafos($desc, $titulo); $b = parrafos($cont, $titulo);
    $la = mb_strlen(implode(' ', $a), 'UTF-8'); $lb = mb_strlen(implode(' ', $b), 'UTF-8');
    $txt = escoger($lb > $la + 60 ? $b : $a, EXTRACTO_MAX, 6);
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
    // v128: segundo intento sin caracteres de control (un solo carácter inválido tumbaba el feed entero, p. ej. El Heraldo)
    if ($doc === false) { libxml_clear_errors(); $doc = simplexml_load_string(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', $xml), 'SimpleXMLElement', LIBXML_NOCDATA | LIBXML_NONET | LIBXML_PARSEHUGE); }
    if ($doc === false) return null;
    if (isset($doc->url)) return parsearMapa($doc, $max);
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
        // v132: feeds que repiten el título al comienzo del resumen (p. ej. El Nuevo Siglo)
        if ($resumen !== $titulo && mb_stripos($resumen, $titulo) === 0) $resumen = ltrim(mb_substr($resumen, mb_strlen($titulo)), " .:-–—\t");
        if ($resumen === $titulo || $resumen === '' || $gn) $resumen = '';
        $resumen = corta($resumen, 320);
        $cont = (string) $it->children('http://purl.org/rss/1.0/modules/content/')->encoded;
        if ($cont === '') $cont = (string) $it->content;
        $ext = $gn ? '' : extracto((string) $it->description ?: (string) $it->summary, $cont, $titulo, $resumen);
        $items[] = ['title' => $titulo, 'link' => $link, 'date' => $ts ? date('c', $ts) : null, 'image' => imagen($it), 'summary' => $resumen, 'ext' => $ext];
    }
    return $items;
}
/** v125: mapa de noticias de Google (sitemap con <news:news>), p. ej. Noticias Caracol: título, fecha y enlace; lo más reciente primero. */
function parsearMapa($doc, $max) {
    global $RUIDO;
    $todo = [];
    foreach ($doc->url as $u) {
        $link = trim((string) $u->loc);
        $nw = $u->children('http://www.google.com/schemas/sitemap-news/0.9');
        if (!isset($nw->news)) continue;
        $n = $nw->news;
        $titulo = limpio(preg_replace('/\s*[-|]\s*(Noticias\s?Caracol|Blu\s?Radio)\s*$/iu', '', (string) $n->title));
        $ts = strtotime((string) $n->publication_date);
        $im = $u->children('http://www.google.com/schemas/sitemap-image/1.1');
        $img = isset($im->image) ? (string) $im->image->loc : '';
        if ($titulo === '' || !$ts || !preg_match('#^https?://#i', $link) || preg_match($RUIDO, $titulo)) continue;
        $todo[] = ['title' => $titulo, 'link' => $link, 'date' => date('c', $ts), 'image' => preg_match('#^https?://#i', $img) ? $img : '', 'summary' => '', 'ext' => ''];
    }
    usort($todo, fn($a, $b) => strcmp($b['date'], $a['date']));
    return array_slice($todo, 0, $max);
}
/** v125: foto de la nota (og:image) para medios cuyo feed no la trae. Reusa la que ya se tenía; descarga como mucho $tope páginas por vuelta. */
function conImagenes(array $items, array $viejas, $tope = 6) {
    $ya = []; foreach ($viejas as $v) if (!empty($v['image'])) $ya[$v['link']] = $v['image'];
    $falta = [];
    foreach ($items as $i => $x) {
        if (!empty($x['image'])) continue;
        if (isset($ya[$x['link']])) { $items[$i]['image'] = $ya[$x['link']]; continue; }
        if (count($falta) < $tope) $falta[$i] = $x['link'];
    }
    if (!$falta) return $items;
    $mh = curl_multi_init(); $hs = []; $bufs = [];
    foreach ($falta as $i => $url) {
        $bufs[$i] = ''; $ch = nuevoCurl($url);
        curl_setopt($ch, CURLOPT_TIMEOUT, 8);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, false);
        curl_setopt($ch, CURLOPT_WRITEFUNCTION, function ($c, $d) use (&$bufs, $i) { $bufs[$i] .= $d; return (strlen($bufs[$i]) > 400000 || stripos($bufs[$i], '</head>') !== false) ? 0 : strlen($d); });
        $hs[$i] = $ch; curl_multi_add_handle($mh, $ch);
    }
    $activo = null;
    do { $st = curl_multi_exec($mh, $activo); if ($activo) curl_multi_select($mh, 1.0); } while ($activo && $st == CURLM_OK);
    foreach ($hs as $i => $ch) {
        curl_multi_remove_handle($mh, $ch); curl_close($ch);
        $h = $bufs[$i];
        if (preg_match('/<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\'][^>]*content=["\']([^"\']+)/i', $h, $m)
            || preg_match('/<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\'](?:og:image|twitter:image)["\']/i', $h, $m)) {
            $img = html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
            if (preg_match('#^https?://#i', $img)) $items[$i]['image'] = $img;
        }
    }
    curl_multi_close($mh);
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
    // v124: fuera las notas con fecha en el futuro (p. ej. Radio Nacional programa notas para días después): se quedaban
    // de primeras en Destacadas y en la cinta, siempre las mismas. Entran solas cuando llega su hora, si siguen en el feed.
    $fut = date('c', time() + 1800);
    foreach (array_merge($nuevas, $viejas) as $x) { $l = $x['link'] ?? ''; if ($l === '' || isset($vistos[$l]) || ($x['date'] ?? '') > $fut) continue; $vistos[$l] = 1; $out[] = $x; }
    usort($out, fn($a, $b) => strcmp($b['date'] ?? '', $a['date'] ?? ''));
    $lim = date('c', time() - 3 * 86400);
    $rec = array_values(array_filter($out, fn($x) => ($x['date'] ?? '') >= $lim));
    // Si un medio publica poco, se completa con notas de hasta 14 días, nunca más viejas (antes salían notas de hace años).
    $lim2 = date('c', time() - 14 * 86400);
    $alt = array_values(array_filter($out, fn($x) => ($x['date'] ?? '') === '' || $x['date'] >= $lim2));
    return array_slice(count($rec) >= 4 ? $rec : $alt, 0, $cap);
}
/**
 * Devuelve [clave => items] usando caché; descarga en paralelo lo vencido.
 * v128: cola continua de 12 descargas a la vez (antes tandas de 12 que esperaban a la más lenta), el error real de cada
 * descarga (una respuesta cortada por tiempo ya no se toma como buena) y pausa para el medio que falla: con 429 (demasiadas
 * consultas, como Google Noticias) se espera 30 min, 1 h y luego 2 h antes de volver a pedirle; con otras fallas, 10 a 60 min.
 * Mientras tanto ese medio sigue mostrando sus últimas notas.
 */
function obtener(array $claves, array $FEEDS, $DIR, $TTL, $MAX) {
    global $GNEWS, $GUARDA, $OGIMG;
    $out = []; $pend = [];
    $fallas = leerFallas();
    foreach ($claves as $k) {
        $f = "$DIR/v3-$k.json";
        $enPausa = ($fallas[$k]['hasta'] ?? 0) > time();
        if (is_file($f) && (time() - filemtime($f) < $TTL || $enPausa)) { $out[$k] = json_decode(file_get_contents($f), true) ?: []; }
        else $pend[$k] = $f;
    }
    foreach ($pend as $f) if (is_file($f)) @touch($f);   // marca "en renovación" para que nadie más repita la descarga
    $tiempo = PHP_SAPI === 'cli' ? 20 : 10;   // la tarea programada puede esperar más a un medio lento; una visita no
    $cola = array_keys($pend); $mh = curl_multi_init(); $hs = []; $porCh = [];
    $agregar = function () use (&$cola, &$hs, &$porCh, $mh, $FEEDS, $tiempo) {
        while ($cola && count($hs) < 12) {
            $k = array_shift($cola); $ch = nuevoCurl($FEEDS[$k]); curl_setopt($ch, CURLOPT_TIMEOUT, $tiempo);
            curl_multi_add_handle($mh, $ch); $hs[$k] = $ch; $porCh[(int) $ch] = $k;
        }
    };
    $agregar();
    while ($hs) {
        $activo = null;
        do { $st = curl_multi_exec($mh, $activo); } while ($st == CURLM_CALL_MULTI_PERFORM);
        while ($info = curl_multi_info_read($mh)) {
            $ch = $info['handle']; $k = $porCh[(int) $ch] ?? null; if ($k === null) continue;
            $errno = (int) $info['result']; $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $xml = $errno === 0 ? curl_multi_getcontent($ch) : null;
            curl_multi_remove_handle($mh, $ch); curl_close($ch); unset($hs[$k], $porCh[(int) $ch]);
            $viejas = is_file($pend[$k]) ? (json_decode(file_get_contents($pend[$k]), true) ?: []) : [];
            // v125: un medio que ya no va por Google Noticias no conserva sus enlaces viejos de Google (saldrían repetidas)
            if (!in_array($k, $GNEWS)) $viejas = array_values(array_filter($viejas, fn($v) => stripos($v['link'] ?? '', '://news.google.com/') === false));
            try { $items = ($xml && $code < 400) ? parsear($xml, $MAX, in_array($k, $GNEWS)) : null; } catch (Throwable $e) { $items = null; }
            $xml = null;
            if ($items && in_array($k, $OGIMG)) { try { $items = conImagenes($items, $viejas); } catch (Throwable $e) {} }
            if ($items) { $items = unir($items, $viejas, $GUARDA); @file_put_contents($pend[$k], json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX); $out[$k] = $items; registrarOk($k); }
            else { $out[$k] = $viejas; if (!is_file($pend[$k])) @file_put_contents($pend[$k], '[]', LOCK_EX); registrarFalla($k, $code, $errno); }
            $agregar();
        }
        if ($hs && $activo) curl_multi_select($mh, 1.0);
    }
    curl_multi_close($mh);
    return $out;
}
function leerFallas() { global $DIR; $f = "$DIR/fallas.json"; return is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : []; }
function guardarFallas(callable $cambio) {
    global $DIR; $h = @fopen("$DIR/fallas.json", 'c+'); if (!$h) return;
    flock($h, LOCK_EX); $d = json_decode(stream_get_contents($h) ?: '{}', true) ?: []; $d = $cambio($d);
    ftruncate($h, 0); rewind($h); fwrite($h, json_encode($d)); fflush($h); flock($h, LOCK_UN); fclose($h);
}
/** v128: guarda el error real (código HTTP y de curl: 28 = se acabó el tiempo) y pone al medio en pausa, cada vez más larga. */
function registrarFalla($k, $code, $errno = 0) {
    guardarFallas(function ($d) use ($k, $code, $errno) {
        $racha = ($d[$k]['racha'] ?? 0) + 1;
        $min = $code == 429 ? min(120, 30 * 2 ** ($racha - 1)) : min(60, 10 * $racha);
        $d[$k] = ['n' => ($d[$k]['n'] ?? 0) + 1, 'racha' => $racha, 'code' => $code, 'curl' => $errno, 't' => date('c'),
                  'hasta' => time() + $min * 60, 'ok' => $d[$k]['ok'] ?? null];
        return $d;
    });
}
function registrarOk($k) {
    $d = leerFallas(); if (!isset($d[$k]) || empty($d[$k]['racha'])) return;   // solo escribe si venía fallando
    guardarFallas(function ($d) use ($k) { if (isset($d[$k])) { $d[$k]['racha'] = 0; $d[$k]['hasta'] = 0; $d[$k]['ok'] = date('c'); } return $d; });
}
/** Quita los extractos largos (van aparte, en ?ext=). */
function sinExt(array $feeds) { foreach ($feeds as $k => $l) foreach ($l as $i => $x) unset($feeds[$k][$i]['ext']); return $feeds; }
/** Renueva todo y deja una foto completa en cache/todo.json. Un solo proceso a la vez. */
function renovarTodo(array $FEEDS, $DIR, $TTL, $MAX, $forzar = false) {
    $lk = fopen("$DIR/renovar.lock", 'c'); if (!$lk || !flock($lk, LOCK_EX | LOCK_NB)) return null;
    @set_time_limit(120);
    $feeds = obtener(array_keys($FEEDS), $FEEDS, $DIR, $forzar ? 0 : $TTL, $MAX);
    $js = json_encode(['feeds' => sinExt($feeds), 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if (array_sum(array_map('count', $feeds)) > 50) {
        @file_put_contents("$DIR/todo.tmp", $js, LOCK_EX); @rename("$DIR/todo.tmp", "$DIR/todo.json");
        // v129: la misma foto como archivo público (datos/noticias.json). La app la pide directo: el servidor web y la CDN
        // la reparten sin pasar por PHP, así que miles de aperturas a la vez no gastan procesos PHP.
        $pub = __DIR__ . '/datos';
        if (is_dir($pub) || @mkdir($pub, 0755, true)) { @file_put_contents("$pub/noticias.tmp", $js, LOCK_EX); @rename("$pub/noticias.tmp", "$pub/noticias.json"); }
    }
    // Una vez al día: fuera las entradas de notas (cache/notas/) de más de 8 días.
    $mk = "$DIR/notas-limpieza.txt";
    if (!is_file($mk) || time() - filemtime($mk) > 86400) { @touch($mk); foreach (glob("$DIR/notas/*") ?: [] as $f) if (time() - filemtime($f) > 8 * 86400) @unlink($f); }
    flock($lk, LOCK_UN); fclose($lk);
    return $js;
}

/**
 * v110: medios cuyo feed trae solo dos líneas (El Tiempo, BBC, La República, Portafolio…). Al abrir una de sus notas,
 * el servidor lee una vez la página de esa nota y guarda la entrada: hasta ~1.500 caracteres del comienzo, con crédito y
 * enlace a la nota completa. Cada nota se descarga una sola vez para todos los usuarios (cache/notas/), solo enlaces que
 * ya están en los feeds del portal, y con un tope de descargas por minuto para no cargar a los medios.
 */
function textoPagina($html, $titulo) {
    $html = (string) $html; if ($html === '') return '';
    // 1) Datos estructurados (JSON-LD): muchos medios ponen ahí el cuerpo de la nota (articleBody).
    $cuerpo = ''; $desc = '';
    if (preg_match_all('/<script[^>]+application\/ld\+json[^>]*>(.*?)<\/script>/is', $html, $ms)) {
        $pila = [];
        foreach ($ms[1] as $j) { $d = json_decode(trim(html_entity_decode($j, ENT_QUOTES | ENT_HTML5, 'UTF-8')), true) ?? json_decode(trim($j), true); if (is_array($d)) $pila[] = $d; }
        while ($pila) {
            $d = array_pop($pila);
            if (isset($d['articleBody']) && is_string($d['articleBody']) && mb_strlen($d['articleBody'], 'UTF-8') > mb_strlen($cuerpo, 'UTF-8')) $cuerpo = $d['articleBody'];
            if (isset($d['description']) && is_string($d['description']) && isset($d['@type']) && preg_match('/Article/i', is_array($d['@type']) ? implode(' ', $d['@type']) : $d['@type'])) $desc = $d['description'];
            foreach ($d as $v) if (is_array($v)) $pila[] = $v;
        }
    }
    // 2) Los párrafos del cuerpo en la página (conservan el orden y los subtítulos).
    $bloques = [];
    $prev = libxml_use_internal_errors(true);
    $dom = new DOMDocument();
    if (@$dom->loadHTML('<?xml encoding="utf-8"?>' . $html, LIBXML_NONET | LIBXML_NOWARNING | LIBXML_NOERROR)) {
        $xp = new DOMXPath($dom);
        $fuera = 'ancestor::aside or ancestor::nav or ancestor::footer or ancestor::header or ancestor::figure or ancestor::form'
               . ' or ancestor::*[contains(@class,"relacionad") or contains(@class,"related") or contains(@class,"newsletter") or contains(@class,"share") or contains(@class,"comment") or contains(@class,"promo") or contains(@class,"recomend") or contains(@class,"tambien") or contains(@class,"widget") or contains(@class,"caption") or contains(@class,"author") or contains(@class,"autor")]';
        $mejor = null; $max = 0;
        foreach (['//*[@itemprop="articleBody"]', '//article', '//main', '//body'] as $q) {
            foreach ($xp->query($q) as $c) {
                $n = 0; foreach ($xp->query(".//p[not($fuera)]", $c) as $pn) { $l = mb_strlen(trim($pn->textContent), 'UTF-8'); if ($l >= 60) $n += $l; }
                if ($n > $max) { $max = $n; $mejor = $c; }
            }
            if ($max > 600) break;
        }
        if ($mejor) {
            $h = '';
            foreach ($xp->query(".//p[not($fuera)] | .//h2[not($fuera)] | .//h3[not($fuera)]", $mejor) as $nd) {
                $t = htmlspecialchars(trim($nd->textContent), ENT_QUOTES, 'UTF-8');
                $h .= $nd->nodeName === 'p' ? "<p>$t</p>" : "<h3>$t</h3>";
            }
            $bloques = parrafos($h, $titulo);
        }
    }
    libxml_clear_errors(); libxml_use_internal_errors($prev);
    $ld = $cuerpo !== '' ? parrafos('<p>' . htmlspecialchars(preg_replace('/\s+/u', ' ', strip_tags($cuerpo)), ENT_QUOTES, 'UTF-8') . '</p>', $titulo) : [];
    $lb = mb_strlen(implode(' ', $bloques), 'UTF-8'); $ll = mb_strlen(implode(' ', $ld), 'UTF-8');
    $ps = $ll > $lb + 300 ? $ld : $bloques;
    if (!$ps && $desc !== '') $ps = parrafos('<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>', $titulo);
    return escoger($ps, EXTRACTO_MAX, 6);
}
function descargarNota($url) {
    $ch = nuevoCurl($url); $buf = '';
    curl_setopt($ch, CURLOPT_TIMEOUT, 8);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, false);
    curl_setopt($ch, CURLOPT_WRITEFUNCTION, function ($c, $d) use (&$buf) { $buf .= $d; return strlen($buf) > 3000000 ? 0 : strlen($d); });
    curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    return $code >= 200 && $code < 400 ? $buf : '';
}
/** Cupo de descargas de páginas por minuto (para todos los usuarios juntos). */
function cupoNotas($DIR, $tope = 30) {
    $f = "$DIR/notas-ritmo.json"; $h = fopen($f, 'c+'); if (!$h) return false;
    flock($h, LOCK_EX); $d = json_decode(stream_get_contents($h), true) ?: []; $m = (int) floor(time() / 60);
    if (($d['m'] ?? 0) !== $m) $d = ['m' => $m, 'n' => 0];
    $ok = $d['n'] < $tope; if ($ok) $d['n']++;
    ftruncate($h, 0); rewind($h); fwrite($h, json_encode($d)); flock($h, LOCK_UN); fclose($h);
    return $ok;
}

if (PHP_SAPI === 'cli') {
    renovarTodo($FEEDS, $DIR, 540, $MAX);
    echo "ok\n"; exit;
}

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
    // v129: lo guardado antes con el tope viejo (3.500) también sale recortado
    foreach ((is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : []) as $it) if (!empty($it['ext'])) $x[$it['link']] = mb_strlen($it['ext'], 'UTF-8') > EXTRACTO_MAX + 100 ? escoger(explode("\n\n", $it['ext']), EXTRACTO_MAX, 6) : $it['ext'];
    echo json_encode(['x' => (object) $x], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit;
}
if (isset($_GET['nota'])) {
    // v110: entrada de la nota leída de su página, para medios cuyo feed trae solo dos líneas. Una descarga por nota para todos.
    $k = preg_replace('/[^a-z]/', '', strtolower((string) ($_GET['f'] ?? '')));
    $link = (string) $_GET['nota'];
    if (!isset($FEEDS[$k]) || in_array($k, $GNEWS) || !preg_match('#^https?://#i', $link)) salir(400, ['error' => 'nota desconocida']);
    $D = "$DIR/notas"; if (!is_dir($D)) @mkdir($D, 0755, true);
    $cf = "$D/" . md5('v3|' . $link) . '.json';
    $leer = function () use ($cf) { if (!is_file($cf)) return null; $d = json_decode(file_get_contents($cf), true); if (!is_array($d)) return null; $vida = ($d['t'] ?? '') !== '' ? 7 * 86400 : 6 * 3600; return time() - filemtime($cf) < $vida ? $d : null; };
    if ($d = $leer()) { header('Cache-Control: public, max-age=86400'); echo json_encode(['t' => $d['t']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
    // Solo enlaces que están en los feeds del portal: no es un proxy abierto.
    $item = null; $f = "$DIR/v3-$k.json";
    foreach ((is_file($f) ? (json_decode(file_get_contents($f), true) ?: []) : []) as $it) if (($it['link'] ?? '') === $link) { $item = $it; break; }
    if (!$item) salir(404, ['error' => 'nota desconocida']);
    if (!empty($item['ext'])) { echo json_encode(['t' => escoger(explode("\n\n", $item['ext']), EXTRACTO_MAX, 6)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
    $lk = fopen("$cf.lock", 'c'); if ($lk) flock($lk, LOCK_EX);   // si dos personas abren la misma nota, la segunda espera y lee la copia
    if ($d = $leer()) { echo json_encode(['t' => $d['t']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
    header('Cache-Control: no-store');
    if (!cupoNotas($DIR)) { echo json_encode(['t' => '', 'ocupado' => 1]); exit; }
    @set_time_limit(20);
    try { $t = textoPagina(descargarNota($link), $item['title'] ?? ''); } catch (Throwable $e) { $t = ''; }
    if (mb_strlen($t, 'UTF-8') <= mb_strlen($item['summary'] ?? '', 'UTF-8') + 80) $t = '';
    @file_put_contents($cf, json_encode(['t' => $t], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    if ($lk) { flock($lk, LOCK_UN); fclose($lk); }
    echo json_encode(['t' => $t], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit;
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
    $nf = glob("$DIR/notas/*.json") ?: []; $nc = 0; foreach ($nf as $f) if (strlen((string) @file_get_contents($f)) > 12) $nc++;
    $r['_notas'] = ['guardadas' => count($nf), 'con_texto' => $nc];
    $r['_estado'] = ['todo_hace_seg' => is_file($T) ? time() - filemtime($T) : null, 'memoria' => ini_get('memory_limit'), 'fallas' => is_file($fa) ? (json_decode(file_get_contents($fa), true) ?: []) : []];
    echo json_encode($r, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT); exit;
}
$f = isset($_GET['f']) ? preg_replace('/[^a-z]/', '', strtolower($_GET['f'])) : '';
if (!isset($FEEDS[$f])) salir(400, ['error' => 'feed desconocido']);
$r = obtener([$f], $FEEDS, $DIR, $TTL, $MAX);
echo json_encode(['items' => sinExt($r)[$f], 'updated' => date('c')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
