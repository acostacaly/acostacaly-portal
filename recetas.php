<?php
/**
 * Recetas (v137; v162 suma recetas nuevas cada día, ver abajo).
 * La lista es propia y vive en lib/recetas.json (ingredientes, pasos y un consejo escritos para el portal).
 * Este archivo le suma a cada receta una foto del plato tomada del resumen de su artículo en Wikipedia en español
 * (campo "w": uno o varios títulos, se prueba en orden; "en:" delante = Wikipedia en inglés). Lo encontrado queda en cache/recetas-fotos.json y no se
 * vuelve a buscar (lo que no aparece se reintenta a las dos semanas).
 * El resultado completo queda en cache/recetas-v1.json por 24 horas, así que casi todas las visitas solo leen ese archivo.
 */
@set_time_limit(60);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
date_default_timezone_set('America/Bogota');
$DIR = __DIR__ . '/cache';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$BASE = __DIR__ . '/lib/recetas.json';
$CF = "$DIR/recetas-v5.json"; $FF = "$DIR/recetas-fotos4.json"; $LK = "$DIR/recetas.lock"; $NF = "$DIR/recetas-nuevas.json";
// v162: la copia armada dura 3 horas; las recetas nuevas se buscan cada 6 horas (abajo).
$fresco = is_file($CF) && filemtime($CF) >= filemtime($BASE) && time() - filemtime($CF) < 3 * 3600 && date('Y-m-d', filemtime($CF)) === date('Y-m-d');
if ($fresco) { header('Cache-Control: public, max-age=1800'); readfile($CF); exit; }

$base = json_decode((string) @file_get_contents($BASE), true);
if (!$base || empty($base['recetas'])) { http_response_code(503); echo '{"error":"sin lista"}'; exit; }
$fotos = is_file($FF) ? (json_decode((string) @file_get_contents($FF), true) ?: []) : [];
$ahora = time();

function traerRc(array $urls) {
    $mh = curl_multi_init(); $hs = [];
    foreach ($urls as $k => $u) {
        $c = curl_init($u);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_FOLLOWLOCATION => 1, CURLOPT_TIMEOUT => 10, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => 'PortalHoy/1 (acostacaly.com; recetas)']);
        curl_multi_add_handle($mh, $c); $hs[$k] = $c;
    }
    do { curl_multi_exec($mh, $run); if ($run) curl_multi_select($mh, 1); } while ($run);
    $o = [];
    // [código HTTP, cuerpo]: 404 = no existe ese artículo; 0, 429 o 5xx = falló la consulta (se reintenta pronto)
    foreach ($hs as $k => $c) { $co = (int) curl_getinfo($c, CURLINFO_HTTP_CODE); $o[$k] = [$co, $co === 200 ? (string) curl_multi_getcontent($c) : '']; curl_multi_remove_handle($mh, $c); curl_close($c); }
    curl_multi_close($mh);
    return $o;
}
function wikiRc($lang, $t) { return "https://$lang.wikipedia.org/api/rest_v1/page/summary/" . rawurlencode(str_replace(' ', '_', $t)) . '?redirect=true'; }
// Foto del resumen: miniatura de Wikimedia (upload. o thumb.wikimedia.org), sin la parte de seguimiento de la dirección.
// Si la foto original es grande se pide la miniatura de 500 px (uno de los tamaños estándar de Wikimedia).
function fotoRc($json) {
    $j = json_decode($json, true); if (!$j || ($j['type'] ?? '') !== 'standard') return null;
    $u = (string) ($j['thumbnail']['source'] ?? '');
    if (!preg_match('#^https://(upload|thumb)\.wikimedia\.org/#', $u)) return null;
    $u = preg_replace('#\?.*$#', '', $u);
    if ((int) ($j['originalimage']['width'] ?? 0) > 500) $u = preg_replace('#/\d+px-([^/]+)$#', '/500px-$1', $u);
    return ['img' => $u, 'u' => (string) ($j['content_urls']['mobile']['page'] ?? ($j['content_urls']['desktop']['page'] ?? ''))];
}
// Títulos a probar, en orden: en Wikipedia en español, o en inglés si el título empieza por "en:".
function titulosRc($r) { $o = []; foreach ((array) ($r['w'] ?? []) as $t) $o[] = strncmp($t, 'en:', 3) === 0 ? ['en', substr($t, 3)] : ['es', $t]; return $o; }

