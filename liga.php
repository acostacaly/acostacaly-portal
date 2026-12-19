<?php
/**
 * Liga de los juegos de Hoy.: apodos, retos por enlace, ranking del día, fantasmas, torneo semanal y duelos en vivo.
 * Base de datos SQLite fuera de public_html (../hoy-datos/liga.sqlite), así nunca se puede descargar desde la web.
 * No guarda datos personales: solo un apodo y, si la persona quiere, su ciudad. La IP solo se usa (cifrada) para limitar abusos.
 */
declare(strict_types=1);
$T0 = microtime(true);   // para medir cuánto tarda el servidor en cada consulta (cabecera X-Liga-Ms)
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
date_default_timezone_set('America/Bogota');

function salir(array $d, int $code = 200): void { http_response_code($code); header('X-Liga-Ms: ' . round((microtime(true) - ($GLOBALS['T0'] ?? microtime(true))) * 1000, 1)); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function falla(string $msg, int $code = 400): void { salir(['error' => $msg], $code); }

/* ---------- Dónde vive la base ---------- */
$DIR = null;
foreach ([dirname(__DIR__) . '/hoy-datos', __DIR__ . '/cache/liga'] as $d) {
    if (!is_dir($d)) @mkdir($d, 0750, true);
    if (is_dir($d) && is_writable($d)) { $DIR = $d; break; }
}
if (!$DIR) falla('sin almacenamiento', 503);
if (str_starts_with($DIR, __DIR__) && !is_file("$DIR/.htaccess")) @file_put_contents("$DIR/.htaccess", "Require all denied\n");
$SECRETO = @file_get_contents("$DIR/secreto.txt");
if (!$SECRETO) { $SECRETO = bin2hex(random_bytes(32)); @file_put_contents("$DIR/secreto.txt", $SECRETO); @chmod("$DIR/secreto.txt", 0600); }

try {
    $db = new PDO('sqlite:' . "$DIR/liga.sqlite", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $db->exec('PRAGMA busy_timeout = 4000'); $db->exec('PRAGMA synchronous = NORMAL');
} catch (Throwable $e) { falla('sin base de datos', 503); }
$ESQUEMA = <<<SQL
CREATE TABLE IF NOT EXISTS jugadores(id INTEGER PRIMARY KEY, apodo TEXT NOT NULL, clave TEXT NOT NULL UNIQUE, ciudad TEXT NOT NULL DEFAULT '', token TEXT NOT NULL, creado INTEGER, visto INTEGER, cambios INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS partidas(id INTEGER PRIMARY KEY, jugador INTEGER NOT NULL, juego TEXT NOT NULL, modo TEXT NOT NULL, fecha TEXT NOT NULL, semana TEXT NOT NULL, semilla INTEGER NOT NULL, nivel TEXT NOT NULL DEFAULT '', valor INTEGER NOT NULL, info TEXT, curva TEXT, reto TEXT, creado INTEGER);
CREATE UNIQUE INDEX IF NOT EXISTS p_dia ON partidas(jugador, juego, fecha) WHERE modo = 'dia';
CREATE INDEX IF NOT EXISTS p_rank ON partidas(juego, fecha, modo, valor);
CREATE INDEX IF NOT EXISTS p_sem ON partidas(semana, modo);
CREATE INDEX IF NOT EXISTS p_reto ON partidas(reto, jugador);
CREATE TABLE IF NOT EXISTS retos(codigo TEXT PRIMARY KEY, juego TEXT NOT NULL, semilla INTEGER NOT NULL, nivel TEXT NOT NULL DEFAULT '', autor INTEGER NOT NULL, partida INTEGER NOT NULL, creado INTEGER);
CREATE TABLE IF NOT EXISTS limites(clave TEXT PRIMARY KEY, desde INTEGER, n INTEGER);
CREATE TABLE IF NOT EXISTS premios(jugador INTEGER NOT NULL, semana TEXT NOT NULL, puesto INTEGER, medalla TEXT, xp INTEGER, puntos INTEGER, cobrado INTEGER DEFAULT 0, PRIMARY KEY(jugador, semana));
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS salas(codigo TEXT PRIMARY KEY, juego TEXT NOT NULL, publica INTEGER DEFAULT 0, j1 INTEGER, j2 INTEGER, v1 INTEGER, v2 INTEGER, inicia INTEGER, turno INTEGER, tablero TEXT, ultima INTEGER DEFAULT -1, ganador INTEGER, motivo TEXT, linea TEXT, movidas INTEGER DEFAULT 0, sig TEXT, desde INTEGER, actualizado INTEGER, creado INTEGER);
CREATE INDEX IF NOT EXISTS s_pub ON salas(publica, j2, creado);
CREATE TABLE IF NOT EXISTS ajpartidas(codigo TEXT PRIMARY KEY, publica INTEGER DEFAULT 0, ritmo TEXT NOT NULL, j1 INTEGER, j2 INTEGER, blancas INTEGER, color1 TEXT, fen TEXT NOT NULL, jugadas TEXT NOT NULL DEFAULT '', claves TEXT NOT NULL DEFAULT '', rb INTEGER, rn INTEGER, desde INTEGER, inicio INTEGER, ganador TEXT, motivo TEXT, tablas TEXT NOT NULL DEFAULT '', v1 INTEGER, v2 INTEGER, sig TEXT, ver INTEGER DEFAULT 1, creado INTEGER, actualizado INTEGER);
CREATE INDEX IF NOT EXISTS aj_pub ON ajpartidas(publica, ritmo, j2, creado);
SQL;
// Las tablas se crean una sola vez: una marca con la huella del esquema evita repetirlo en cada consulta
// (los duelos en vivo consultan cada medio segundo). Si alguien cambia el esquema de arriba, la huella cambia y se vuelve a aplicar.
$MARCA = "$DIR/esquema-" . substr(md5($ESQUEMA), 0, 12) . '.ok';
if (!is_file($MARCA)) {
    try { $db->exec('PRAGMA journal_mode = WAL'); $db->exec($ESQUEMA); @touch($MARCA); } catch (Throwable $e) { falla('sin base de datos', 503); }
}

/* ---------- Utilidades ---------- */
$AHORA = time();
$IP = hash_hmac('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? ''), $SECRETO);
$IN = $_SERVER['REQUEST_METHOD'] === 'POST' ? (json_decode((string) file_get_contents('php://input', false, null, 0, 65536), true) ?: []) : $_GET;
$A = (string) ($_GET['a'] ?? $IN['a'] ?? '');
function q(string $sql, array $p = []): PDOStatement { global $db; $s = $db->prepare($sql); $s->execute($p); return $s; }
function uno(string $sql, array $p = []) { return q($sql, $p)->fetch() ?: null; }
function todos(string $sql, array $p = []): array { return q($sql, $p)->fetchAll(); }
function hoyF(int $t = 0): string { return date('Y-m-d', $t ?: time()); }
function semanaDe(string $f): string { $d = new DateTime($f); $w = (int) $d->format('w'); if ($w) $d->modify("-$w days"); return $d->format('Y-m-d'); }   // la semana va de domingo a sábado
function limite(string $k, int $max, int $seg): void {
    global $AHORA; $r = uno('SELECT desde, n FROM limites WHERE clave = ?', [$k]);
    if (!$r || $AHORA - (int) $r['desde'] >= $seg) { q('INSERT OR REPLACE INTO limites(clave, desde, n) VALUES(?, ?, 1)', [$k, $AHORA]); return; }
    if ((int) $r['n'] >= $max) falla('Vas muy rápido. Espera un momento y vuelve a intentarlo.', 429);
    q('UPDATE limites SET n = n + 1 WHERE clave = ?', [$k]);
}
// Código libre para una sala nueva: corto para que se pueda dictar. Si ya existe y esa sala terminó hace más de un día, se reutiliza.
function codigoLibre(string $tabla, int $n = 4): string {
    global $AHORA;
    for ($i = 0; $i < 40; $i++) {
        $c = codigo($i < 30 ? $n : $n + 1); $x = uno("SELECT ganador, actualizado FROM $tabla WHERE codigo = ?", [$c]);
        if (!$x) return $c;
        if ($x['ganador'] !== null && $AHORA - (int) $x['actualizado'] > 86400) { q("DELETE FROM $tabla WHERE codigo = ?", [$c]); return $c; }
    }
    return codigo($n + 2);
}
function codigo(int $n = 6): string { $a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; $s = ''; for ($i = 0; $i < $n; $i++) $s .= $a[random_int(0, strlen($a) - 1)]; return $s; }
function int_($v, int $min, int $max): int { if (!is_numeric($v)) falla('dato inválido'); $v = (int) $v; if ($v < $min || $v > $max) falla('dato fuera de rango'); return $v; }

/* ---------- Apodos ---------- */
const CIUDADES = ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Cúcuta', 'Bucaramanga', 'Pereira', 'Manizales', 'Armenia', 'Ibagué', 'Santa Marta',
    'Villavicencio', 'Pasto', 'Montería', 'Neiva', 'Valledupar', 'Popayán', 'Sincelejo', 'Tunja', 'Riohacha', 'Quibdó', 'Florencia', 'Yopal', 'Leticia', 'San Andrés',
    'Caucasia', 'Apartadó', 'Rionegro', 'Envigado', 'Bello', 'Itagüí', 'Soacha', 'Zipaquirá', 'Girardot', 'Fusagasugá', 'Palmira', 'Tuluá', 'Buenaventura',
    'Buga', 'Cartago', 'Barrancabermeja', 'Sogamoso', 'Duitama', 'Ocaña', 'Magangué', 'Turbo', 'La Tebaida', 'Calarcá', 'Dosquebradas', 'Santa Rosa de Cabal',
    'Chía', 'Facatativá', 'Mosquera', 'Madrid', 'Funza', 'Soledad', 'Malambo', 'Ciénaga', 'Maicao', 'Aguachica', 'Lorica', 'Cereté', 'Sahagún', 'Arauca',
    'Mocoa', 'San José del Guaviare', 'Puerto Carreño', 'Inírida', 'Mitú', 'Pitalito', 'Garzón', 'Ipiales', 'Tumaco', 'Espinal', 'Honda', 'Girón', 'Floridablanca',
    'Piedecuesta', 'Pamplona', 'Otra ciudad'];
function normal(string $s): string {
    $s = mb_strtolower($s, 'UTF-8');
    $s = strtr($s, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n', '0' => 'o', '1' => 'i', '3' => 'e', '4' => 'a', '5' => 's', '7' => 't', '8' => 'b', '@' => 'a', '$' => 's', '|' => 'i', '!' => 'i']);
    $s = preg_replace('/[^a-z]/', '', $s);
    return preg_replace('/(.)\1+/', '$1', $s);   // "puuuta" cuenta como "puta"
}
function apodoMalo(string $s): bool {
    $n = normal($s);
    $malas = ['puta', 'puto', 'mierd', 'verga', 'malparid', 'gonor', 'hijuep', 'hijodep', 'hpta', 'marica', 'maric', 'pirob', 'culo', 'pola', 'pene', 'vagin', 'pendej',
        'cabron', 'joto', 'zora', 'pera', 'sexo', 'sexi', 'porn', 'xx', 'nazi', 'hitler', 'violad', 'violar', 'panoch', 'chocha', 'cuca', 'mamag', 'mamon', 'mamaver', 'carechimb',
        'carever', 'ijuep', 'gueva', 'webon', 'huevon', 'guevon', 'imbecil', 'retrasad', 'idiot', 'estupid', 'teta', 'chupa', 'fuck', 'shit', 'bitch', 'dick', 'cock', 'pusy',
        'niger', 'cunt', 'whore', 'slut', 'ashole', 'droga', 'narco', 'sicari', 'paraco', 'guerila', 'terror', 'admin', 'moderad', 'acostacaly', 'claude', 'anthropic', 'soporte', 'oficial'];
    // Palabras sanas que contienen pedazos de la lista.
    $sanas = ['espera', 'opera', 'superar', 'calculo', 'vinculo', 'circulo', 'articulo', 'vehiculo', 'cucaracha', 'polar', 'napol', 'apolo', 'polaco', 'zoraida', 'tetra',
        'penelop', 'diputa', 'computa', 'reputa', 'imputa', 'disputa', 'computo'];
    foreach ($malas as $m) {
        if (!str_contains($n, $m)) continue;
        $limpio = $n; foreach ($sanas as $s2) $limpio = str_replace($s2, '', $limpio);
        if (str_contains($limpio, $m)) return true;
    }
    return false;
}
function yo(bool $obligatorio = true): ?array {
    global $IN, $AHORA;
    $id = (int) ($IN['id'] ?? 0); $tk = (string) ($IN['token'] ?? '');
    if (!$id || strlen($tk) !== 32) { if ($obligatorio) falla('Primero elige tu apodo.', 401); return null; }
    $j = uno('SELECT * FROM jugadores WHERE id = ?', [$id]);
    if (!$j || !hash_equals($j['token'], hash('sha256', $tk))) { if ($obligatorio) falla('Tu apodo no se reconoce en este teléfono. Elige uno de nuevo.', 401); return null; }
    if ($AHORA - (int) $j['visto'] > 300) q('UPDATE jugadores SET visto = ? WHERE id = ?', [$AHORA, $id]);
    return $j;
}
function medallasDe(array $ids): array {
    if (!$ids) return [];
    $o = []; $ph = implode(',', array_fill(0, count($ids), '?'));
    foreach (todos("SELECT jugador, medalla, COUNT(*) n FROM premios WHERE jugador IN ($ph) GROUP BY jugador, medalla", array_values($ids)) as $r) $o[$r['jugador']][$r['medalla']] = (int) $r['n'];
    return $o;
}

/* ---------- v130: protección del portal con los duelos en vivo ----------
   Cada duelo consulta al servidor más o menos 1,5 veces por segundo, y comparte los procesos PHP con las noticias.
   Para que unos duelos de más nunca tumben el portal: tope de duelos activos a la vez (DUELOS_MAX) y un interruptor
   para apagarlos sin publicar código (crear el archivo vacío ../hoy-config/duelos-apagados). Solo frena partidas nuevas:
   las que van en curso terminan normal. */
const DUELOS_MAX = 60;
function cupoDuelos(): void {
    global $AHORA;
    if (is_file(dirname(__DIR__) . '/hoy-config/duelos-apagados')) falla('Los duelos en vivo están en pausa por mantenimiento. Vuelve en un rato.', 503);
    $hace = $AHORA - 60;
    $n = (int) (uno('SELECT COUNT(*) n FROM salas WHERE ganador IS NULL AND (v1 > ? OR v2 > ?)', [$hace, $hace])['n'] ?? 0)
       + (int) (uno('SELECT COUNT(*) n FROM ajpartidas WHERE ganador IS NULL AND (v1 > ? OR v2 > ?)', [$hace, $hace])['n'] ?? 0);
    if ($n >= DUELOS_MAX) falla('Hay muchos duelos en vivo ahora mismo. Prueba en unos minutos.', 503);
}

/* ---------- Reglas de cada juego: cómo se calcula el puntaje y qué es imposible ---------- */
// menor = true: gana el número más bajo (tiempo); false: gana el más alto (puntos).
const JUEGOS = ['bloques' => false, 'sudoku' => true, 'acueducto' => true, 'fruteria' => true, 'palabra' => true];
function semillaDia(string $juego, string $f): int {
    $b = (int) str_replace('-', '', $f);
    return match ($juego) { 'sudoku' => $b * 7 + 3, 'acueducto' => $b * 13 + 5, 'fruteria' => $b * 7 + 3, 'palabra' => $b * 13 + 1, default => 0 };
}
function valorDe(string $juego, array $i, int $trans): int {
    $t = (int) ($i['t'] ?? -1);
    $tiempo = function (int $min) use ($t, $trans) { if ($t < $min) falla('Partida demasiado rápida para contar.', 422); if ($t > $trans + 8) falla('El tiempo de la partida no cuadra.', 422); };
    switch ($juego) {
        case 'bloques':
            $p = int_($i['pts'] ?? -1, 0, 500000);
            if ($p > 30 * max(1, $trans) + 80) falla('Puntaje imposible para el tiempo jugado.', 422);
            return $p;
        case 'sudoku':
            $tiempo(25); if (!empty($i['sl'])) falla('Sin vidas la partida no entra al ranking.', 422);
            return $t + 30 * (int_($i['err'] ?? 0, 0, 3) + int_($i['pistas'] ?? 0, 0, 3));
        case 'acueducto':
            $tiempo(4); return $t + 20 * int_($i['pistas'] ?? 0, 0, 3);
        case 'fruteria':
            $tiempo(5); return $t + 8 * int_($i['desh'] ?? 0, 0, 999) + (empty($i['can']) ? 0 : 30);
        case 'palabra':
            // Enredo, antes Revuelto (v110): cinco palabras; gana el menor tiempo y cada pista suma 10 s.
            if (isset($i['pal'])) { if (int_($i['pal'], 0, 9) !== 5) falla('La partida no está completa.', 422); $tiempo(8); return $t + 10 * int_($i['pistas'] ?? 0, 0, 40); }
            $n = int_($i['intentos'] ?? 0, 1, 6); $tiempo(2 * $n);   // la Palabra vieja (versiones guardadas en el teléfono)
            return (!empty($i['ok']) ? $n * 1000 : 7000) + min($t, 999);
    }
    falla('juego desconocido');
}
// Ficha de inicio firmada: prueba cuándo empezó la partida sin guardar nada en el servidor.
function firmar(string $juego, int $semilla, int $t): string { global $SECRETO; return "$juego.$semilla.$t." . substr(hash_hmac('sha256', "$juego|$semilla|$t", $SECRETO), 0, 20); }
function leerFicha(string $tk, string $juego, int $semilla): int {
    global $AHORA; $p = explode('.', $tk);
    if (count($p) !== 4 || $p[0] !== $juego || (int) $p[1] !== $semilla || !hash_equals(firmar($juego, $semilla, (int) $p[2]), $tk)) falla('La partida no tiene un inicio válido.', 422);
    $t = (int) $p[2]; if ($t > $AHORA + 5 || $AHORA - $t > 3 * 86400) falla('La partida es muy vieja para contar.', 422);
    return $t;
}
function curva($c): ?string {
    if (!is_array($c)) return null; $o = []; $prev = -1;
    foreach (array_slice($c, 0, 400) as $p) { if (!is_array($p) || count($p) < 2 || !is_numeric($p[0]) || !is_numeric($p[1])) continue; $t = round((float) $p[0], 1); if ($t < $prev) continue; $prev = $t; $o[] = [$t, (float) $p[1]]; }
    return $o ? json_encode($o) : null;
}
function infoPublica(array $i): string {
    $ok = []; foreach (['t', 'pts', 'err', 'pistas', 'mov', 'desh', 'can', 'intentos', 'ok', 'pal', 'lin', 'mc', 'pz', 'max', 'filas'] as $k) if (isset($i[$k])) $ok[$k] = $i[$k];
    if (isset($ok['filas'])) $ok['filas'] = array_slice(array_map(fn($f) => preg_replace('/[^van]/', '', (string) $f), (array) $ok['filas']), 0, 6);   // solo colores, nunca las letras
    return json_encode($ok, JSON_UNESCAPED_UNICODE);
}
function filaPublica(array $r, array $med = []): array {
    return ['apodo' => $r['apodo'], 'ciudad' => $r['ciudad'], 'valor' => (int) $r['valor'], 'info' => json_decode($r['info'] ?? '{}', true), 'jid' => (int) $r['jugador'], 'med' => $med[$r['jugador']] ?? null];
}
function posicion(string $juego, string $fecha, int $valor, string $ciudad = ''): array {
    $menor = JUEGOS[$juego]; $op = $menor ? '<' : '>';
    $w = "p.juego = ? AND p.fecha = ? AND p.modo = 'dia'"; $p = [$juego, $fecha];
    if ($ciudad !== '') { $w .= ' AND j.ciudad = ?'; $p[] = $ciudad; }
    $tot = (int) uno("SELECT COUNT(*) n FROM partidas p JOIN jugadores j ON j.id = p.jugador WHERE $w", $p)['n'];
    $mej = (int) uno("SELECT COUNT(*) n FROM partidas p JOIN jugadores j ON j.id = p.jugador WHERE $w AND p.valor $op ?", [...$p, $valor])['n'];
    return [$mej + 1, $tot];
}

/* ---------- Torneo semanal: puntos por cada partida del día según el puesto ---------- */
function tablaSemana(string $sem, string $ciudad = ''): array {
    $fin = (new DateTime($sem))->modify('+6 days')->format('Y-m-d');
    $rows = todos("SELECT p.jugador, p.juego, p.fecha, p.valor, j.apodo, j.ciudad FROM partidas p JOIN jugadores j ON j.id = p.jugador WHERE p.modo = 'dia' AND p.fecha BETWEEN ? AND ?", [$sem, $fin]);
    $g = []; foreach ($rows as $r) $g[$r['juego'] . '|' . $r['fecha']][] = $r;
    $pts = []; $info = [];
    foreach ($g as $k => $lista) {
        $menor = JUEGOS[explode('|', $k)[0]] ?? true;
        usort($lista, fn($a, $b) => $menor ? $a['valor'] <=> $b['valor'] : $b['valor'] <=> $a['valor']);
        $n = count($lista); $pos = 0; $ant = null;
        foreach ($lista as $i => $r) {
            if ($ant === null || $r['valor'] !== $ant) $pos = $i; $ant = $r['valor'];
            // Cada partida da entre 10 y 50 puntos: 50 al primero, 10 al último; jugar siempre suma.
            $p = $n > 1 ? (int) round(10 + 40 * (1 - $pos / ($n - 1))) : 50;
            $pts[$r['jugador']] = ($pts[$r['jugador']] ?? 0) + $p;
            $info[$r['jugador']] = ['apodo' => $r['apodo'], 'ciudad' => $r['ciudad'], 'partidas' => ($info[$r['jugador']]['partidas'] ?? 0) + 1];
        }
    }
    $o = []; foreach ($pts as $jid => $p) if ($ciudad === '' || $info[$jid]['ciudad'] === $ciudad) $o[] = ['jid' => (int) $jid, 'puntos' => $p] + $info[$jid];
    usort($o, fn($a, $b) => $b['puntos'] <=> $a['puntos'] ?: $b['partidas'] <=> $a['partidas'] ?: strcmp($a['apodo'], $b['apodo']));
    return $o;
}
// Al empezar una semana se reparten los premios de la anterior (una sola vez).
function cerrarSemanas(): void {
    $ant = (new DateTime(semanaDe(hoyF())))->modify('-7 days')->format('Y-m-d');
    $hecho = uno("SELECT v FROM meta WHERE k = 'premiada'");
    if ($hecho && $hecho['v'] >= $ant) return;
    global $db; $db->beginTransaction();
    try {
        $t = tablaSemana($ant);
        foreach (array_slice($t, 0, 10) as $i => $r) {
            [$med, $xp] = $i === 0 ? ['oro', 500] : ($i < 3 ? ['plata', 300] : ['bronce', 150]);
            q('INSERT OR IGNORE INTO premios(jugador, semana, puesto, medalla, xp, puntos) VALUES(?,?,?,?,?,?)', [$r['jid'], $ant, $i + 1, $med, $xp, $r['puntos']]);
        }
        q("INSERT OR REPLACE INTO meta(k, v) VALUES('premiada', ?)", [$ant]);
        $db->commit();
    } catch (Throwable $e) { $db->rollBack(); }
}

/* ---------- Conecta 4 en vivo ---------- */
const C4C = 7, C4F = 6, TURNO_SEG = 45, ESPERA_SEG = 600;
function c4Linea(array $g, int $p): ?array {
    foreach ([[0, 1], [1, 0], [1, 1], [1, -1]] as [$dr, $dc]) for ($r = 0; $r < C4F; $r++) for ($c = 0; $c < C4C; $c++) {
        $cs = []; for ($k = 0; $k < 4; $k++) { $y = $r + $dr * $k; $x = $c + $dc * $k; if ($y < 0 || $y >= C4F || $x < 0 || $x >= C4C || $g[$y * C4C + $x] !== $p) { $cs = null; break; } $cs[] = $y * C4C + $x; }
        if ($cs) return $cs;
    }
    return null;
}
// Huella del estado de la sala: si el teléfono ya la tiene, la consulta responde corto.
function salaVer(array $s): string { return $s['movidas'] . '.' . ($s['j2'] ? 1 : 0) . '.' . ($s['ganador'] ?? 'x') . '.' . ($s['sig'] ?? ''); }
function salaVista(array $s, int $yo, bool $corta = false): array {
    global $AHORA;
    if ($corta) return ['codigo' => $s['codigo'], 'n' => salaVer($s), 'igual' => 1, 'turno' => (int) $s['turno'], 'quedan' => $s['j2'] && $s['ganador'] === null ? max(0, TURNO_SEG - ($AHORA - (int) $s['desde'])) : null];
    return salaVistaLarga($s, $yo);
}
function salaVistaLarga(array $s, int $yo): array {
    global $AHORA; $soy = (int) $s['j1'] === $yo ? 1 : ((int) $s['j2'] === $yo ? 2 : 0);
    $riv = $soy === 1 ? $s['j2'] : $s['j1']; $rj = $riv ? uno('SELECT apodo, ciudad FROM jugadores WHERE id = ?', [$riv]) : null;
    $estado = $s['ganador'] !== null ? 'fin' : ($s['j2'] ? 'juego' : 'espera');
    return ['codigo' => $s['codigo'], 'estado' => $estado, 'soy' => $soy, 'rival' => $rj, 'tablero' => json_decode($s['tablero'], true), 'turno' => (int) $s['turno'],
        'ultima' => (int) $s['ultima'], 'ganador' => $s['ganador'] === null ? null : (int) $s['ganador'], 'motivo' => $s['motivo'], 'linea' => $s['linea'] ? json_decode($s['linea'], true) : null,
        'quedan' => $estado === 'juego' ? max(0, TURNO_SEG - ($AHORA - (int) $s['desde'])) : null, 'sig' => $s['sig'], 'publica' => (int) $s['publica'], 'movidas' => (int) $s['movidas'], 'n' => salaVer($s)];
}
// Revisa tiempos: turno vencido o rival que dejó de responder pierde; sala vacía por mucho tiempo se cierra.
function salaVencida(array $s): array {
    global $AHORA;
    if ($s['ganador'] !== null) return $s;
    if (!$s['j2'] && $AHORA - (int) $s['creado'] > ESPERA_SEG) { q("UPDATE salas SET ganador = 0, motivo = 'nadie' WHERE codigo = ?", [$s['codigo']]); return uno('SELECT * FROM salas WHERE codigo = ?', [$s['codigo']]); }
    if ($s['j2']) {
        $t = (int) $s['turno']; $quien = $t === 1 ? 'v1' : 'v2'; $otro = $t === 1 ? 2 : 1;
        if ($AHORA - (int) $s['desde'] > TURNO_SEG + 3) { q("UPDATE salas SET ganador = ?, motivo = 'tiempo', actualizado = ? WHERE codigo = ?", [$otro, $AHORA, $s['codigo']]); return uno('SELECT * FROM salas WHERE codigo = ?', [$s['codigo']]); }
        foreach ([1, 2] as $k) if ($AHORA - (int) $s['v' . $k] > 25) { q("UPDATE salas SET ganador = ?, motivo = 'salio', actualizado = ? WHERE codigo = ?", [3 - $k, $AHORA, $s['codigo']]); return uno('SELECT * FROM salas WHERE codigo = ?', [$s['codigo']]); }
    }
    return $s;
}
function nuevaSala(int $j1, int $publica): string {
    global $AHORA; $c = codigoLibre('salas');
    q('INSERT INTO salas(codigo, juego, publica, j1, v1, turno, tablero, desde, actualizado, creado) VALUES(?, ?, ?, ?, ?, 1, ?, ?, ?, ?)', [$c, 'c4', $publica, $j1, $AHORA, json_encode(array_fill(0, C4C * C4F, 0)), $AHORA, $AHORA, $AHORA]);
    return $c;
}
function entrarSala(array $s, int $j2): void {
    global $AHORA; $inicia = random_int(1, 2);   // quién arranca se sortea
    q('UPDATE salas SET j2 = ?, v2 = ?, v1 = ?, inicia = ?, turno = ?, desde = ?, actualizado = ? WHERE codigo = ? AND j2 IS NULL', [$j2, $AHORA, $AHORA, $inicia, $inicia, $AHORA, $AHORA, $s['codigo']]);
}


/* ---------- Ajedrez en vivo ----------
   Las reglas están en lib/ajedrez.php y se cargan solo cuando se juega ajedrez. El servidor guarda la posición,
   las jugadas y los dos relojes (en milisegundos); el teléfono solo pinta lo que el servidor confirma. */
const AJ_RITMOS = ['5+0' => [300000, 0], '10+0' => [600000, 0], '15+10' => [900000, 10000]];
const AJ_PRIMERA = 30, AJ_SALIO = 40, AJ_ESPERA = 600, AJ_LAG = 300;
function ajMs(): int { return (int) round(microtime(true) * 1000); }
function ajReglas(): void { if (!function_exists('ajLeer')) { define('HOY_LIGA', 1); require __DIR__ . '/lib/ajedrez.php'; } }
function ajCod(): string { global $IN; return strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) ($IN['c'] ?? ''))); }
function ajFila(string $c): ?array { return uno('SELECT * FROM ajpartidas WHERE codigo = ?', [$c]); }
function ajColorDe(array $p, int $yo): string { return !$p['j2'] ? ((int) $p['j1'] === $yo ? 'w' : '') : ((int) $p['blancas'] === $yo ? 'w' : (((int) $p['j1'] === $yo || (int) $p['j2'] === $yo) ? 'b' : '')); }
function ajMovidas(array $p): int { return $p['jugadas'] === '' ? 0 : substr_count($p['jugadas'], ' ') + 1; }
// Cuánto le queda a cada uno en este momento (el reloj del que mueve corre desde 'desde'; antes de la primera jugada de cada uno no corre).
function ajRelojes(array $p, int $ahora): array {
    $rb = (int) $p['rb']; $rn = (int) $p['rn'];
    if ($p['ganador'] === null && $p['j2'] && ajMovidas($p) >= 2) { $turno = ajMovidas($p) % 2 ? 'b' : 'w'; $gast = max(0, $ahora - (int) $p['desde']); if ($turno === 'w') $rb -= $gast; else $rn -= $gast; }
    return [max(0, $rb), max(0, $rn)];
}
function ajTerminar(array $p, string $gan, string $motivo): array {
    global $AHORA; $ms = ajMs(); [$rb, $rn] = ajRelojes($p, $ms);
    q('UPDATE ajpartidas SET ganador = ?, motivo = ?, rb = ?, rn = ?, tablas = \'\', ver = ver + 1, actualizado = ? WHERE codigo = ? AND ganador IS NULL', [$gan, $motivo, $rb, $rn, $AHORA, $p['codigo']]);
    return ajFila($p['codigo']);
}
// Gana el otro, salvo que con lo que le queda no pueda dar mate: entonces son tablas (regla oficial para el tiempo).
function ajPierde(array $p, string $quien, string $motivo): array {
    ajReglas(); $e = ajLeer($p['fen']); $otro = $quien === 'w' ? 'b' : 'w';
    return ajTerminar($p, ajPuedeGanar($e['t'], $otro) ? $otro : '=', ajPuedeGanar($e['t'], $otro) ? $motivo : $motivo . '_tablas');
}
// Revisa los tiempos: reloj en cero, primera jugada que no llega, alguien que se desconectó o sala sin rival.
function ajVencida(array $p): array {
    global $AHORA;
    if ($p['ganador'] !== null) return $p;
    if (!$p['j2']) { if ($AHORA - (int) $p['creado'] > AJ_ESPERA) return ajTerminar($p, 'x', 'nadie'); return $p; }
    $mov = ajMovidas($p); $ms = ajMs(); $turno = $mov % 2 ? 'b' : 'w';
    if ($mov < 2) { if ($ms - (int) $p['desde'] > AJ_PRIMERA * 1000) return ajTerminar($p, 'x', 'anulada'); }
    else { [$rb, $rn] = ajRelojes($p, $ms); if (($turno === 'w' ? $rb : $rn) <= 0) return ajPierde($p, $turno, 'tiempo'); }
    foreach ([1, 2] as $k) if ($AHORA - (int) $p['v' . $k] > AJ_SALIO) {
        $quien = ((int) $p['j' . $k] === (int) $p['blancas']) ? 'w' : 'b';
        return $mov < 2 ? ajTerminar($p, 'x', 'anulada') : ajPierde($p, $quien, 'salio');
    }
    return $p;
}
function ajVista(array $p, int $yo, bool $corta = false): array {
    $ms = ajMs(); [$rb, $rn] = ajRelojes($p, $ms); $mov = ajMovidas($p);
    $estado = $p['ganador'] !== null ? 'fin' : ($p['j2'] ? 'juego' : 'espera');
    $o = ['codigo' => $p['codigo'], 'n' => (int) $p['ver'], 'estado' => $estado, 'rb' => $rb, 'rn' => $rn, 'turno' => $mov % 2 ? 'b' : 'w',
        'corre' => $estado === 'juego' && $mov >= 2, 'primera' => $estado === 'juego' && $mov < 2 ? max(0, AJ_PRIMERA - intdiv($ms - (int) $p['desde'], 1000)) : null, 'tablas' => $p['tablas'], 'sig' => $p['sig']];
    if ($corta) return $o + ['igual' => 1];
    $riv = (int) $p['j1'] === $yo ? $p['j2'] : $p['j1']; $rj = $riv ? uno('SELECT apodo, ciudad FROM jugadores WHERE id = ?', [$riv]) : null;
    return $o + ['soy' => ajColorDe($p, $yo), 'rival' => $rj, 'fen' => $p['fen'], 'jugadas' => $p['jugadas'] === '' ? [] : explode(' ', $p['jugadas']),
        'ritmo' => $p['ritmo'], 'ganador' => $p['ganador'], 'motivo' => $p['motivo'], 'publica' => (int) $p['publica']];
}
function ajNueva(int $j1, int $publica, string $ritmo, string $color1 = ''): string {
    global $AHORA; ajReglas(); $c = codigoLibre('ajpartidas'); [$base] = AJ_RITMOS[$ritmo];
    q('INSERT INTO ajpartidas(codigo, publica, ritmo, j1, color1, fen, rb, rn, v1, desde, creado, actualizado) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [$c, $publica, $ritmo, $j1, $color1, AJ_INICIO, $base, $base, $AHORA, ajMs(), $AHORA, $AHORA]);
    return $c;
}
// Entra el segundo jugador: los colores se sortean (en la revancha se invierten) y arranca el conteo de la primera jugada.
function ajEntrar(array $p, int $j2): void {
    global $AHORA; ajReglas();
    $blancas = $p['color1'] === 'w' ? (int) $p['j1'] : ($p['color1'] === 'b' ? $j2 : (random_int(0, 1) ? (int) $p['j1'] : $j2));
    q('UPDATE ajpartidas SET j2 = ?, v2 = ?, v1 = ?, blancas = ?, desde = ?, claves = ?, ver = ver + 1, actualizado = ? WHERE codigo = ? AND j2 IS NULL',
        [$j2, $AHORA, $AHORA, $blancas, ajMs(), ajClave(ajLeer(AJ_INICIO)), $AHORA, $p['codigo']]);
}
function ajRitmo(): string { global $IN; $r = (string) ($IN['ritmo'] ?? '10+0'); if (!isset(AJ_RITMOS[$r])) falla('Ritmo no válido.'); return $r; }

/* =========================================================
   Acciones
   ========================================================= */
switch ($A) {
case 'ping':
    salir(['ok' => true, 'hoy' => hoyF(), 'semana' => semanaDe(hoyF())]);

case 'ciudades':
    salir(['ciudades' => CIUDADES]);

case 'apodo': {   // crear o cambiar apodo
    limite('apodo:' . $IP, 30, 600);   // holgado: en datos móviles mucha gente comparte la misma IP
    $ap = trim(preg_replace('/\s+/u', ' ', (string) ($IN['apodo'] ?? '')));
    $ci = (string) ($IN['ciudad'] ?? ''); if ($ci !== '' && !in_array($ci, CIUDADES, true)) falla('Elige una ciudad de la lista.');
    if (mb_strlen($ap) < 3 || mb_strlen($ap) > 16) falla('El apodo debe tener entre 3 y 16 letras.');
    if (!preg_match('/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u', $ap) || preg_match_all('/\p{L}/u', $ap) < 2) falla('Usa letras y números, sin símbolos raros.');
    if (apodoMalo($ap)) falla('Ese apodo no se puede usar. Prueba con otro.');
    $clave = normal($ap) . '|' . mb_strtolower(preg_replace('/[^\p{L}\p{N}]/u', '', $ap));
    $j = yo(false);
    $otro = uno('SELECT id FROM jugadores WHERE clave = ?', [$clave]);
    if ($otro && (!$j || (int) $otro['id'] !== (int) $j['id'])) falla('Ese apodo ya lo tiene alguien. Prueba con otro.', 409);
    if ($j) {
        if ((int) $j['cambios'] >= 5 && $j['apodo'] !== $ap) falla('Ya cambiaste el apodo varias veces.', 429);
        q('UPDATE jugadores SET apodo = ?, clave = ?, ciudad = ?, cambios = cambios + ? WHERE id = ?', [$ap, $clave, $ci, $j['apodo'] !== $ap ? 1 : 0, $j['id']]);
        salir(['id' => (int) $j['id'], 'apodo' => $ap, 'ciudad' => $ci]);
    }
    limite('apodo-nuevo:' . $IP, 40, 3600);
    $tk = bin2hex(random_bytes(16));
    q('INSERT INTO jugadores(apodo, clave, ciudad, token, creado, visto) VALUES(?, ?, ?, ?, ?, ?)', [$ap, $clave, $ci, hash('sha256', $tk), $AHORA, $AHORA]);
    salir(['id' => (int) $db->lastInsertId(), 'token' => $tk, 'apodo' => $ap, 'ciudad' => $ci]);
}

case 'inicio': {   // ficha firmada de inicio de partida
    limite('inicio:' . $IP, 240, 600);
    $j = (string) ($IN['juego'] ?? ''); if (!isset(JUEGOS[$j])) falla('juego desconocido');
    $s = (int) ($IN['semilla'] ?? 0);
    salir(['tk' => firmar($j, $s, $AHORA)]);
}

case 'resultado': {   // guarda una partida terminada (ranking del día, reto o partida libre para retar)
    $me = yo(); limite('res:' . $me['id'], 30, 600); limite('res-ip:' . $IP, 120, 600);
    $juego = (string) ($IN['juego'] ?? ''); if (!isset(JUEGOS[$juego])) falla('juego desconocido');
    $modo = (string) ($IN['modo'] ?? ''); if (!in_array($modo, ['dia', 'reto', 'libre'], true)) falla('modo desconocido');
    $semilla = int_($IN['semilla'] ?? -1, 0, 2147483647); $nivel = preg_replace('/[^a-z]/', '', (string) ($IN['nivel'] ?? ''));
    $info = is_array($IN['info'] ?? null) ? $IN['info'] : [];
    $t0 = leerFicha((string) ($IN['tk'] ?? ''), $juego, $semilla);
    $valor = valorDe($juego, $info, $AHORA - $t0);
    $fecha = hoyF(); $reto = null;
    if ($modo === 'dia' && $juego !== 'bloques') {
        // El tablero del día depende de la fecha del teléfono: se acepta el de ayer, hoy o mañana (zonas horarias) y cuenta en esa fecha.
        $fecha = null; foreach ([0, -1, 1] as $d) { $f = hoyF($t0 + $d * 86400); if ($semilla === semillaDia($juego, $f)) { $fecha = $f; break; } }
        if (!$fecha) falla('No es el tablero del día.', 422);
    }
    if ($modo === 'reto') {
        $reto = strtoupper((string) ($IN['reto'] ?? '')); $r = uno('SELECT * FROM retos WHERE codigo = ?', [$reto]);
        if (!$r || $r['juego'] !== $juego || (int) $r['semilla'] !== $semilla || $r['nivel'] !== $nivel) falla('Ese reto no existe.', 404);
    }
    $fila = [$me['id'], $juego, $modo, $fecha, semanaDe($fecha), $semilla, $nivel, $valor, infoPublica($info), curva($IN['curva'] ?? null), $reto, $AHORA];
    $nuevo = true; $mejoro = false; $pid = null;
    if ($modo === 'dia') {
        $ya = uno("SELECT id, valor FROM partidas WHERE jugador = ? AND juego = ? AND fecha = ? AND modo = 'dia'", [$me['id'], $juego, $fecha]);
        if ($ya) {
            $nuevo = false; $pid = (int) $ya['id'];
            // Bloques: cuenta la mejor partida del día. Los demás: solo el primer intento del tablero del día.
            if ($juego === 'bloques' && $valor > (int) $ya['valor']) { q('UPDATE partidas SET valor = ?, info = ?, curva = ?, creado = ? WHERE id = ?', [$valor, $fila[8], $fila[9], $AHORA, $ya['id']]); $mejoro = true; }
        }
    }
    if ($nuevo) { q('INSERT INTO partidas(jugador, juego, modo, fecha, semana, semilla, nivel, valor, info, curva, reto, creado) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)', $fila); $pid = (int) $db->lastInsertId(); }
    $o = ['ok' => true, 'partida' => $pid, 'valor' => $valor, 'nuevo' => $nuevo, 'mejoro' => $mejoro];
    if ($modo === 'dia') {
        $v = (int) uno('SELECT valor FROM partidas WHERE id = ?', [$pid])['valor'];
        [$o['pos'], $o['total']] = posicion($juego, $fecha, $v);
        if ($me['ciudad'] !== '') [$o['posC'], $o['totalC']] = posicion($juego, $fecha, $v, $me['ciudad']);
        $o['fecha'] = $fecha;
    }
    salir($o);
}

case 'retar': {   // crea el enlace de reto a partir de una partida guardada
    $me = yo(); limite('retar:' . $me['id'], 20, 3600);
    $p = uno('SELECT * FROM partidas WHERE id = ? AND jugador = ?', [(int) ($IN['partida'] ?? 0), $me['id']]);
    if (!$p) falla('No encontré esa partida.', 404);
    $ya = uno('SELECT codigo FROM retos WHERE partida = ?', [$p['id']]); if ($ya) salir(['codigo' => $ya['codigo']]);
    do { $c = codigo(); } while (uno('SELECT 1 FROM retos WHERE codigo = ?', [$c]));
    q('INSERT INTO retos(codigo, juego, semilla, nivel, autor, partida, creado) VALUES(?,?,?,?,?,?,?)', [$c, $p['juego'], $p['semilla'], $p['nivel'], $me['id'], $p['id'], $AHORA]);
    salir(['codigo' => $c]);
}

case 'reto': {   // datos de un reto y la tabla de quienes lo aceptaron
    $c = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) ($IN['c'] ?? '')));
    $r = uno('SELECT r.*, j.apodo, j.ciudad, p.valor, p.info, p.curva FROM retos r JOIN jugadores j ON j.id = r.autor JOIN partidas p ON p.id = r.partida WHERE r.codigo = ?', [$c]);
    if (!$r) falla('Ese reto no existe o ya no está disponible.', 404);
    $menor = JUEGOS[$r['juego']];
    // Mejor intento de cada persona que aceptó el reto.
    $agg = $menor ? 'MIN' : 'MAX';
    $filas = todos("SELECT p.jugador, j.apodo, j.ciudad, $agg(p.valor) valor, p.info FROM partidas p JOIN jugadores j ON j.id = p.jugador WHERE p.reto = ? GROUP BY p.jugador ORDER BY valor " . ($menor ? 'ASC' : 'DESC') . ' LIMIT 30', [$c]);
    $todos = array_merge([['jugador' => $r['autor'], 'apodo' => $r['apodo'], 'ciudad' => $r['ciudad'], 'valor' => $r['valor'], 'info' => $r['info']]], $filas);
    $mejor = []; foreach ($todos as $f) { $k = $f['jugador']; if (!isset($mejor[$k]) || ($menor ? $f['valor'] < $mejor[$k]['valor'] : $f['valor'] > $mejor[$k]['valor'])) $mejor[$k] = $f; }
    $lista = array_values($mejor); usort($lista, fn($a, $b) => $menor ? $a['valor'] <=> $b['valor'] : $b['valor'] <=> $a['valor']);
    $med = medallasDe(array_map(fn($f) => (int) $f['jugador'], $lista));
    salir(['codigo' => $c, 'juego' => $r['juego'], 'semilla' => (int) $r['semilla'], 'nivel' => $r['nivel'], 'menor' => $menor,
        'autor' => ['apodo' => $r['apodo'], 'ciudad' => $r['ciudad'], 'jid' => (int) $r['autor'], 'valor' => (int) $r['valor'], 'info' => json_decode($r['info'] ?? '{}', true), 'curva' => json_decode($r['curva'] ?? 'null', true)],
        'tabla' => array_map(fn($f) => filaPublica($f, $med), $lista)]);
}

