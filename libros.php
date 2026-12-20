<?php
/**
 * Libros sugeridos (v133).
 * La lista es curada y vive en lib/libros.json (título, autor, año, temas y una reseña corta escrita para el portal).
 * Este archivo le suma la portada, las páginas y el enlace de Open Library (gratis y sin clave). Si Open Library no
 * tiene portada, prueba Google Books sin clave. Lo encontrado queda en cache/libros-ol.json y no se vuelve a buscar
 * (lo que no aparece se reintenta a las dos semanas).
 * El resultado completo queda en cache/libros-v1.json por 6 horas, así que casi todas las visitas solo leen ese archivo.
 * v134: la primera visita sin caché busca todos los que falten de una vez (en tandas de 12, hasta ~25 s), con un
 * tercer respaldo: la foto de la portada en Wikipedia (español y luego inglés), solo si la página es de un libro.
 * v153: lista "En tendencia" que se renueva sola: los libros con más movimiento en Open Library en las últimas horas
 * (búsqueda con sort=trending, gratis y sin clave), solo los que tienen edición en español y con su título en español.
 * Se pide como mucho cada 12 horas para todos los usuarios (cache/libros-tend.json); si falla, se usa la anterior.
 */
@set_time_limit(90);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
date_default_timezone_set('America/Bogota');
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$BASE = __DIR__ . '/lib/libros.json';
$CF = "$DIR/libros-v4.json"; $EF = "$DIR/libros-ol2.json"; $LK = "$DIR/libros.lock";
$fresco = is_file($CF) && filemtime($CF) >= filemtime($BASE) && time() - filemtime($CF) < 21600;
if ($fresco) { header('Cache-Control: public, max-age=1800'); readfile($CF); exit; }

$base = json_decode((string) @file_get_contents($BASE), true);
if (!$base || empty($base['libros'])) { http_response_code(503); echo '{"error":"sin lista"}'; exit; }
$enr = is_file($EF) ? (json_decode((string) @file_get_contents($EF), true) ?: []) : [];
// v134: de la versión anterior se conservan solo las portadas ya encontradas (lo demás se vuelve a buscar con Wikipedia)
if (!$enr && is_file("$DIR/libros-ol.json")) foreach ((json_decode((string) @file_get_contents("$DIR/libros-ol.json"), true) ?: []) as $k => $e) if (!empty($e['cv']) || !empty($e['gb'])) $enr[$k] = $e;
$ahora = time();
$pend = [];
foreach ($base['libros'] as $b) {
    $e = $enr[$b['id']] ?? null;
    // sin buscar, no encontrado hace más de dos semanas, o la búsqueda falló (Open Library caído) hace más de una hora
    if (!$e || (!empty($e['x']) && $ahora - $e['x'] > 14 * 86400) || (!empty($e['f']) && $ahora - $e['f'] > 3600)) $pend[] = $b;
}

function traerLb(array $urls) {
    $mh = curl_multi_init(); $hs = [];
    foreach ($urls as $k => $u) {
        $c = curl_init($u);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_FOLLOWLOCATION => 1, CURLOPT_TIMEOUT => 10, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => 'PortalHoy/1 (acostacaly.com; libros sugeridos)']);
        curl_multi_add_handle($mh, $c); $hs[$k] = $c;
    }
    do { curl_multi_exec($mh, $run); if ($run) curl_multi_select($mh, 1); } while ($run);
    $o = [];
    foreach ($hs as $k => $c) { $o[$k] = curl_getinfo($c, CURLINFO_HTTP_CODE) === 200 ? (string) curl_multi_getcontent($c) : ''; curl_multi_remove_handle($mh, $c); curl_close($c); }
    curl_multi_close($mh);
    return $o;
}
// Primer autor, sin iniciales sueltas (Open Library busca mejor así).
function autorLb($a) { $a = preg_split('/\s+y\s+|,/u', $a)[0]; return trim($a); }
function olUrl($t, $a) {
    return 'https://openlibrary.org/search.json?' . http_build_query(['title' => $t, 'author' => autorLb($a), 'limit' => 5,
        'fields' => 'key,title,cover_i,first_publish_year,number_of_pages_median,edition_count']);
}
// De los resultados, el que tenga portada y más ediciones (suele ser la obra, no una edición rara).
function olMejor($json) {
    $j = json_decode($json, true); if (!$j || empty($j['docs'])) return null;
    $docs = array_values(array_filter($j['docs'], fn($d) => !empty($d['cover_i'])));
    if (!$docs) return ['ol' => $j['docs'][0]['key'] ?? '', 'p' => (int) ($j['docs'][0]['number_of_pages_median'] ?? 0)];
    usort($docs, fn($a, $b) => ($b['edition_count'] ?? 0) <=> ($a['edition_count'] ?? 0));
    $d = $docs[0];
    return ['cv' => (int) $d['cover_i'], 'ol' => (string) ($d['key'] ?? ''), 'p' => (int) ($d['number_of_pages_median'] ?? 0)];
}

