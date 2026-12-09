<?php
// Retirado en la versión 19: los partidos y las tablas se piden directo a ESPN desde el navegador de cada persona.
// El servidor no vuelve a consultar a ESPN (ESPN bloqueó la IP del hosting por exceso de consultas).
http_response_code(410);
header('Content-Type: application/json; charset=utf-8');
echo json_encode(['error' => 'Retirado: los datos deportivos se consultan desde la app.']);