case 'ranking': {   // ranking del día por juego, en Colombia o en una ciudad
    $juego = (string) ($IN['j'] ?? ''); if (!isset(JUEGOS[$juego])) falla('juego desconocido');
    $fecha = preg_match('/^\d{4}-\d\d-\d\d$/', (string) ($IN['f'] ?? '')) ? $IN['f'] : hoyF();
    $ciudad = (string) ($IN['ciudad'] ?? ''); if ($ciudad !== '' && !in_array($ciudad, CIUDADES, true)) $ciudad = '';
    $w = "p.juego = ? AND p.fecha = ? AND p.modo = 'dia'"; $p = [$juego, $fecha];
    if ($ciudad !== '') { $w .= ' AND j.ciudad = ?'; $p[] = $ciudad; }
    $ord = JUEGOS[$juego] ? 'ASC' : 'DESC';
    $top = todos("SELECT p.jugador, p.valor, p.info, j.apodo, j.ciudad FROM partidas p JOIN jugadores j ON j.id = p.jugador WHERE $w ORDER BY p.valor $ord, p.creado ASC LIMIT 20", $p);
    $med = medallasDe(array_map(fn($f) => (int) $f['jugador'], $top));
    $o = ['juego' => $juego, 'fecha' => $fecha, 'ciudad' => $ciudad, 'menor' => JUEGOS[$juego], 'top' => array_map(fn($f) => filaPublica($f, $med), $top)];
    $o['total'] = (int) uno("SELECT COUNT(*) n FROM partidas p JOIN jugadores j ON j.id = p.jugador WHERE $w", $p)['n'];
    $me = yo(false);
    if ($me) { $mi = uno("SELECT valor, info FROM partidas WHERE jugador = ? AND juego = ? AND fecha = ? AND modo = 'dia'", [$me['id'], $juego, $fecha]);
        if ($mi) $o['yo'] = ['pos' => posicion($juego, $fecha, (int) $mi['valor'], $ciudad)[0], 'valor' => (int) $mi['valor'], 'info' => json_decode($mi['info'], true)]; }
    salir($o);
}

