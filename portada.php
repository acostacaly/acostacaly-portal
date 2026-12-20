<?php
/**
 * Portada de un libro (v135): copia local de la portada de Open Library para que cargue rápido y desde el CDN.
 * portada.php?id=12345 (id numérico de portada de Open Library). La primera vez la descarga y la guarda en
 * cache/portadas/; después la sirve desde ahí con caché de un año. Si Open Library falla, redirige a su dirección.
 */
$id = isset($_GET['id']) ? $_GET['id'] : '';
if (!preg_match('/^\d{1,10}$/', $id)) { http_response_code(400); exit; }
$DIR = __DIR__ . '/cache/portadas';
if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$F = "$DIR/$id.jpg";
$ok = function () use ($F) {
    header('Content-Type: image/jpeg');
    header('Cache-Control: public, max-age=31536000, immutable');
    header('Content-Length: ' . filesize($F));
    readfile($F); exit;
};
if (is_file($F) && filesize($F) > 800) $ok();
$url = "https://covers.openlibrary.org/b/id/$id-M.jpg";
$c = curl_init($url);
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_FOLLOWLOCATION => 1, CURLOPT_MAXREDIRS => 4, CURLOPT_TIMEOUT => 12, CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_USERAGENT => 'PortalHoy/1 (acostacaly.com; portadas de libros)']);
$b = curl_exec($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE); $tipo = (string) curl_getinfo($c, CURLINFO_CONTENT_TYPE); curl_close($c);
if ($code === 200 && $b && strlen($b) > 800 && strlen($b) < 3000000 && stripos($tipo, 'image/') === 0 && substr($b, 0, 3) === "\xFF\xD8\xFF") {
    @file_put_contents("$F.tmp", $b, LOCK_EX); @rename("$F.tmp", $F);
    $ok();
}
header('Cache-Control: public, max-age=300');
header('Location: ' . $url, true, 302);
