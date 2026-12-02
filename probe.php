<?php
if (($_GET['k'] ?? '') !== '95c98a92a0be') { http_response_code(404); exit; }
header('Content-Type: text/plain');
$d = date('Ymd');
$tests = [
 ['https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard?dates='.$d, 'Mozilla/5.0 (portal Hoy)'],
 ['https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'],
 ['https://site.web.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard?dates='.$d, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'],
 ['https://site.api.espn.com/apis/v2/sports/soccer/eng.1/standings', 'Mozilla/5.0 (portal Hoy)'],
 ['https://www.espn.com/', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0'],
];
foreach ($tests as [$u, $ua]) { $h = curl_init($u); curl_setopt_array($h, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>10, CURLOPT_ENCODING=>'', CURLOPT_USERAGENT=>$ua, CURLOPT_HTTPHEADER=>['Accept: application/json']]);
 $b = (string)curl_exec($h); echo parse_url($u, PHP_URL_HOST), parse_url($u, PHP_URL_PATH), ' -> ', curl_getinfo($h, CURLINFO_HTTP_CODE), ' len ', strlen($b), ' ', substr(preg_replace('/\s+/', ' ', strip_tags($b)), 0, 160), "\n"; }
