<?php
/**
 * Versículo del día (Reina-Valera 1960) desde el servicio público de Bible Gateway, con enlace para leerlo en YouVersion.
 *   versiculo.php → {ref, texto, version, yv, bg, fecha}
 */
header('Content-Type: application/json; charset=utf-8');
date_default_timezone_set('America/Bogota');
// Nunca se guarda en el camino más allá de la medianoche de Colombia (antes, max-age fijo de 30 min).
$aMedianoche = strtotime('tomorrow') - time();
header('Cache-Control: public, max-age=' . max(60, min(1800, $aMedianoche)));
$DIR = __DIR__ . '/cache'; if (!is_dir($DIR)) @mkdir($DIR, 0755, true);
$hoy = date('Y-m-d'); $CF = "$DIR/votd-$hoy.json";
if (is_file($CF)) { readfile($CF); exit; }
$c = curl_init('https://www.biblegateway.com/votd/get/?format=json&version=RVR1960');
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_FOLLOWLOCATION => 1, CURLOPT_TIMEOUT => 10, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_USERAGENT => 'Mozilla/5.0 PortalHoy/1']);
$b = curl_exec($c); $j = json_decode((string) $b, true); $v = $j['votd'] ?? null;
if (!$v || empty($v['rawtext'])) {
    // Si falla, se repite el último guardado, pero por poco tiempo, para volver a intentar pronto.
    $prev = glob("$DIR/votd-*.json"); if ($prev) { rsort($prev); header('Cache-Control: public, max-age=120'); readfile($prev[0]); exit; }
    http_response_code(503); echo '{"error":"sin versiculo"}'; exit;
}
$t = fn($s) => trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags((string) $s), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
// Libro en inglés → código USFM (para el enlace a YouVersion, Reina-Valera 1960 = 149)
$U = ['Genesis'=>'GEN','Exodus'=>'EXO','Leviticus'=>'LEV','Numbers'=>'NUM','Deuteronomy'=>'DEU','Joshua'=>'JOS','Judges'=>'JDG','Ruth'=>'RUT','1 Samuel'=>'1SA','2 Samuel'=>'2SA','1 Kings'=>'1KI','2 Kings'=>'2KI','1 Chronicles'=>'1CH','2 Chronicles'=>'2CH','Ezra'=>'EZR','Nehemiah'=>'NEH','Esther'=>'EST','Job'=>'JOB','Psalm'=>'PSA','Psalms'=>'PSA','Proverbs'=>'PRO','Ecclesiastes'=>'ECC','Song of Songs'=>'SNG','Song of Solomon'=>'SNG','Isaiah'=>'ISA','Jeremiah'=>'JER','Lamentations'=>'LAM','Ezekiel'=>'EZK','Daniel'=>'DAN','Hosea'=>'HOS','Joel'=>'JOL','Amos'=>'AMO','Obadiah'=>'OBA','Jonah'=>'JON','Micah'=>'MIC','Nahum'=>'NAM','Habakkuk'=>'HAB','Zephaniah'=>'ZEP','Haggai'=>'HAG','Zechariah'=>'ZEC','Malachi'=>'MAL','Matthew'=>'MAT','Mark'=>'MRK','Luke'=>'LUK','John'=>'JHN','Acts'=>'ACT','Romans'=>'ROM','1 Corinthians'=>'1CO','2 Corinthians'=>'2CO','Galatians'=>'GAL','Ephesians'=>'EPH','Philippians'=>'PHP','Colossians'=>'COL','1 Thessalonians'=>'1TH','2 Thessalonians'=>'2TH','1 Timothy'=>'1TI','2 Timothy'=>'2TI','Titus'=>'TIT','Philemon'=>'PHM','Hebrews'=>'HEB','James'=>'JAS','1 Peter'=>'1PE','2 Peter'=>'2PE','1 John'=>'1JN','2 John'=>'2JN','3 John'=>'3JN','Jude'=>'JUD','Revelation'=>'REV'];
$yv = 'https://www.bible.com/es/verse-of-the-day';
if (preg_match('/^(.+?)\s+(\d+):([\d\-,]+)/', (string) ($v['reference'] ?? ''), $m) && isset($U[$m[1]])) $yv = "https://www.bible.com/es/bible/149/{$U[$m[1]]}.{$m[2]}.{$m[3]}.RVR1960";
// Si el pasaje termina a mitad de frase (coma, punto y coma), se cierra con puntos suspensivos.
$out = ['ref' => $t($v['display_ref'] ?? $v['reference']), 'texto' => preg_replace('/[,;:]+$/u', '…', $t($v['rawtext'])), 'version' => 'Reina-Valera 1960', 'yv' => $yv,
        'bg' => html_entity_decode((string) ($v['permalink'] ?? ''), ENT_QUOTES), 'fecha' => $hoy];
$js = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
@file_put_contents($CF, $js, LOCK_EX);
foreach (glob("$DIR/votd-*.json") as $f) if ($f !== $CF && filemtime($f) < time() - 7 * 86400) @unlink($f);
echo $js;