// Recetas sin foto buscada, no encontrada hace más de dos semanas o con la consulta fallida hace más de 20 minutos.
$pend = [];
foreach ($base['recetas'] as $r) {
    $f = $fotos[$r['id']] ?? null;
    if (!$f || (empty($f['img']) && (!empty($f['f']) ? $ahora - $f['f'] > 1200 : $ahora - ($f['x'] ?? 0) > 14 * 86400))) $pend[] = $r;
}
$t0 = microtime(true);
$sinMirar = $pend ? count($pend) : 0;
if ($pend && !(is_file($LK) && $ahora - filemtime($LK) < 60)) {
    @touch($LK);
    // En tandas de 8 (Wikipedia responde 429 si llegan demasiadas a la vez desde la misma IP); cada receta prueba
    // sus títulos en orden hasta encontrar foto.
    $cola = []; foreach ($pend as $r) $cola[] = [$r, 0];
    while ($cola && microtime(true) - $t0 < 35) {
        $lote = array_splice($cola, 0, 8); $urls = [];
        foreach ($lote as $i => [$r, $n]) { $w = titulosRc($r); if (isset($w[$n])) $urls[$i] = wikiRc($w[$n][0], $w[$n][1]); else $fotos[$r['id']] = ['x' => $ahora]; }
        if (!$urls) continue;
        $res = traerRc($urls);
        foreach ($urls as $i => $u) {
            [$r, $n] = $lote[$i]; [$co, $txt] = $res[$i];
            $f = $txt ? fotoRc($txt) : null;
            if ($f) { $fotos[$r['id']] = $f; continue; }
            if ($co === 200 || $co === 404) $cola[] = [$r, $n + 1];          // ese título no sirve: el siguiente
            else $fotos[$r['id']] = ['f' => $ahora, 'c' => $co];            // falló la consulta: otra vez en 20 min
        }
        usleep(250000);
    }
    $sinMirar = count($cola);
    @file_put_contents($FF, json_encode($fotos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    @unlink($LK);
}

/* ---------- v162: recetas nuevas cada día ----------
 * Directo al Paladar publica recetas a diario. Del RSS se toman las entradas nuevas, se abre cada página y se lee su
 * ficha de receta (datos estructurados schema.org Recipe): nombre, foto, ingredientes, tiempo, porciones y la entradilla.
 * La preparación NO se copia: la ficha enlaza a la receta original. Lo que no es receta queda marcado para no abrirlo otra vez.
 * Se guardan las de los últimos 90 días (máx. 150) en cache/recetas-nuevas.json; las 47 propias quedan de respaldo.
 */
$FUENTES_RC = [
    'dp' => ['n' => 'Directo al Paladar', 'rss' => 'https://www.directoalpaladar.com/index.xml', 'host' => '#^https://www\.directoalpaladar\.com/#'],
];
$nuevas = is_file($NF) ? (json_decode((string) @file_get_contents($NF), true) ?: []) : [];
$nuevas += ['r' => [], 'no' => [], 't' => 0, 'diag' => []];
function limpiaRc($t) { return trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags((string) $t), ENT_QUOTES | ENT_HTML5, 'UTF-8'))); }
function minutosRc($d) {   // ISO 8601 (PT1H20M) a minutos
    if (!is_string($d) || !preg_match('/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i', $d, $m)) return 0;
    return (int) ($m[1] ?? 0) * 1440 + (int) ($m[2] ?? 0) * 60 + (int) ($m[3] ?? 0);
}
function buscaRecipe($j) {   // el nodo @type Recipe dentro de un JSON-LD (suelto, en lista o en @graph)
    if (!is_array($j)) return null;
    $t = $j['@type'] ?? null;
    if ($t === 'Recipe' || (is_array($t) && in_array('Recipe', $t, true))) return $j;
    foreach ((isset($j['@graph']) ? (array) $j['@graph'] : (array_keys($j) === range(0, count($j) - 1) ? $j : [])) as $x) { $r = buscaRecipe($x); if ($r) return $r; }
    return null;
}
function catRc($url, $txt) {   // a qué lista del portal va
    $u = strtolower($url . ' ' . $txt); $c = [];
    if (preg_match('/navide|navidad|nochebuena|roscon|turr[oó]n|polvor[oó]n|mantecad/u', $u)) $c[] = 'navidad';
    if (preg_match('#/postres|/reposteria|tarta|bizcocho|galleta|helado|flan|pastel|dulce#u', $u)) $c[] = 'postre';
    elseif (preg_match('#/bebidas|/cocteles|c[oó]ctel|batido|smoothie|zumo|limonada#u', $u)) $c[] = 'bebida';
    elseif (preg_match('#/desayun|tostada|tortitas|huevos revueltos#u', $u)) $c[] = 'desayuno';
    elseif (preg_match('#/sopas|/cremas|sopa|crema de|caldo|guiso|potaje|estofado#u', $u)) $c[] = 'sopa';
    elseif (preg_match('#/aperitivos|/entrantes|/tapas|aperitivo|entrante|croqueta|empanad|dip|canap#u', $u)) $c[] = 'antojo';
    else $c[] = 'almuerzo';
    return $c;
}
// Títulos cortos ("Rollitos de mistela: receta de las más…" → "Rollitos de mistela") y unidades en español.
function tituloRc($t) {
    if (mb_strlen($t) > 42 && preg_match('/^(.{8,60}?)(?::\s|,\s(?:un|una|el|la|los|las|receta|perfect|ideal|fácil)\b|\s\(|\s-\s)/u', $t, $m)) $t = $m[1];
    return trim($t);
}
function ingRc($x) {
    $U = ['tablespoons?' => 'cucharadas', 'teaspoons?' => 'cucharaditas', 'cups?' => 'tazas', 'pinch' => 'pizca', 'cloves?' => 'dientes', 'units?' => '', 'pieces?' => ''];
    $x = preg_replace('/^(\d+(?:[.,\/]\d+)?)(?=[^\d\s.,\/])/u', '$1 ', $x);           // "275g" → "275 g"
    foreach ($U as $en => $es) $x = preg_replace('/^(\S+\s)' . $en . '\b\s*/iu', '$1' . ($es ? $es . ' de ' : ''), $x);
    $x = preg_replace('/^(\S+\s(?:g|kg|ml|l|cl)\s)(?!de\s)/u', '$1de ', $x);              // "275 g Harina" → "275 g de Harina"
    $x = preg_replace_callback('/^(\S+\s(?:\S+\sde\s)?)(\p{Lu})(?=\p{Ll})/u', fn($m) => $m[1] . mb_strtolower($m[2]), $x);
    $x = preg_replace_callback('/^((?:1|1\/2|½|1\/4|¼)\s)(cucharadas|cucharaditas|tazas|dientes)\b/u', fn($m) => $m[1] . substr($m[2], 0, -1), $x);   // "1 cucharadas" → "1 cucharada"
    return preg_replace('/\s+/u', ' ', trim($x));
}
$EMO_RC = ['postre' => '🍰', 'bebida' => '🥤', 'desayuno' => '🍳', 'sopa' => '🍲', 'antojo' => '🥟', 'almuerzo' => '🍽️', 'navidad' => '🎄'];
if ($ahora - (int) $nuevas['t'] > 6 * 3600 && !(is_file("$LK.n") && $ahora - filemtime("$LK.n") < 90)) {
    @touch("$LK.n"); $diag = [];
    foreach ($FUENTES_RC as $fk => $F) {
        $rs = traerRc(['rss' => $F['rss']])['rss']; $diag[$fk . '_rss'] = $rs[0];
        if ($rs[0] !== 200) continue;
        $x = @simplexml_load_string($rs[1], 'SimpleXMLElement', LIBXML_NOCDATA); if (!$x) { $diag[$fk . '_rss'] = 'xml'; continue; }
        $links = [];
        foreach ($x->channel->item as $it) {
            $l = trim((string) $it->link); if (!preg_match($F['host'], $l)) continue;
            $id = $fk . '-' . substr(preg_replace('/[^a-z0-9-]/', '', basename(parse_url($l, PHP_URL_PATH))), 0, 60);
            if (isset($nuevas['r'][$id]) || isset($nuevas['no'][$id])) continue;
            $links[$id] = [$l, strtotime((string) $it->pubDate) ?: $ahora];
        }
        $links = array_slice($links, 0, 16, true); $diag[$fk . '_nuevos'] = count($links); $ok = 0;
        foreach (array_chunk($links, 6, true) as $lote) {
            $res = traerRc(array_map(fn($v) => $v[0], $lote));
            foreach ($lote as $id => [$l, $fecha]) {
                [$co, $html] = $res[$id];
                if ($co !== 200) continue;                          // falló: se reintenta en la próxima vuelta
                $rec = null;
                if (preg_match_all('#<script[^>]+application/ld\+json[^>]*>(.*?)</script>#si', $html, $mm))
                    foreach ($mm[1] as $js) { $rec = buscaRecipe(json_decode(trim($js), true)); if ($rec) break; }
                $ing = $rec ? array_values(array_filter(array_map('limpiaRc', (array) ($rec['recipeIngredient'] ?? [])))) : [];
                if (!$rec || count($ing) < 2) { $nuevas['no'][$id] = $ahora; continue; }
                $img = $rec['image'] ?? '';
                if (is_array($img)) $img = isset($img['url']) ? $img['url'] : (is_array($img[0] ?? null) ? ($img[0]['url'] ?? '') : ($img[0] ?? ''));
                $img = preg_match('#^https://[^\s"<>]+$#', (string) $img) ? (string) $img : '';
                $t = limpiaRc($rec['name'] ?? '');
                if ($t === '') { $nuevas['no'][$id] = $ahora; continue; }
                $d = limpiaRc($rec['description'] ?? '');
                if (mb_strlen($d) > 220) $d = rtrim(mb_substr($d, 0, 217), " ,.;:") . '…';
                $yl = $rec['recipeYield'] ?? ''; if (is_array($yl)) $yl = $yl[0] ?? ''; $p = (int) preg_replace('/\D.*$/', '', ltrim((string) $yl));
                $m = minutosRc($rec['totalTime'] ?? '') ?: (minutosRc($rec['prepTime'] ?? '') + minutosRc($rec['cookTime'] ?? ''));
                $c = catRc($l, $t . ' ' . (is_array($rec['recipeCategory'] ?? null) ? implode(' ', $rec['recipeCategory']) : ($rec['recipeCategory'] ?? '')));
                $r = ['id' => $id, 't' => $t, 'c' => $c, 'e' => $EMO_RC[$c[count($c) - 1]] ?? '🍽️', 'r' => $F['n'], 'i' => array_slice($ing, 0, 30), 's' => [],
                    'fu' => $l, 'fn' => $F['n'], 'n' => $fecha];
                if ($m > 0 && $m < 2000) $r['m'] = $m;
                if ($p > 0 && $p < 40) $r['p'] = $p;
                if ($d !== '') $r['d'] = $d;
                if ($img) $r['img'] = $img;
                $nuevas['r'][$id] = $r; $ok++;
            }
        }
        $diag[$fk . '_recetas'] = $ok;
    }
    // solo los últimos 90 días, máximo 150; las marcas de "no es receta" duran 30 días
    $nuevas['r'] = array_filter($nuevas['r'], fn($r) => $ahora - $r['n'] < 90 * 86400);
    uasort($nuevas['r'], fn($a, $b) => $b['n'] <=> $a['n']);
    $nuevas['r'] = array_slice($nuevas['r'], 0, 150, true);
    $nuevas['no'] = array_filter($nuevas['no'], fn($t) => $ahora - $t < 30 * 86400);
    $nuevas['t'] = $ahora; $nuevas['diag'] = $diag;
    @file_put_contents($NF, json_encode($nuevas, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    @unlink("$LK.n");
}

// Listas: "Nuevas" primero; en cada lista van primero las recetas nuevas y las propias solo rellenan hasta 12.
$rn = array_values(array_map(function ($r) { $r['t'] = tituloRc($r['t']); $r['i'] = array_map('ingRc', $r['i']); return $r; }, $nuevas['r']));
$listas = [];
if (count($rn) >= 3) $listas[] = ['id' => 'nuevas', 'n' => 'Recién publicadas', 'k' => array_map(fn($r) => $r['id'], array_slice($rn, 0, 20))];
foreach ($base['listas'] as $l) {
    $k = []; foreach ($rn as $r) if (in_array($l['id'], $r['c'], true)) $k[] = $r['id'];
    $falta = max(0, 12 - count($k));
    $l['k'] = array_merge($k, array_slice($l['k'], 0, $falta ?: (count($k) < 6 ? 6 : 0)));
    if ($l['k']) $listas[] = $l;
}
$out = ['v' => $base['v'] ?? 1, 'dia' => date('Y-m-d'), 'act' => date('c', (int) $nuevas['t']), 'fuentes' => $nuevas['diag'], 'listas' => $listas, 'recetas' => $rn];
foreach ($base['recetas'] as $r) {
    unset($r['w']);
    $f = $fotos[$r['id']] ?? [];
    if (!empty($f['img'])) { $r['img'] = $f['img']; if (!empty($f['u'])) $r['wu'] = $f['u']; }
    $out['recetas'][] = $r;
}
$txt = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
// Mientras falten fotos por consultas fallidas no se guarda la copia y la respuesta dura poco en la CDN.
$faltan = count(array_filter($fotos, fn($f) => !empty($f['f']))) + $sinMirar;
if (!$faltan) @file_put_contents($CF, $txt, LOCK_EX);
header('Cache-Control: public, max-age=' . ($faltan ? 120 : 1800));
echo $txt;
