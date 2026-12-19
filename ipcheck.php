<?php
// Temporal (v129): ¿REMOTE_ADDR es la IP del visitante o la de la CDN? No muestra ninguna IP, solo si coinciden.
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');
$r = $_SERVER['REMOTE_ADDR'] ?? '';
$cab = [];
foreach (['HTTP_X_FORWARDED_FOR', 'HTTP_X_REAL_IP', 'HTTP_CF_CONNECTING_IP', 'HTTP_TRUE_CLIENT_IP', 'HTTP_X_CLIENT_IP', 'HTTP_FORWARDED'] as $h) {
    if (!empty($_SERVER[$h])) { $primera = trim(explode(',', $_SERVER[$h])[0]); $cab[$h] = ['igual_a_remote' => $primera === $r, 'cantidad' => count(explode(',', $_SERVER[$h]))]; }
}
echo json_encode(['remote_es_privada' => !filter_var($r, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE), 'remote_huella' => substr(hash('sha256', $r . date('Y-m-d')), 0, 8), 'cabeceras' => $cab]);
