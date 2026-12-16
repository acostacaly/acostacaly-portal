<?php
// Prueba temporal de fuentes (más medios y tenis, 16 dic): lista fija (no recibe direcciones de afuera). Se quita después.
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store');
$U = [
 'espgen' => 'https://www.elespectador.com/arc/outboundfeeds/rss/?outputType=xml',
 'espcol' => 'https://www.elespectador.com/arc/outboundfeeds/rss/category/colombia/?outputType=xml',
 'espdep' => 'https://www.elespectador.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
 'blu' => 'https://www.bluradio.com/arc/outboundfeeds/rss/?outputType=xml',
 'wradio' => 'https://www.wradio.com.co/arc/outboundfeeds/rss/?outputType=xml',
 'lafm' => 'https://www.lafm.com.co/arc/outboundfeeds/rss/?outputType=xml',
 'rcnarc' => 'https://www.noticiasrcn.com/arc/outboundfeeds/rss/?outputType=xml',
 'rcnrss' => 'https://www.noticiasrcn.com/rss.xml',
 'caracoltvrss' => 'https://www.noticiascaracol.com/rss',
 'vanguardia' => 'https://www.vanguardia.com/arc/outboundfeeds/rss/?outputType=xml',
 'universal' => 'https://www.eluniversal.com.co/arc/outboundfeeds/rss/?outputType=xml',
 'cambio' => 'https://cambiocolombia.com/arc/outboundfeeds/rss/?outputType=xml',
 'pubnoti' => 'https://www.publimetro.co/arc/outboundfeeds/rss/category/noticias/?outputType=xml',
 'kienyke' => 'https://www.kienyke.com/feed',
 'lapatria' => 'https://www.lapatria.com/rss.xml',
 'nuevosiglo' => 'https://www.elnuevosiglo.com.co/rss.xml',
 'futbolred' => 'https://www.futbolred.com/rss/futbol-colombiano.xml',
 'antena2' => 'https://www.antena2.com/arc/outboundfeeds/rss/?outputType=xml',
 'ascol' => 'https://feeds.as.com/mrss-s/pages/as/site/colombia.as.com/portada',
 'asame' => 'https://feeds.as.com/mrss-s/pages/as/site/as.com/section/futbol/portada',
 'clarin' => 'https://www.clarin.com/rss/lo-ultimo/',
 'lanacion' => 'https://www.lanacion.com.ar/arc/outboundfeeds/rss/?outputType=xml',
 'universalmx' => 'https://www.eluniversal.com.mx/arc/outboundfeeds/rss/?outputType=xml',
 'latercera' => 'https://www.latercera.com/arc/outboundfeeds/rss/?outputType=xml',
 'euronews' => 'https://es.euronews.com/rss',
 'efe' => 'https://efe.com/feed/',
 'cnnwp' => 'https://cnnespanol.cnn.com/feed/',
 'puntodebreak' => 'https://www.puntodebreak.com/feed',
 'espntenis' => 'https://www.espn.com.co/espn/rss/tenis/news',
 'votd' => 'https://www.biblegateway.com/votd/get/?format=json&version=RVR1960',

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
