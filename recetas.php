<?php
/**
 * Recetas (v137).
 * La lista es propia y vive en lib/recetas.json (ingredientes, pasos y un consejo escritos para el portal).
 * Este archivo le suma a cada receta una foto del plato tomada del resumen de su artículo en Wikipedia en español
 * (campo "w": uno o varios títulos, se prueba en orden). Lo encontrado queda en cache/recetas-fotos.json y no se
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
$CF = "$DIR/recetas-v1.json"; $FF = "$DIR/recetas-fotos.json"; $LK = "$DIR/recetas.lock";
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
    foreach ($hs as $k => $c) { $o[$k] = curl_getinfo($c, CURLINFO_HTTP_CODE) === 200 ? (string) curl_multi_getcontent($c) : ''; curl_multi_remove_handle($mh, $c); curl_close($c); }
    curl_multi_close($mh);
    return $o;
}
function wikiRc($t) { return 'https://es.wikipedia.org/api/rest_v1/page/summary/' . rawurlencode(str_replace(' ', '_', $t)) . '?redirect=true'; }
function fotoRc($json) {
    $j = json_decode($json, true); if (!$j || ($j['type'] ?? '') !== 'standard') return null;
    $u = $j['thumbnail']['source'] ?? ($j['originalimage']['source'] ?? '');
    if (!preg_match('#^https://upload\.wikimedia\.org/#', $u)) return null;
    // miniatura de 640 px (las del resumen vienen de 320) solo si la foto original es más grande; si no, la original
    $ow = (int) ($j['originalimage']['width'] ?? 0); $o = $j['originalimage']['source'] ?? '';
    if ($ow > 640 && preg_match('#/\d+px-[^/]+$#', $u)) $u = preg_replace('#/\d+px-([^/]+)$#', '/640px-$1', $u);
    elseif ($ow && $ow <= 640 && preg_match('#^https://upload\.wikimedia\.org/#', $o) && !preg_match('#\.(svg|tif|tiff)$#i', $o)) $u = $o;
    return ['img' => $u, 'u' => (string) ($j['content_urls']['mobile']['page'] ?? '')];
}

// Recetas sin foto buscada (o no encontrada hace más de dos semanas): se prueba el siguiente título de su lista.
$pend = [];
foreach ($base['recetas'] as $r) {
    $f = $fotos[$r['id']] ?? null;
    if (!$f || (empty($f['img']) && $ahora - ($f['x'] ?? 0) > 14 * 86400)) $pend[] = $r;
}
$t0 = microtime(true);
if ($pend && !(is_file($LK) && $ahora - filemtime($LK) < 60)) {
    @touch($LK);
    $nivel = 0;
    while ($pend && $nivel < 3 && microtime(true) - $t0 < 30) {
        $urls = [];
        foreach ($pend as $r) { $w = (array) ($r['w'] ?? []); if (isset($w[$nivel])) $urls[$r['id']] = wikiRc($w[$nivel]); }
        if (!$urls) break;
        $res = traerRc($urls); $sigue = [];
        foreach ($pend as $r) {
            if (!isset($urls[$r['id']])) { $fotos[$r['id']] = ['x' => $ahora]; continue; }
            $f = $res[$r['id']] ? fotoRc($res[$r['id']]) : null;
            if ($f) $fotos[$r['id']] = $f; else { $fotos[$r['id']] = ['x' => $ahora]; $sigue[] = $r; }
        }
        $pend = $sigue; $nivel++;
    }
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
$txt = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
@file_put_contents($CF, $txt, LOCK_EX);
header('Cache-Control: public, max-age=3600');
echo $txt;
