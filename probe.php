<?php
if (($_GET['k'] ?? '') !== '95c98a92a0be') { http_response_code(404); exit; }
header('Content-Type: text/plain');
$u = 'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard?limit=300&dates=' . date('Ymd');
$h = curl_init($u); curl_setopt_array($h, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>10, CURLOPT_ENCODING=>'', CURLOPT_USERAGENT=>'Mozilla/5.0 (portal Hoy)']);
$b = curl_exec($h); echo 'simple: ', curl_getinfo($h, CURLINFO_HTTP_CODE), ' err=', curl_error($h), ' len=', strlen((string)$b), "\n";
$mh = curl_multi_init(); $h2 = curl_init($u); curl_setopt_array($h2, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>10, CURLOPT_ENCODING=>'']); curl_multi_add_handle($mh, $h2);
do { $st = curl_multi_exec($mh, $act); while ($inf = curl_multi_info_read($mh)) echo 'info: result=', $inf['result'], ' code=', curl_getinfo($inf['handle'], CURLINFO_HTTP_CODE), ' len=', strlen((string)curl_multi_getcontent($inf['handle'])), "\n"; if ($act) curl_multi_select($mh, 1); } while ($act && $st == CURLM_OK);
echo 'php ', PHP_VERSION, ' mem ', ini_get('memory_limit'), "\n";
foreach (glob(__DIR__.'/cache/dep-*') as $f) echo basename($f), ' ', filesize($f), ' ', date('c', filemtime($f)), "\n";