$hizo = false;
// Portada en Wikipedia: solo si el resumen dice que es un libro, novela, ensayo… (evita fotos de otra cosa con el mismo nombre)
function wikiUrl($lang, $t) { return "https://$lang.wikipedia.org/api/rest_v1/page/summary/" . rawurlencode(str_replace(' ', '_', $t)) . '?redirect=true'; }
function wikiFoto($json) {
    $j = json_decode($json, true); if (!$j || ($j['type'] ?? '') !== 'standard') return '';
    $txt = mb_strtolower(($j['description'] ?? '') . ' ' . mb_substr($j['extract'] ?? '', 0, 260));
    if (!preg_match('/\b(libro|novela|ensayo|memorias|cuentos|relatos|obra|autobiograf|book|novel|novella|memoir|essay|short stor|nonfiction|non-fiction|diario|diary|saga)/u', $txt)) return '';
    $u = $j['thumbnail']['source'] ?? ($j['originalimage']['source'] ?? '');
    return preg_match('#^https://upload\.wikimedia\.org/#', $u) ? $u : '';
}
$t0 = microtime(true);
if ($pend && !(is_file($LK) && $ahora - filemtime($LK) < 60)) {
  @touch($LK); $hizo = true;
  while ($pend && microtime(true) - $t0 < 25) {
    $lote = array_slice($pend, 0, 12);
    $r1 = traerLb(array_combine(array_column($lote, 'id'), array_map(fn($b) => olUrl($b['t'], $b['a']), $lote)));
    $res = []; $faltan = []; $cayo = [];
    foreach ($lote as $b) { if (($r1[$b['id']] ?? '') === '') $cayo[$b['id']] = 1; $m = olMejor($r1[$b['id']] ?? ''); $res[$b['id']] = $m; if (empty($m['cv'])) $faltan[] = $b; }
    // Segunda vuelta: con el título original (libros traducidos)
    $con = array_values(array_filter($faltan, fn($b) => !empty($b['en'])));
    if ($con) {
        $r2 = traerLb(array_combine(array_column($con, 'id'), array_map(fn($b) => olUrl($b['en'], $b['a']), $con)));
        foreach ($con as $b) { $m = olMejor($r2[$b['id']] ?? ''); if (!empty($m['cv'])) $res[$b['id']] = $m + ($res[$b['id']] ?? []); }
    }
    // Tercera vuelta: Google Books sin clave, solo para la portada
    $sin = array_values(array_filter($lote, fn($b) => empty($res[$b['id']]['cv'])));
    if ($sin) {
        $r3 = traerLb(array_combine(array_column($sin, 'id'), array_map(fn($b) => 'https://www.googleapis.com/books/v1/volumes?' . http_build_query(['q' => 'intitle:' . $b['t'] . ' inauthor:' . autorLb($b['a']), 'maxResults' => 3, 'printType' => 'books', 'fields' => 'items(volumeInfo(imageLinks/thumbnail,pageCount))']), $sin)));
        foreach ($sin as $b) {
            $j = json_decode($r3[$b['id']] ?? '', true);
            foreach (($j['items'] ?? []) as $it) {
                $th = $it['volumeInfo']['imageLinks']['thumbnail'] ?? '';
                if ($th && preg_match('#^https?://books\.google(usercontent)?\.com/#', $th)) {
                    $res[$b['id']] = ['gb' => preg_replace('#^http://#', 'https://', str_replace('&edge=curl', '', $th)), 'p' => (int) ($it['volumeInfo']['pageCount'] ?? 0)] + ($res[$b['id']] ?? []);
                    break;
                }
            }
        }
    }
    // Cuarta vuelta: Wikipedia (título en español en es.wikipedia y título original en en.wikipedia)
    $sin = array_values(array_filter($lote, fn($b) => empty($res[$b['id']]['cv']) && empty($res[$b['id']]['gb'])));
    if ($sin) {
        $urls = [];
        foreach ($sin as $b) { $urls[$b['id'] . '|es'] = wikiUrl('es', $b['t']); $urls[$b['id'] . '|en'] = wikiUrl('en', $b['en'] ?? $b['t']); }
        $r4 = traerLb($urls);
        foreach ($sin as $b) {
            $f = wikiFoto($r4[$b['id'] . '|es'] ?? '') ?: wikiFoto($r4[$b['id'] . '|en'] ?? '');
            if ($f) { $res[$b['id']] = ['gb' => $f] + ($res[$b['id']] ?? []); unset($cayo[$b['id']]); }
        }
    }
    foreach ($lote as $b) {
        $m = $res[$b['id']] ?? null;
        $enr[$b['id']] = (!empty($m['cv']) || !empty($m['gb'])) ? $m + ['t' => $ahora] : (isset($cayo[$b['id']]) ? ['f' => $ahora] : ['x' => $ahora] + (array) $m);
    }
    @file_put_contents($EF, json_encode($enr, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
    $pend = array_slice($pend, count($lote));
    @touch($LK);
  }
  @unlink($LK);
}

// v153: libros en tendencia (Open Library), renovados cada 12 horas
$TF = "$DIR/libros-tend.json";
$tend = is_file($TF) ? (json_decode((string) @file_get_contents($TF), true) ?: []) : [];
if (!$tend || $ahora - ($tend['t'] ?? 0) > 43200 && $ahora - ($tend['f'] ?? 0) > 3600) {
    $campos = 'key,title,author_name,cover_i,first_publish_year,number_of_pages_median,editions,editions.title,editions.language,editions.cover_i';
    $q = fn($qq, $sort) => 'https://openlibrary.org/search.json?' . http_build_query(['q' => $qq, 'sort' => $sort, 'lang' => 'es', 'limit' => 60, 'fields' => $campos]);
    $r = traerLb(['mundo' => $q('trending_score_hourly_sum:[1 TO *]', 'trending'), 'esp' => $q('language:spa', 'trending')]);
    $ya = []; foreach ($base['libros'] as $b) $ya[mb_strtolower($b['t'])] = 1;
    $nuevos = []; $vistos = [];
    foreach (['mundo', 'esp'] as $k) {
        foreach ((json_decode($r[$k] ?? '', true)['docs'] ?? []) as $d) {
            $ed = $d['editions']['docs'][0] ?? null;
            if (!$ed || !in_array('spa', (array) ($ed['language'] ?? []), true)) continue;   // solo con edición en español
            $t = trim(preg_replace('/\s+/u', ' ', (string) ($ed['title'] ?? '')));
            $a = trim((string) (($d['author_name'] ?? [])[0] ?? ''));
            $cv = (int) ($ed['cover_i'] ?? 0) ?: (int) ($d['cover_i'] ?? 0);
            $w = (string) ($d['key'] ?? '');
            if (!$t || !$a || !$cv || !preg_match('#^/works/(OL\w+)$#', $w, $m)) continue;
            if (mb_strlen($t) > 90 || preg_match('/\b(sex|sexo|er[oó]tic|porn|xxx|kama|desnud|hentai)/iu', $t)) continue;
            $nt = mb_strtolower($t);
            if (isset($vistos[$m[1]]) || isset($vistos[$nt]) || isset($ya[$nt])) continue;
            $vistos[$m[1]] = $vistos[$nt] = 1;
            $nuevos[] = ['id' => 'ot' . $m[1], 't' => $t, 'a' => $a, 'y' => (int) ($d['first_publish_year'] ?? 0), 'c' => ['tend'],
                's' => 'Está entre los libros con más movimiento en Open Library en estos días.', 'img' => '/portada.php?id=' . $cv,
                'ol' => $w] + (!empty($d['number_of_pages_median']) && $d['number_of_pages_median'] > 40 && $d['number_of_pages_median'] < 3000 ? ['p' => (int) $d['number_of_pages_median']] : []);
            if (count($nuevos) >= 30) break 2;
        }
    }
    if (count($nuevos) >= 6) $tend = ['t' => $ahora, 'l' => $nuevos];
    else $tend = ['f' => $ahora] + $tend;   // falló o trajo muy poco: se reintenta en una hora y se sigue usando la anterior
    @file_put_contents($TF, json_encode($tend, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
}

$out = [];
foreach ($base['libros'] as $b) {
    $e = $enr[$b['id']] ?? [];
    unset($b['en']);
    if (!empty($e['cv'])) $b['img'] = '/portada.php?id=' . (int) $e['cv'];   // v135: copia local (portada.php)
    elseif (!empty($e['gb'])) $b['img'] = $e['gb'];
    if (!empty($e['p']) && $e['p'] > 40 && $e['p'] < 3000) $b['p'] = (int) $e['p'];
    if (!empty($e['ol']) && preg_match('#^/works/OL\w+$#', $e['ol'])) $b['ol'] = $e['ol'];
    $out[] = $b;
}
$listas = $base['listas'];
if (!empty($tend['l'])) { $out = array_merge($tend['l'], $out); array_unshift($listas, ['id' => 'tend', 'n' => 'En tendencia', 'k' => array_column($tend['l'], 'id')]); }
$js = json_encode(['v' => 1, 'act' => date('c'), 'pend' => count($pend), 'listas' => $listas, 'libros' => $out], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
@file_put_contents($CF, $js, LOCK_EX);
// Mientras falten portadas por buscar, el caché vence en un minuto para que la siguiente visita siga completando.
if ($pend) @touch($CF, time() - 21600 + 60);
header('Cache-Control: public, max-age=' . ($pend ? 60 : 1800));
echo $js;