case 'resumen': {   // cuántos jugaron hoy cada juego (para la portada)
    $f = hoyF(); $o = [];
    foreach (todos("SELECT juego, COUNT(*) n FROM partidas WHERE fecha = ? AND modo = 'dia' GROUP BY juego", [$f]) as $r) $o[$r['juego']] = (int) $r['n'];
    salir(['fecha' => $f, 'jugaron' => $o]);
}

case 'fantasma': {   // la partida grabada de otra persona para correr contra ella
    $juego = (string) ($IN['j'] ?? ''); if (!isset(JUEGOS[$juego])) falla('juego desconocido');
    $me = yo(false); $yoId = $me ? (int) $me['id'] : 0; $menor = JUEGOS[$juego];
    $cerca = isset($IN['cerca']) && is_numeric($IN['cerca']) ? (int) $IN['cerca'] : null;
    $fecha = hoyF(); $lista = todos("SELECT p.id, p.valor, p.info, p.curva, j.apodo, j.ciudad FROM partidas p JOIN jugadores j ON j.id = p.jugador WHERE p.juego = ? AND p.modo = 'dia' AND p.fecha = ? AND p.jugador != ? AND p.curva IS NOT NULL ORDER BY p.valor " . ($menor ? 'ASC' : 'DESC') . ' LIMIT 60', [$juego, $fecha, $yoId]);
    if (!$lista && $juego === 'bloques') $lista = todos("SELECT p.id, p.valor, p.info, p.curva, j.apodo, j.ciudad FROM partidas p JOIN jugadores j ON j.id = p.jugador WHERE p.juego = 'bloques' AND p.modo = 'dia' AND p.jugador != ? AND p.curva IS NOT NULL ORDER BY p.id DESC LIMIT 30", [$yoId]);
    if (!$lista) salir(['fantasma' => null]);
    // Rival a la medida: un poco mejor que tu última marca; sin marca, alguien de la mitad de arriba.
    if ($cerca !== null) { $mejores = array_values(array_filter($lista, fn($r) => $menor ? $r['valor'] < $cerca : $r['valor'] > $cerca)); $f = $mejores ? end($mejores) : $lista[0]; }
    else $f = $lista[random_int(0, max(0, (int) floor((count($lista) - 1) / 2)))];
    salir(['fantasma' => ['apodo' => $f['apodo'], 'ciudad' => $f['ciudad'], 'valor' => (int) $f['valor'], 'info' => json_decode($f['info'], true), 'curva' => json_decode($f['curva'], true)]]);
}

