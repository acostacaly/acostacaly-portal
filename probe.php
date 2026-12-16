<?php
// Prueba temporal de fuentes (más medios y tenis, 16 dic, ronda 2): lista fija (no recibe direcciones de afuera). Se quita después.
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store');
$U = [
 'marcatenis' => 'https://e00-marca.uecdn.es/rss/tenis.xml',
 'astenis' => 'https://feeds.as.com/mrss-s/pages/as/site/as.com/section/tenis/portada',
 'mdtenis' => 'https://www.mundodeportivo.com/rss/tenis.xml',
 'atpes' => 'https://www.atptour.com/es/media/rss-feed/xml-feed',
 'puntodebreak2' => 'https://www.puntodebreak.com/feed/',
 'eluniverso' => 'https://www.eluniverso.com/arc/outboundfeeds/rss/?outputType=xml',
 'minuto30' => 'https://www.minuto30.com/feed/',
 'radionacional' => 'https://www.radionacional.co/rss.xml',
 'rcnradio' => 'https://www.rcnradio.com/rss.xml',
 'occidente' => 'https://occidente.co/feed/',
 'eltiempomundo' => 'https://www.eltiempo.com/rss/mundo.xml',
 'colombmundo' => 'https://www.elcolombiano.com/rss/internacional.xml',
 'colombneg' => 'https://www.elcolombiano.com/rss/negocios.xml',
 'heraldodep' => 'https://www.elheraldo.co/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
 'pubdep' => 'https://www.publimetro.co/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
 'vanguardiadep' => 'https://www.vanguardia.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
 'pulzo2' => 'https://www.pulzo.com/rss/nacion.xml',
 'eltiempoint' => 'https://www.eltiempo.com/rss/mundo_latinoamerica.xml',
 'infobaeamerica' => 'https://www.infobae.com/arc/outboundfeeds/rss/category/america/?outputType=xml',
 'cnnarc' => 'https://cnnespanol.cnn.com/arc/outboundfeeds/rss/?outputType=xml',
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
