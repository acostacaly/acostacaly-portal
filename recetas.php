<?php
/**
 * Recetas (v137).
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
$CF = "$DIR/recetas-v4.json"; $FF = "$DIR/recetas-fotos4.json"; $LK = "$DIR/recetas.lock";
$fresco = is_file($CF) && filemtime($CF) >= filemtime($BASE) && time() - filemtime($CF) < 86400;
if ($fresco) { header('Cache-Control: public, max-age=3600'); readfile($CF); exit; }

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

$out = ['v' => $base['v'] ?? 1, 'listas' => $base['listas'], 'recetas' => []];
foreach ($base['recetas'] as $r) {
    unset($r['w']);
    $f = $fotos[$r['id']] ?? [];
    if (!empty($f['img'])) { $r['img'] = $f['img']; if (!empty($f['u'])) $r['wu'] = $f['u']; }
    $out['recetas'][] = $r;
}
$conFoto = count(array_filter($out['recetas'], fn($r) => !empty($r['img'])));
$txt = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
// Mientras falten fotos por consultas fallidas no se guarda la copia de 24 h y la respuesta dura poco en la CDN.
$faltan = count(array_filter($fotos, fn($f) => !empty($f['f']))) + $sinMirar;
if (!$faltan) @file_put_contents($CF, $txt, LOCK_EX);
header('Cache-Control: public, max-age=' . ($faltan ? 120 : 3600));
echo $txt;
