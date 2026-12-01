<?php
header('Content-Type: application/json; charset=utf-8');
if (($_GET['k'] ?? '') !== 'hoy12') { http_response_code(404); exit; }
$U = [
 'votd' => 'https://www.biblegateway.com/votd/get/?format=json&version=RVR1960',
 'votd2' => 'https://www.biblegateway.com/votd/get/?format=json&version=NVI',
 'nf' => 'https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv',
 'pl1' => 'https://open.spotify.com/oembed?url=' . urlencode('https://open.spotify.com/playlist/5aRSVSxBT94O7DMMMeoMPA'),
 'pl2' => 'https://open.spotify.com/oembed?url=' . urlencode('https://open.spotify.com/playlist/7JRQgFjXbI5KOm4JbCuIIL'),
 'yv' => 'https://www.bible.com/es/verse-of-the-day',
];
$mh = curl_multi_init(); $H = [];
foreach ($U as $k => $u) { $c = curl_init($u); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_FOLLOWLOCATION => 1, CURLOPT_TIMEOUT => 25, CURLOPT_ENCODING => '', CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36']); curl_multi_add_handle($mh, $c); $H[$k] = $c; }
do { curl_multi_exec($mh, $run); curl_multi_select($mh); } while ($run);
$o = [];
foreach ($H as $k => $c) { $b = curl_multi_getcontent($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE);
  if ($k === 'nf') { $lines = explode("\n", $b); $col = array_values(array_filter($lines, fn($l) => stripos($l, 'Colombia') !== false)); $o[$k] = [$code, strlen($b), $lines[0] ?? '', array_slice($col, -12)]; continue; }
  if ($k === 'yv') { $i = strpos($b, 'verse'); preg_match_all('/"(reference|usfm|human|text|content)":"([^"]{0,200})"/', $b, $m); $o[$k] = [$code, strlen($b), array_slice($m[0], 0, 15)]; continue; }
  $o[$k] = [$code, strlen($b), substr($b, 0, 900)]; }
echo json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