case 'semana': {   // torneo semanal (domingo a sábado)
    cerrarSemanas();
    $sem = semanaDe(hoyF()); $ciudad = (string) ($IN['ciudad'] ?? ''); if ($ciudad !== '' && !in_array($ciudad, CIUDADES, true)) $ciudad = '';
    $t = tablaSemana($sem, $ciudad); $me = yo(false); $mio = null;
    if ($me) foreach ($t as $i => $r) if ($r['jid'] === (int) $me['id']) { $mio = ['pos' => $i + 1, 'puntos' => $r['puntos'], 'partidas' => $r['partidas']]; break; }
    $med = medallasDe(array_map(fn($r) => $r['jid'], array_slice($t, 0, 20)));
    $ant = (new DateTime($sem))->modify('-7 days')->format('Y-m-d');
    $ganadores = todos('SELECT p.puesto, p.medalla, p.puntos, j.apodo, j.ciudad FROM premios p JOIN jugadores j ON j.id = p.jugador WHERE p.semana = ? ORDER BY p.puesto LIMIT 3', [$ant]);
    $cierra = (new DateTime($sem))->modify('+7 days')->getTimestamp();
    salir(['semana' => $sem, 'cierra' => $cierra, 'quedan' => $cierra - $AHORA, 'total' => count($t), 'top' => array_map(fn($r) => $r + ['med' => $med[$r['jid']] ?? null], array_slice($t, 0, 20)), 'yo' => $mio, 'anterior' => $ganadores]);
}

