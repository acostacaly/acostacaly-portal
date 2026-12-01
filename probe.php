<?php
header('Content-Type: application/json; charset=utf-8');
if (($_GET['k'] ?? '') !== 'hoy16') { http_response_code(404); exit; }
$S = ['fifa.world','fifa.worldq.conmebol','fifa.friendly','conmebol.america','fifa.world.u17','fifa.world.u20','fifa.wwc','fifa.friendly.w','conmebol.america.femenino','fifa.wworld.u17','fifa.wworld.u20','fifa.worldq.conmebol.w','conmebol.sudamericano.sub20','conmebol.sudamericano.sub17','fifa.olympics','fifa.w.olympics','fifa.worldq','conmebol.copa_america_femenina','fifa.u17','fifa.u20'];
$mh = curl_multi_init(); $H = [];
foreach ($S as $s) foreach (['202610', '202611', '202612'] as $m) { $c = curl_init("https://site.api.espn.com/apis/site/v2/sports/soccer/$s/scoreboard?dates=$m"); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 15, CURLOPT_ENCODING => '']); curl_multi_add_handle($mh, $c); $H["$s|$m"] = $c; }
do { curl_multi_exec($mh, $run); curl_multi_select($mh); } while ($run);
$o = [];
foreach ($H as $k => $c) { [$s, $m] = explode('|', $k); $j = json_decode((string) curl_multi_getcontent($c), true); $code = curl_getinfo($c, CURLINFO_HTTP_CODE);
  $ev = $j['events'] ?? []; $col = [];
  foreach ($ev as $e) { $n = $e['name'] ?? ''; if (stripos($n, 'Colombia') !== false) $col[] = substr($e['date'], 0, 10) . ' ' . $n . ' ' . ($e['status']['type']['shortDetail'] ?? ''); }
  $o[$s][$m] = [$code, count($ev), $j['leagues'][0]['name'] ?? '', $col]; }
echo json_encode($o, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
