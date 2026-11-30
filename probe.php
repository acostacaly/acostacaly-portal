<?php
header('Content-Type: application/json; charset=utf-8');
if (($_GET['k'] ?? '') !== 'hoy10') { http_response_code(404); exit; }
$g = function ($u) { $c = curl_init($u); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_FOLLOWLOCATION => 1, CURLOPT_TIMEOUT => 15, CURLOPT_ENCODING => '', CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36']); $b = curl_exec($c); return [curl_getinfo($c, CURLINFO_HTTP_CODE), $b]; };
$o = [];
[$c, $b] = $g('https://www.netflix.com/tudum/top10/colombia');
$o['nf_len'] = strlen($b);
foreach (['data-uia="top10-table', 'top10-table', 'banner-title', 'showName', '"name":', 'title="', 'aria-label=', 'img src=', 'boxart', 'Semana del'] as $k) { $i = strpos($b, $k); $o['nf'][$k] = $i === false ? null : substr($b, max(0, $i - 150), 600); }
[$c, $b] = $g('https://open.spotify.com/oembed?url=' . urlencode('https://open.spotify.com/track/23XDZWXMOiRrm0qoKXCPbf'));
$o['sp'] = [$c, substr($b, 0, 500)];
[$c, $b] = $g('https://kworb.net/youtube/trending/co.html');
$o['yt_cols'] = substr($b, strpos($b, '<table'), 400);
echo json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
