<?php
header('Content-Type: application/json; charset=utf-8');
if (($_GET['k'] ?? '') !== 'hoy10') { http_response_code(404); exit; }
$U = [
 'spotify' => 'https://kworb.net/spotify/country/co_daily.html',
 'apple' => 'https://rss.applemarketingtools.com/api/v2/co/music/most-played/10/songs.json',
 'yt' => 'https://kworb.net/youtube/trending/co.html',
 'netflix' => 'https://www.netflix.com/tudum/top10/colombia',
 'flix' => 'https://flixpatrol.com/top10/netflix/colombia/',
 'publimetro' => 'https://www.publimetro.co/arc/outboundfeeds/rss/?outputType=xml',
 'pubtend' => 'https://www.publimetro.co/arc/outboundfeeds/rss/category/entretenimiento/?outputType=xml',
 'pulzo' => 'https://www.pulzo.com/rss',
 'pulzo2' => 'https://www.pulzo.com/feed',
 'infovir' => 'https://www.infobae.com/arc/outboundfeeds/rss/category/virales/?outputType=xml',
 'semtend' => 'https://www.semana.com/arc/outboundfeeds/rss/category/tendencias/?outputType=xml',
 'semvida' => 'https://www.semana.com/arc/outboundfeeds/rss/category/vida-moderna/?outputType=xml',
 'blu' => 'https://www.bluradio.com/arc/outboundfeeds/rss/category/viral/?outputType=xml',
 'kienyke' => 'https://www.kienyke.com/feed',
 'eltiempotend' => 'https://www.eltiempo.com/rss/cultura_tendencias.xml',
 'reddit' => 'https://www.reddit.com/r/Colombia/top.json?t=day&limit=10',
 'mdz' => 'https://www.20minutos.es/rss/viral/',
 'antena' => 'https://www.lavanguardia.com/rss/vida/de-moda.xml',
];
$mh = curl_multi_init(); $H = [];
foreach ($U as $k => $u) { $c = curl_init($u); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_FOLLOWLOCATION => 1, CURLOPT_TIMEOUT => 12, CURLOPT_ENCODING => '', CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36']); curl_multi_add_handle($mh, $c); $H[$k] = $c; }
do { curl_multi_exec($mh, $run); curl_multi_select($mh); } while ($run);
$o = [];
foreach ($H as $k => $c) { $b = curl_multi_getcontent($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE);
  $items = preg_match_all('/<item[\s>]/', $b); $img = preg_match_all('/<media:content|<enclosure|<media:thumbnail/', $b);
  $t = []; if (preg_match_all('/<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/s', $b, $m)) $t = array_slice($m[1], 1, 4);
  $i = stripos($b, '<table'); $o[$k] = [$code, strlen($b), $items, $img, $t, $i !== false ? substr(strip_tags(substr($b, $i, 3000), '<a><tr><td>'), 0, 900) : substr($b, 0, 300)]; }
echo json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
