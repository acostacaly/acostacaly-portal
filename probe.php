<?php
// Prueba temporal de fuentes (se borra después). Solo URLs fijas.
header('Content-Type: application/json; charset=utf-8');
$g = fn($q) => 'https://news.google.com/rss/search?q=' . rawurlencode($q) . '&hl=es-419&gl=CO&ceid=CO:es-419';
$U = [
 'espect2'=>'https://www.elespectador.com/arc/outboundfeeds/rss/category/colombia/?outputType=xml&size=50',
 'espect3'=>'https://www.elespectador.com/rss/',
 'gn_espect'=>$g('site:elespectador.com when:1d'),
 'gn_caracol'=>$g('site:noticiascaracol.com when:1d'),
 'gn_rcn'=>$g('site:noticiasrcn.com when:1d'),
 'gn_blu'=>$g('site:bluradio.com when:1d'),
 'gn_cnn'=>$g('site:cnnespanol.cnn.com when:1d'),
 'gn_top'=>'https://news.google.com/rss?hl=es-419&gl=CO&ceid=CO:es-419',
 'cnn2'=>'https://cnnespanol.cnn.com/arc/outboundfeeds/rss/?outputType=xml',
 'caracoltv2'=>'https://www.noticiascaracol.com/rss',
 'blu2'=>'https://www.bluradio.com/rss',
 'colombiano2'=>'https://www.elcolombiano.com/rss/colombia.xml',
 'tiempotend'=>'https://www.eltiempo.com/rss/cultura_tendencias.xml',
 'tiempotec'=>'https://www.eltiempo.com/rss/tecnosfera_novedades-tecnologia.xml',
 'heraldotend'=>'https://www.elheraldo.co/arc/outboundfeeds/rss/category/tendencias/?outputType=xml',
 'caracolvirales'=>'https://caracol.com.co/arc/outboundfeeds/rss/category/tendencias/?outputType=xml',
 'yt_trend'=>'https://www.youtube.com/feeds/videos.xml?chart=mostPopular&regionCode=CO',
];
$mh = curl_multi_init(); $hs = [];
foreach ($U as $k => $u) { $c = curl_init($u); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER=>1, CURLOPT_FOLLOWLOCATION=>1, CURLOPT_TIMEOUT=>12, CURLOPT_ENCODING=>'', CURLOPT_USERAGENT=>'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36']); curl_multi_add_handle($mh, $c); $hs[$k] = $c; }
do { curl_multi_exec($mh, $run); curl_multi_select($mh, 1); } while ($run);
$o = [];
foreach ($hs as $k => $c) {
  $b = curl_multi_getcontent($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE);
  $n = preg_match_all('/<(item|entry)[\s>]/', $b); preg_match('/<item[\s>].*?<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/s', $b, $m);
  $o[$k] = [$code, strlen($b), $n, mb_substr(trim(strip_tags(html_entity_decode($m[1] ?? ''))), 0, 70), strpos($b, '<img') !== false || strpos($b, 'media:') !== false || strpos($b, 'enclosure') !== false];
}
echo json_encode($o, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
