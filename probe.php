<?php
// Prueba temporal de fuentes (se borra después). Solo URLs fijas.
header('Content-Type: application/json; charset=utf-8');
$U = [
 'espectador'=>'https://www.elespectador.com/arc/outboundfeeds/rss/?outputType=xml',
 'espectadorcol'=>'https://www.elespectador.com/arc/outboundfeeds/rss/category/colombia/?outputType=xml',
 'colombiano'=>'https://www.elcolombiano.com/arc/outboundfeeds/rss/?outputType=xml',
 'infobaecol'=>'https://www.infobae.com/arc/outboundfeeds/rss/category/colombia/?outputType=xml',
 'infobaeam'=>'https://www.infobae.com/arc/outboundfeeds/rss/?outputType=xml',
 'infobaetend'=>'https://www.infobae.com/arc/outboundfeeds/rss/category/tendencias/?outputType=xml',
 'caracolradio'=>'https://caracol.com.co/arc/outboundfeeds/rss/?outputType=xml',
 'noticiascaracol'=>'https://www.noticiascaracol.com/arc/outboundfeeds/rss/?outputType=xml',
 'bluradio'=>'https://www.bluradio.com/arc/outboundfeeds/rss/?outputType=xml',
 'rcn'=>'https://www.noticiasrcn.com/arc/outboundfeeds/rss/?outputType=xml',
 'lafm'=>'https://www.lafm.com.co/arc/outboundfeeds/rss/?outputType=xml',
 'heraldo'=>'https://www.elheraldo.co/arc/outboundfeeds/rss/?outputType=xml',
 'elpaiscali'=>'https://www.elpais.com.co/arc/outboundfeeds/rss/?outputType=xml',
 'cambio'=>'https://cambiocolombia.com/arc/outboundfeeds/rss/?outputType=xml',
 'pulzo'=>'https://www.pulzo.com/rss',
 'valora'=>'https://www.valoraanalitik.com/feed/',
 'las2orillas'=>'https://www.las2orillas.co/feed/',
 'silla'=>'https://www.lasillavacia.com/feed/',
 'semanaeco'=>'https://www.semana.com/arc/outboundfeeds/rss/category/economia/?outputType=xml',
 'semanadep'=>'https://www.semana.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml',
 'semanatend'=>'https://www.semana.com/arc/outboundfeeds/rss/category/tendencias/?outputType=xml',
 'cnnes'=>'https://cnnespanol.cnn.com/feed/',
 'dw'=>'https://rss.dw.com/rdf/rss-sp-all',
 'france24'=>'https://www.france24.com/es/rss',
 'euronews'=>'https://es.euronews.com/rss',
 'elmundo'=>'https://e00-elmundo.uecdn.es/elmundo/rss/portada.xml',
 'rtve'=>'https://api2.rtve.es/rss/temas_noticias.xml',
 'efe'=>'https://efe.com/feed/',
 'europapress'=>'https://www.europapress.es/rss/rss.aspx',
 'futbolred'=>'https://www.futbolred.com/rss/',
 'ascol'=>'https://as.com/rss/tags/ultimas_noticias.xml',
 'espndep'=>'https://www.espn.com.co/espn/rss/news',
 'genbeta'=>'https://www.genbeta.com/feedburner.xml',
 'muyint'=>'https://www.muyinteresante.com/feed/',
 'natgeo'=>'https://www.nationalgeographic.com.es/feeds/rss.html',
 'sensacine'=>'https://www.sensacine.com.co/rss/noticias-cine.xml',
 'gtrends'=>'https://trends.google.com/trending/rss?geo=CO',
 'trends24'=>'https://trends24.in/colombia/',
 'redditco'=>'https://www.reddit.com/r/Colombia/hot.json?limit=10',
 'wiki'=>'https://wikimedia.org/api/rest_v1/metrics/pageviews/top/es.wikipedia/all-access/' . date('Y/m/d', strtotime('-1 day')),
 'xatakavirales'=>'https://www.xataka.com/tag/redes-sociales/rss2.xml',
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