case 'premios': {   // premios del torneo sin cobrar y medallas ganadas
    $me = yo(); cerrarSemanas();
    $pend = todos('SELECT semana, puesto, medalla, xp, puntos FROM premios WHERE jugador = ? AND cobrado = 0 ORDER BY semana', [$me['id']]);
    $med = medallasDe([(int) $me['id']])[(int) $me['id']] ?? [];
    salir(['pendientes' => $pend, 'medallas' => $med, 'apodo' => $me['apodo'], 'ciudad' => $me['ciudad']]);
}
case 'cobrar': {
    $me = yo(); $sem = (string) ($IN['semana'] ?? '');
    $pr = uno('SELECT xp FROM premios WHERE jugador = ? AND semana = ? AND cobrado = 0', [$me['id'], $sem]);
    $n = $pr ? q('UPDATE premios SET cobrado = 1 WHERE jugador = ? AND semana = ? AND cobrado = 0', [$me['id'], $sem])->rowCount() : 0;
    salir(['ok' => true, 'xp' => $n ? (int) $pr['xp'] : 0]);   // el XP se suma una sola vez, aunque se cobre desde dos teléfonos
}

/* ----- Duelo en vivo (Conecta 4) ----- */
case 'sala': {   // crear sala privada (para invitar por enlace)
    $me = yo(); cupoDuelos(); limite('sala:' . $me['id'], 20, 600);
    salir(['codigo' => nuevaSala((int) $me['id'], 0)]);
}
case 'buscar': {   // emparejar con alguien que esté esperando, o abrir sala pública y esperar
    $me = yo(); cupoDuelos(); limite('buscar:' . $me['id'], 30, 600);
    $db->beginTransaction();
    $s = uno('SELECT * FROM salas WHERE publica = 1 AND j2 IS NULL AND ganador IS NULL AND j1 != ? AND v1 > ? ORDER BY creado LIMIT 1', [$me['id'], $AHORA - 8]);
    if ($s) { entrarSala($s, (int) $me['id']); $db->commit(); salir(['codigo' => $s['codigo']]); }
    $c = nuevaSala((int) $me['id'], 1); $db->commit(); salir(['codigo' => $c]);
}
case 'unirse': {
    $me = yo(); $c = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) ($IN['c'] ?? '')));
    $s = uno('SELECT * FROM salas WHERE codigo = ?', [$c]); if (!$s) falla('Esa sala no existe.', 404);
    $s = salaVencida($s);
    if ((int) $s['j1'] !== (int) $me['id'] && (int) $s['j2'] !== (int) $me['id']) {
        if ($s['j2'] || $s['ganador'] !== null) falla('Esa partida ya empezó o terminó.', 409);
        entrarSala($s, (int) $me['id']);
    }
    salir(salaVista(uno('SELECT * FROM salas WHERE codigo = ?', [$c]), (int) $me['id']));
}
case 'estado': {
    $me = yo(); $c = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) ($IN['c'] ?? '')));
    $s = uno('SELECT * FROM salas WHERE codigo = ?', [$c]); if (!$s) falla('Esa sala no existe.', 404);
    $k = (int) $s['j1'] === (int) $me['id'] ? 'v1' : ((int) $s['j2'] === (int) $me['id'] ? 'v2' : null);
    if (!$k) falla('No estás en esta partida.', 403);
    // Presencia: basta escribirla cada 8 s en partida, y cada 3 s mientras se espera rival (así la sala sigue visible para buscar).
    if ($AHORA - (int) $s[$k] >= ($s['j2'] ? 8 : 3)) { q("UPDATE salas SET $k = ? WHERE codigo = ?", [$AHORA, $c]); $s[$k] = $AHORA; }
    $s = salaVencida($s);
    salir(salaVista($s, (int) $me['id'], isset($IN['n']) && (string) $IN['n'] === salaVer($s)));
}
case 'mover': {
    $me = yo(); limite('mover:' . $me['id'], 90, 60);
    $c = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) ($IN['c'] ?? ''))); $col = int_($IN['col'] ?? -1, 0, C4C - 1);
    $db->beginTransaction();
    $s = uno('SELECT * FROM salas WHERE codigo = ?', [$c]); if (!$s) { $db->rollBack(); falla('Esa sala no existe.', 404); }
    $s = salaVencida($s);
    $soy = (int) $s['j1'] === (int) $me['id'] ? 1 : ((int) $s['j2'] === (int) $me['id'] ? 2 : 0);
    if (!$soy || !$s['j2'] || $s['ganador'] !== null) { $db->rollBack(); falla('La partida no está en juego.', 409); }
    if ((int) $s['turno'] !== $soy) { $db->rollBack(); falla('Espera tu turno.', 409); }
    $g = json_decode($s['tablero'], true); $r = -1; for ($y = C4F - 1; $y >= 0; $y--) if (!$g[$y * C4C + $col]) { $r = $y; break; }
    if ($r < 0) { $db->rollBack(); falla('Esa columna está llena.', 409); }
    $i = $r * C4C + $col; $g[$i] = $soy; $L = c4Linea($g, $soy);
    $gan = $L ? $soy : (in_array(0, $g, true) ? null : 0);
    q('UPDATE salas SET tablero = ?, ultima = ?, turno = ?, ganador = ?, motivo = ?, linea = ?, movidas = movidas + 1, desde = ?, actualizado = ?, ' . ($soy === 1 ? 'v1' : 'v2') . ' = ? WHERE codigo = ?',
        [json_encode($g), $i, 3 - $soy, $gan, $gan === null ? null : ($gan ? 'linea' : 'empate'), $L ? json_encode($L) : null, $AHORA, $AHORA, $AHORA, $c]);
    $db->commit();
    salir(salaVista(uno('SELECT * FROM salas WHERE codigo = ?', [$c]), (int) $me['id']));
}
case 'rendirse': {
    $me = yo(); $c = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) ($IN['c'] ?? '')));
    $s = uno('SELECT * FROM salas WHERE codigo = ?', [$c]); if (!$s) falla('Esa sala no existe.', 404);
    $soy = (int) $s['j1'] === (int) $me['id'] ? 1 : ((int) $s['j2'] === (int) $me['id'] ? 2 : 0); if (!$soy) falla('No estás en esta partida.', 403);
    if ($s['ganador'] === null) q("UPDATE salas SET ganador = ?, motivo = ?, actualizado = ? WHERE codigo = ?", [$s['j2'] ? 3 - $soy : 0, $s['j2'] ? 'rindio' : 'nadie', $AHORA, $c]);
    salir(salaVista(uno('SELECT * FROM salas WHERE codigo = ?', [$c]), (int) $me['id']));
}
case 'revancha': {   // la primera persona que la pide abre una sala nueva; la otra la ve en su próxima consulta
    $me = yo(); cupoDuelos(); $c = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) ($IN['c'] ?? '')));
    $db->beginTransaction();
    $s = uno('SELECT * FROM salas WHERE codigo = ?', [$c]);
    if (!$s || $s['ganador'] === null || !$s['j2'] || ((int) $s['j1'] !== (int) $me['id'] && (int) $s['j2'] !== (int) $me['id'])) { $db->rollBack(); falla('No se puede pedir revancha aquí.', 409); }
    if ($s['sig']) { $db->commit(); salir(['codigo' => $s['sig']]); }
    $n = nuevaSala((int) $me['id'], 0); q('UPDATE salas SET sig = ? WHERE codigo = ?', [$n, $c]); $db->commit();
    salir(['codigo' => $n]);
}
/* ----- Duelo en vivo (ajedrez) ----- */
case 'aj_sala': {   // sala privada para invitar por enlace
    $me = yo(); cupoDuelos(); limite('ajsala:' . $me['id'], 20, 600);
    salir(['codigo' => ajNueva((int) $me['id'], 0, ajRitmo())]);
}
case 'aj_buscar': {   // emparejar con alguien que espere con el mismo ritmo, o abrir sala pública y esperar
    $me = yo(); cupoDuelos(); limite('ajbuscar:' . $me['id'], 30, 600); $r = ajRitmo();
    $db->beginTransaction();
    $p = uno('SELECT * FROM ajpartidas WHERE publica = 1 AND ritmo = ? AND j2 IS NULL AND ganador IS NULL AND j1 != ? AND v1 > ? ORDER BY creado LIMIT 1', [$r, $me['id'], $AHORA - 8]);
    if ($p) { ajEntrar($p, (int) $me['id']); $db->commit(); salir(['codigo' => $p['codigo']]); }
    $c = ajNueva((int) $me['id'], 1, $r); $db->commit(); salir(['codigo' => $c]);
}
case 'aj_unirse': {
    $me = yo(); $c = ajCod();
    $db->beginTransaction();
    $p = ajFila($c); if (!$p) { $db->rollBack(); falla('Esa partida no existe.', 404); }
    $p = ajVencida($p);
    if ((int) $p['j1'] !== (int) $me['id'] && (int) $p['j2'] !== (int) $me['id']) {
        if ($p['j2'] || $p['ganador'] !== null) { $db->rollBack(); falla('Esa partida ya empezó o terminó.', 409); }
        ajEntrar($p, (int) $me['id']);
    }
    $db->commit();
    salir(ajVista(ajFila($c), (int) $me['id']));
}
case 'aj_estado': {   // se consulta cada segundo; si nada cambió responde corto
    $me = yo(); $c = ajCod(); $n = (int) ($IN['n'] ?? 0);
    $p = ajFila($c); if (!$p) falla('Esa partida no existe.', 404);
    $k = (int) $p['j1'] === (int) $me['id'] ? 'v1' : ((int) $p['j2'] === (int) $me['id'] ? 'v2' : null);
    if (!$k) falla('No estás en esta partida.', 403);
    if ($AHORA - (int) $p[$k] >= ($p['j2'] ? 8 : 3)) { q("UPDATE ajpartidas SET $k = ? WHERE codigo = ?", [$AHORA, $c]); $p[$k] = $AHORA; }   // presencia: cada 8 s en partida, cada 3 s esperando rival
    $p = ajVencida($p);
    salir(ajVista($p, (int) $me['id'], $n === (int) $p['ver']));
}
case 'aj_mover': {
    $me = yo(); limite('ajmover:' . $me['id'], 120, 60); ajReglas();
    $c = ajCod(); $uci = strtolower((string) ($IN['m'] ?? ''));
    $db->beginTransaction();
    $p = ajFila($c); if (!$p) { $db->rollBack(); falla('Esa partida no existe.', 404); }
    $p = ajVencida($p); $yo = ajColorDe($p, (int) $me['id']);
    if (!$yo || !$p['j2'] || $p['ganador'] !== null) { $db->commit(); falla('La partida no está en juego.', 409); }
    $mov = ajMovidas($p); $turno = $mov % 2 ? 'b' : 'w';
    if ($turno !== $yo) { $db->rollBack(); falla('Espera tu turno.', 409); }
    if (isset($IN['k']) && (int) $IN['k'] !== $mov) { $db->rollBack(); falla('La partida cambió. Mira el tablero de nuevo.', 409); }   // jugada pensada sobre una posición vieja
    $e = ajLeer($p['fen']); $m = ajBuscar($e, $uci);
    if (!$m) { $db->rollBack(); falla('Esa jugada no es válida.', 422); }
    $ms = ajMs(); $rb = (int) $p['rb']; $rn = (int) $p['rn']; $inc = AJ_RITMOS[$p['ritmo']][1];
    if ($mov >= 2) {   // el reloj solo corre después de la primera jugada de cada uno
        $gast = max(0, $ms - (int) $p['desde'] - AJ_LAG);
        if ($yo === 'w') $rb = $rb - $gast + $inc; else $rn = $rn - $gast + $inc;
    }
    $n = ajHacer($e, $m); $claves = $p['claves'] === '' ? [] : explode(' ', $p['claves']); $claves[] = ajClave($n);
    $fin = ajFinal($n, $claves);
    $tablas = $p['tablas'] !== '' && $p['tablas'] !== $yo ? '' : $p['tablas'];   // jugar en vez de aceptar rechaza las tablas ofrecidas
    $vk = (int) $p['j1'] === (int) $me['id'] ? 'v1' : 'v2';
    q("UPDATE ajpartidas SET fen = ?, jugadas = ?, claves = ?, rb = ?, rn = ?, desde = ?, ganador = ?, motivo = ?, tablas = ?, ver = ver + 1, actualizado = ?, $vk = ? WHERE codigo = ?",
        [ajFen($n), ltrim($p['jugadas'] . ' ' . $uci), implode(' ', $claves), max(0, $rb), max(0, $rn), $ms, $fin[0] ?? null, $fin[1] ?? null, $fin ? '' : $tablas, $AHORA, $AHORA, $c]);
    $db->commit();
    salir(ajVista(ajFila($c), (int) $me['id']));
}
case 'aj_tablas': {   // ofrecer, aceptar o rechazar tablas
    $me = yo(); $c = ajCod(); $op = (string) ($IN['op'] ?? '');
    if ($op === 'ofrecer') limite('ajtab:' . $me['id'] . ':' . $c, 3, 7200);   // máximo 3 ofertas por partida
    $db->beginTransaction();
    $p = ajFila($c); if (!$p) { $db->rollBack(); falla('Esa partida no existe.', 404); }
    $p = ajVencida($p); $yo = ajColorDe($p, (int) $me['id']);
    if (!$yo || !$p['j2'] || $p['ganador'] !== null) { $db->commit(); falla('La partida no está en juego.', 409); }
    if ($op === 'ofrecer') {
        if ($p['tablas'] === '') { q("UPDATE ajpartidas SET tablas = ?, ver = ver + 1 WHERE codigo = ? AND ganador IS NULL", [$yo, $c]); }
        elseif ($p['tablas'] !== $yo) { ajTerminar($p, '=', 'acuerdo'); }   // los dos las ofrecieron: hay acuerdo
    } elseif ($op === 'aceptar') {
        if ($p['tablas'] === '' || $p['tablas'] === $yo) { $db->rollBack(); falla('No hay tablas para aceptar.', 409); }
        ajTerminar($p, '=', 'acuerdo');
    } elseif ($op === 'rechazar') {
        if ($p['tablas'] !== '' && $p['tablas'] !== $yo) q("UPDATE ajpartidas SET tablas = '', ver = ver + 1 WHERE codigo = ?", [$c]);
    } else { $db->rollBack(); falla('Acción no válida.'); }
    $db->commit();
    salir(ajVista(ajFila($c), (int) $me['id']));
}
case 'aj_rendirse': {   // abandonar; si nadie ha jugado todavía, la partida se anula sin ganador
    $me = yo(); $c = ajCod();
    $db->beginTransaction();
    $p = ajFila($c); if (!$p) { $db->rollBack(); falla('Esa partida no existe.', 404); }
    $yo = ajColorDe($p, (int) $me['id']); if (!$yo) { $db->rollBack(); falla('No estás en esta partida.', 403); }
    if ($p['ganador'] === null) {
        if (!$p['j2']) ajTerminar($p, 'x', 'nadie');
        elseif (ajMovidas($p) < 2) ajTerminar($p, 'x', 'anulada');
        else ajTerminar($p, $yo === 'w' ? 'b' : 'w', 'rindio');
    }
    $db->commit();
    salir(ajVista(ajFila($c), (int) $me['id']));
}
case 'aj_revancha': {   // la primera persona que la pide abre la sala, con los colores cambiados; la otra la ve en su próxima consulta
    $me = yo(); cupoDuelos(); $c = ajCod();
    $db->beginTransaction();
    $p = ajFila($c); $yo = $p ? ajColorDe($p, (int) $me['id']) : '';
    if (!$p || $p['ganador'] === null || !$p['j2'] || !$yo) { $db->rollBack(); falla('No se puede pedir revancha aquí.', 409); }
    if ($p['sig']) { $db->commit(); salir(['codigo' => $p['sig']]); }
    $n = ajNueva((int) $me['id'], 0, $p['ritmo'], $yo === 'w' ? 'b' : 'w');
    q('UPDATE ajpartidas SET sig = ?, ver = ver + 1 WHERE codigo = ?', [$n, $c]); $db->commit();
    salir(['codigo' => $n]);
}
}
falla('acción desconocida', 404);
