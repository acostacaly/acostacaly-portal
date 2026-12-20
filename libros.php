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
 * Se pide como mucho cada 12 horas para todos los usuarios (cache/libros-tend4.json); si falla, se usa la anterior.
 * v154: la sección se renueva cada día. Las listas por tema salen de Google Books (sin clave, solo libros en español con
 * portada y reseña de la editorial): novedades, novelas, suspenso, fantasía, negocios, crecimiento, historia y ciencia,
 * fe y autores colombianos (tres autores distintos cada día). Cada día se pide otra página de resultados, así que no se
 * repite lo de ayer. Se arma una vez al día para todos (cache/libros-dia.json). La lista curada (lib/libros.json) queda
 * solo de respaldo: llena un tema cuando Google Books trae menos de 6 libros o no responde.
 */
@set_time_limit(90);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
date_default_timezone_set('America/Bogota');
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$BASE = __DIR__ . '/lib/libros.json';
$CF = "$DIR/libros-v5.json"; $HOY = date('Y-m-d'); $EF = "$DIR/libros-ol2.json"; $LK = "$DIR/libros.lock";
$fresco = is_file($CF) && filemtime($CF) >= filemtime($BASE) && time() - filemtime($CF) < 21600 && date('Y-m-d', filemtime($CF)) === $HOY;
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
    global $lbCodigos;   // v155: código HTTP de cada pedido (para saber por qué falló una fuente)
    foreach ($hs as $k => $c) { $cod = curl_getinfo($c, CURLINFO_HTTP_CODE); $lbCodigos[$k] = $cod; $o[$k] = $cod === 200 ? (string) curl_multi_getcontent($c) : ''; curl_multi_remove_handle($mh, $c); curl_close($c); }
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
$TF = "$DIR/libros-tend4.json";
$tend = is_file($TF) ? (json_decode((string) @file_get_contents($TF), true) ?: []) : [];
if (!$tend || $ahora - ($tend['t'] ?? 0) > 43200 && $ahora - ($tend['f'] ?? 0) > 3600) {
    $campos = 'key,title,author_name,cover_i,first_publish_year,number_of_pages_median,readinglog_count,editions,editions.title,editions.language,editions.cover_i';
    $q = fn($qq, $sort) => 'https://openlibrary.org/search.json?' . http_build_query(['q' => $qq, 'sort' => $sort, 'lang' => 'es', 'limit' => 60, 'fields' => $campos]);
    $r = traerLb(['mundo' => $q('trending_score_hourly_sum:[1 TO *]', 'trending'), 'esp' => $q('language:spa', 'trending')]);
    $ya = []; foreach ($base['libros'] as $b) $ya[mb_strtolower($b['t'])] = 1;
    $nuevos = []; $vistos = [];
    foreach (['mundo', 'esp'] as $k) {
        foreach ((json_decode($r[$k] ?? '', true)['docs'] ?? []) as $d) {
            $ed = $d['editions']['docs'][0] ?? null;
            if (!$ed || (array) ($ed['language'] ?? []) !== ['spa']) continue;   // solo con edición en español (y solo en español)
            $t = trim(preg_replace('/\s+/u', ' ', (string) ($ed['title'] ?? '')));
            $a = trim((string) (($d['author_name'] ?? [])[0] ?? ''));
            $cv = (int) ($ed['cover_i'] ?? 0) ?: (int) ($d['cover_i'] ?? 0);
            $w = (string) ($d['key'] ?? '');
            if (!$t || !$a || !$cv || !preg_match('#^/works/(OL\w+)$#', $w, $m)) continue;
            // v154: fuera títulos raros de catálogo (bilingües, en mayúsculas, con letras sueltas por un error de la base)
            if ((int) ($d['readinglog_count'] ?? 0) < 10 || !preg_match('/^[\p{Latin}\p{N}\p{P}\s]+$/u', $a)) continue;
            if (mb_strlen($t) > 70 || preg_match('#[/()\[\];]|\b(sex|sexo|er[oó]tic\w*|porn\w*|xxx|kama\w*|desnud\w*|hentai|thesaurus|edition|the|of|and|les|historia de o|avgvstin)\b#iu', $t)
                || preg_match('/\s\p{L}{1,2}\s(as|es|os)\b/u', $t) || $t === mb_strtoupper($t) || preg_match('/^\p{Lu}{2,}\s/u', $t) || preg_match('/^(Mujeres arriba)$/iu', $t)) continue;
            $t = mb_strtoupper(mb_substr($t, 0, 1)) . mb_substr($t, 1);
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

// v154: listas del día (Google Books, sin clave)
$DF = "$DIR/libros-dia4.json"; $lbCodigos = [];
$dia = is_file($DF) ? (json_decode((string) @file_get_contents($DF), true) ?: []) : [];
if (($dia['d'] ?? '') !== $HOY && $ahora - ($dia['f'] ?? 0) > 3600) {
    $n = (int) date('z');   // día del año: cambia la página de resultados y los autores colombianos de cada día
    $COL = ['Gabriel García Márquez', 'Laura Restrepo', 'Juan Gabriel Vásquez', 'Piedad Bonnett', 'Héctor Abad Faciolince', 'Mario Mendoza',
        'Pilar Quintana', 'Santiago Gamboa', 'Jorge Franco', 'Evelio Rosero', 'Tomás González', 'Margarita García Robayo', 'Melba Escobar',
        'Fernando Vallejo', 'Juan Cárdenas', 'Andrés Caicedo', 'Álvaro Mutis', 'Antonio Caballero', 'Ricardo Silva Romero', 'Alberto Salcedo Ramos',
        'Juan Esteban Constaín', 'Carolina Sanín', 'Efraim Medina Reyes', 'William Ospina', 'Daniel Samper Pizano', 'Germán Castro Caycedo', 'Sara Jaramillo Klinkert'];
    $TEMAS = [   // id => [nombre, consulta, orden]
        'nuevos'   => ['Novedades', 'subject:fiction', 'newest'],
        'novela'   => ['Novelas', 'subject:fiction', 'relevance'],
        'suspenso' => ['Suspenso y crimen', 'subject:thriller', 'relevance'],
        'fantasia' => ['Ciencia ficción y fantasía', 'subject:"science fiction"', 'relevance'],
        'negocios' => ['Negocios y dinero', 'subject:business', 'relevance'],
        'crecer'   => ['Crecimiento personal', 'subject:"self-help"', 'relevance'],
        'saber'    => ['Historia y ciencia', 'subject:history', 'relevance'],
        'fe'       => ['Fe y espiritualidad', 'subject:religion', 'relevance'],
    ];
    $gbUrl = fn($q, $orden, $desde) => 'https://www.googleapis.com/books/v1/volumes?' . http_build_query(['q' => $q, 'langRestrict' => 'es', 'printType' => 'books',
        'orderBy' => $orden, 'maxResults' => 40, 'startIndex' => $desde,
        'fields' => 'items(id,volumeInfo(title,authors,publishedDate,description,pageCount,imageLinks/thumbnail,language,maturityRating))']);
    $urls = [];
    foreach ($TEMAS as $id => [$nom, $q, $orden]) $urls[$id] = $gbUrl($q, $orden, $orden === 'newest' ? 0 : ($n * 13) % 120);
    for ($i = 0; $i < 3; $i++) $urls["col$i"] = $gbUrl('inauthor:"' . $COL[($n * 3 + $i) % count($COL)] . '"', 'relevance', 0);
    $r = traerLb($urls);
    $vistoT = []; $libDia = []; $listDia = []; $bien = 0;
    foreach ($r as $k => $j) if (isset($lbCodigos[$k])) $lbCodigos[$k] .= ':' . count(json_decode((string) $j, true)['items'] ?? []);
    $limpia = fn($x) => trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags((string) $x), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
    $corta = function ($x, $max) {
        if (mb_strlen($x) <= $max) return $x;
        $x = mb_substr($x, 0, $max); $p = (int) mb_strrpos($x, '. ');
        return $p > $max * 0.5 ? mb_substr($x, 0, $p + 1) : preg_replace('/\s+\S*$/u', '', $x) . '…';
    };
    $anio = (int) substr($HOY, 0, 4);
    $tomar = function ($json, $lista, $soloNuevos, $tope) use (&$vistoT, &$libDia, $limpia, $corta, $anio) {
        $ks = [];
        foreach ((json_decode((string) $json, true)['items'] ?? []) as $it) {
            $v = $it['volumeInfo'] ?? []; $id = (string) ($it['id'] ?? '');
            $t = $limpia($v['title'] ?? ''); $a = $limpia(implode(' y ', array_slice((array) ($v['authors'] ?? []), 0, 2)));
            $img = (string) ($v['imageLinks']['thumbnail'] ?? ''); $des = $limpia($v['description'] ?? '');
            $y = (int) substr((string) ($v['publishedDate'] ?? ''), 0, 4);
            if (!$id || !preg_match('/^[\w-]+$/', $id) || !$t || !$a || !$img || mb_strlen($des) < 90 || ($v['language'] ?? '') !== 'es') continue;
            if (($v['maturityRating'] ?? '') === 'MATURE' || mb_strlen($t) > 80
                || preg_match('/\b(sex|sexo|er[oó]tic\w*|porn\w*|xxx|hentai|kamasutra|test|examen|oposiciones|manual|cuaderno|ejercicios|tomo|vol\.?|volumen)\b/iu', $t)) continue;
            if ($soloNuevos && $y < $anio - 1) continue;
            if (!preg_match('#^https?://books\.google(usercontent)?\.com/#', $img)) continue;
            $k = mb_strtolower(preg_replace('/[^\p{L}\p{N}]+/u', '', $t . $a));
            if (isset($vistoT[$k])) continue;
            $vistoT[$k] = 1;
            $b = ['id' => 'g' . $id, 't' => $t, 'a' => $a, 'y' => $y, 'c' => [$lista], 's' => $corta($des, 300),
                'img' => preg_replace('#^http://#', 'https://', str_replace('&edge=curl', '', $img))];
            $p = (int) ($v['pageCount'] ?? 0); if ($p > 40 && $p < 3000) $b['p'] = $p;
            $libDia[] = $b; $ks[] = $b['id'];
            if (count($ks) >= $tope) break;
        }
        return $ks;
    };
    // v155: si Google Books no responde un tema, ese tema sale de Open Library (libros con edición en español, por
    // movimiento de los últimos días, otra página cada día). Sin reseña de editorial, pero con portada y autor.
    $OLT = ['nuevos' => 'subject:fiction', 'novela' => 'subject:fiction', 'suspenso' => 'subject:(thriller OR mystery)', 'fantasia' => 'subject:("science fiction" OR fantasy)',
        'negocios' => 'subject:(business OR economics)', 'crecer' => 'subject:"self-help"', 'saber' => 'subject:(history OR biography OR "popular science") -subject:fiction', 'fe' => 'subject:(religion OR christianity)'];
    $falta = array_filter(array_keys($TEMAS), fn($id) => ($r[$id] ?? '') === '');
    $rol = [];
    if ($falta) {
        $ou = []; foreach ($falta as $id) $ou[$id] = 'https://openlibrary.org/search.json?' . http_build_query(['q' => $OLT[$id] . ' language:spa', 'sort' => $id === 'nuevos' ? 'new' : 'trending',
            'lang' => 'es', 'limit' => 60, 'page' => $id === 'nuevos' ? 1 : 1 + $n % 3, 'fields' => 'key,title,author_name,cover_i,first_publish_year,number_of_pages_median,readinglog_count,editions,editions.title,editions.language,editions.cover_i']);
        $rol = traerLb($ou);
    }
    $tomarOL = function ($json, $lista, $tope, $nom) use (&$vistoT, &$libDia) {
        $ks = [];
        foreach ((json_decode((string) $json, true)['docs'] ?? []) as $d) {
            $ed = $d['editions']['docs'][0] ?? null;
            if (!$ed || (array) ($ed['language'] ?? []) !== ['spa']) continue;
            $t = trim(preg_replace('/\s+/u', ' ', (string) ($ed['title'] ?? ''))); $a = trim((string) (($d['author_name'] ?? [])[0] ?? ''));
            $cv = (int) ($ed['cover_i'] ?? 0) ?: (int) ($d['cover_i'] ?? 0); $w = (string) ($d['key'] ?? '');
            if (!$t || !$a || !$cv || !preg_match('#^/works/(OL\d+W)$#', $w, $m)) continue;
            if ((int) ($d['readinglog_count'] ?? 0) < 10) continue;   // solo libros que la gente de verdad está leyendo (fuera fichas de catálogo olvidadas)
            if (mb_strlen($t) > 70 || preg_match('#[/()\[\];]|\b(sex|sexo|er[oó]tic\w*|porn\w*|xxx|hentai|kama\w*|desnud\w*|thesaurus|edition|the|of|and|with|lies|i el|historia de o)\b|\bd\'#iu', $t) || $t === mb_strtoupper($t) || preg_match('/^\p{Lu}{2,}\s/u', $t) || !preg_match('/^[\p{Latin}\p{N}\p{P}\s]+$/u', $a) || preg_match('/^(bible|biblia|anonymous|an[oó]nimo)$/iu', $a)) continue;
            $t = mb_strtoupper(mb_substr($t, 0, 1)) . mb_substr($t, 1);
            $k = mb_strtolower(preg_replace('/[^\p{L}\p{N}]+/u', '', $t . $a));
            if (isset($vistoT[$k])) continue;
            $vistoT[$k] = 1;
            $b = ['id' => 'ot' . $m[1], 't' => $t, 'a' => $a, 'y' => (int) ($d['first_publish_year'] ?? 0), 'c' => [$lista], 's' => 'Entre los más leídos de ' . mb_strtolower($nom) . ' estos días en Open Library.', 'img' => '/portada.php?id=' . $cv, 'ol' => $w];
            $libDia[] = $b; $ks[] = $b['id'];
            if (count($ks) >= $tope) break;
        }
        return $ks;
    };
    $kc = [];
    for ($i = 0; $i < 3; $i++) { $x = $tomar($r["col$i"] ?? '', 'col', false, 7); if ($x) $bien++; $kc = array_merge($kc, $x); }
    $listDia['col'] = ['n' => 'Colombianos', 'k' => $kc];
    foreach ($TEMAS as $id => [$nom]) {
        $x = $tomar($r[$id] ?? '', $id, $id === 'nuevos', 20);
        if (count($x) < 6 && isset($rol[$id])) $x = array_merge($x, $tomarOL($rol[$id], $id, 20 - count($x), $nom));
        if ($x) $bien++; $listDia[$id] = ['n' => $nom, 'k' => $x];
    }
    // orden de los temas: novedades primero, luego colombianos y el resto
    $listDia = ['nuevos' => $listDia['nuevos'], 'col' => $listDia['col']] + $listDia;
    if ($bien >= 4 && count($libDia) >= 40) $dia = ['d' => $HOY, 'listas' => $listDia, 'libros' => $libDia, 'e' => $lbCodigos];
    else $dia = ['f' => $ahora, 'e' => $lbCodigos] + $dia;   // Google Books no respondió bien: se reintenta en una hora (mientras, lo de ayer o la lista curada)
    @file_put_contents($DF, json_encode($dia, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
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
// v154: armado final. Con las listas del día, la curada solo rellena los temas que quedaron con menos de 6 libros.
$curada = []; foreach ($out as $b) $curada[$b['id']] = $b;
$porId = []; $listas = [];
$agrega = function ($b) use (&$porId) { if (!isset($porId[$b['id']])) $porId[$b['id']] = $b; };
if (!empty($dia['listas'])) {
    foreach ($dia['libros'] as $b) $agrega($b);
    foreach ($dia['listas'] as $id => $l) {
        $k = $l['k'];
        if (count($k) < 6) foreach ($base['listas'] as $bl) if ($bl['id'] === $id) foreach ($bl['k'] as $ck) if (isset($curada[$ck])) { $agrega($curada[$ck]); $k[] = $ck; }
        if (count($k) >= 4) $listas[] = ['id' => $id, 'n' => $l['n'], 'k' => array_values(array_unique($k))];
    }
} else {
    foreach ($out as $b) $agrega($b);
    $listas = $base['listas'];
}
if (!empty($tend['l'])) { foreach ($tend['l'] as $b) $agrega($b); array_splice($listas, empty($dia['listas']) ? 0 : 1, 0, [['id' => 'tend', 'n' => 'En tendencia', 'k' => array_column($tend['l'], 'id')]]); }
$out = array_values($porId);
$js = json_encode(['v' => 1, 'act' => date('c'), 'dia' => $HOY, 'diario' => !empty($dia['listas']), 'fuentes' => $dia['e'] ?? null, 'pend' => count($pend), 'listas' => $listas, 'libros' => $out], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
@file_put_contents($CF, $js, LOCK_EX);
// Mientras falten portadas por buscar, el caché vence en un minuto para que la siguiente visita siga completando.
if ($pend) @touch($CF, time() - 21600 + 60);
header('Cache-Control: public, max-age=' . ($pend ? 60 : 1800));
echo $js;
