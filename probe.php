<?php
// Prueba temporal de fuentes para "Virales y redes": lista fija (no recibe direcciones de afuera). Se quita después.
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store');
$U = [
 'infotend' => 'https://www.infobae.com/arc/outboundfeeds/rss/category/tendencias/?outputType=xml',
 'eltend' => 'https://www.eltiempo.com/rss/tendencias.xml',
 'eltcultend' => 'https://www.eltiempo.com/rss/cultura_tendencias.xml',
 'colombtend' => 'https://www.elcolombiano.com/rss/tendencias.xml',
 'pulzovir' => 'https://www.pulzo.com/rss/virales.xml',
 'pulzo' => 'https://www.pulzo.com/rss',
 'comerciovir' => 'https://elcomercio.pe/arcio/rss/category/viral/',
 'deporredes' => 'https://depor.com/arcio/rss/category/redes-sociales/',
 'm20viral' => 'https://www.20minutos.es/rss/viral/',
 'tiramillas' => 'https://e00-marca.uecdn.es/rss/tiramillas.xml',
 'pubnoti' => 'https://www.publimetro.co/arc/outboundfeeds/rss/category/noticias/?outputType=xml',
 'semtend' => 'https://www.semana.com/arc/outboundfeeds/rss/category/tendencias/?outputType=xml',
 'semvida' => 'https://www.semana.com/arc/outboundfeeds/rss/category/vida-moderna/?outputType=xml',
 'gnviral' => 'https://news.google.com/rss/search?q=viral+redes+when%3A1d&hl=es-419&gl=CO&ceid=CO%3Aes-419',
 'genbetaredes' => 'https://www.genbeta.com/tag/redes-sociales/rss2.xml',
 'espredes' => 'https://www.elespectador.com/arc/outboundfeeds/rss/category/tecnologia/?outputType=xml',
 'infovir' => 'https://www.infobae.com/arc/outboundfeeds/rss/category/virales/?outputType=xml',
 'pubentre' => 'https://www.publimetro.co/arc/outboundfeeds/rss/category/entretenimiento/?outputType=xml',
];
$mh = curl_multi_init(); $hs = [];
foreach ($U as $k => $u) { $ch = curl_init($u); curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 12, CURLOPT_ENCODING => '', CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 PortalHoy/4']); curl_multi_add_handle($mh, $ch); $hs[$k] = $ch; }
do { $st = curl_multi_exec($mh, $a); if ($a) curl_multi_select($mh, 1.0); } while ($a && $st == CURLM_OK);
$r = [];
foreach ($hs as $k => $ch) {
  $x = curl_multi_getcontent($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  preg_match_all('#<item\b.*?</item>#is', (string) $x, $m); $its = $m[0];
  $fechas = []; $img = 0; $tit = [];
  foreach ($its as $i => $it) {
    if (preg_match('#<pubDate>(.*?)</pubDate>#is', $it, $p)) $fechas[] = date('c', strtotime(trim($p[1])));
    if (preg_match('#<media:content[^>]+url=|<enclosure[^>]+image|<img\s#i', $it)) $img++;
    if ($i < 4 && preg_match('#<title>(?:<!\[CDATA\[)?\s*(.*?)\s*(?:\]\]>)?</title>#is', $it, $t)) $tit[] = html_entity_decode(strip_tags($t[1]), ENT_QUOTES, 'UTF-8');
  }
  rsort($fechas); $h24 = count(array_filter($fechas, fn($f) => strtotime($f) > time() - 86400));
  $r[$k] = ['code' => $code, 'items' => count($its), 'ult24h' => $h24, 'reciente' => $fechas[0] ?? null, 'con_img' => $img, 'titulos' => $tit];
}
echo json_encode($r, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
