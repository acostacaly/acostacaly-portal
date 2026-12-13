<?php
/**
 * Reglas completas del ajedrez para validar en el servidor cada jugada de un duelo en vivo.
 * El teléfono nunca decide: aquí se revisa que la jugada sea legal y se calcula si hubo jaque mate,
 * ahogado o tablas (repetición, 50 jugadas, material insuficiente).
 * Tablero: 64 casillas, la 0 es a8 y la 63 es h1 (el mismo orden de la notación FEN).
 * Probado jugada por jugada contra chess.js (src/pruebas/ajedrez_*.js).
 */
declare(strict_types=1);
if (!defined('HOY_LIGA')) { http_response_code(404); exit; }

const AJ_INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AJ_N = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const AJ_K = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const AJ_DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const AJ_REC = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function ajCasilla(int $i): string { return chr(97 + $i % 8) . (8 - intdiv($i, 8)); }
function ajIndice(string $s): int {
    if (!preg_match('/^[a-h][1-8]$/', $s)) return -1;
    return (8 - (int) $s[1]) * 8 + (ord($s[0]) - 97);
}
function ajColor(string $p): string { return $p === '' ? '' : (ctype_upper($p) ? 'w' : 'b'); }

/** FEN -> estado. Devuelve null si la FEN no es válida. */
function ajLeer(string $fen): ?array {
    $p = preg_split('/\s+/', trim($fen));
    if (count($p) < 4) return null;
    $t = []; $filas = explode('/', $p[0]); if (count($filas) !== 8) return null;
    foreach ($filas as $f) {
        $n = 0;
        foreach (str_split($f) as $ch) {
            if (ctype_digit($ch)) { for ($k = 0; $k < (int) $ch; $k++) $t[] = ''; $n += (int) $ch; }
            elseif (strpos('pnbrqkPNBRQK', $ch) !== false) { $t[] = $ch; $n++; }
            else return null;
        }
        if ($n !== 8) return null;
    }
    if (!in_array($p[1], ['w', 'b'], true)) return null;
    $ep = $p[3] === '-' ? -1 : ajIndice($p[3]);
    return ['t' => $t, 'turno' => $p[1], 'enroque' => $p[2] === '-' ? '' : $p[2], 'ep' => $ep,
        'medio' => isset($p[4]) ? (int) $p[4] : 0, 'num' => isset($p[5]) ? max(1, (int) $p[5]) : 1];
}

/** ¿Hay una captura al paso legal en esta posición? (solo entonces se escribe en la FEN y cuenta para la repetición) */
function ajEpLegal(array $e): bool {
    if ($e['ep'] < 0) return false;
    foreach (ajLegales($e) as $m) if ($m[3] === 'ep') return true;
    return false;
}

/** Estado -> FEN (la casilla al paso solo aparece si de verdad se puede capturar, igual que chess.js). */
function ajFen(array $e, bool $contadores = true): string {
    $f = '';
    for ($r = 0; $r < 8; $r++) {
        $v = 0;
        for ($c = 0; $c < 8; $c++) {
            $p = $e['t'][$r * 8 + $c];
            if ($p === '') { $v++; continue; }
            if ($v) { $f .= $v; $v = 0; }
            $f .= $p;
        }
        if ($v) $f .= $v;
        if ($r < 7) $f .= '/';
    }
    $enr = ''; foreach (['K', 'Q', 'k', 'q'] as $k) if (strpos($e['enroque'], $k) !== false) $enr .= $k;
    $s = $f . ' ' . $e['turno'] . ' ' . ($enr ?: '-') . ' ' . (ajEpLegal($e) ? ajCasilla($e['ep']) : '-');
    return $contadores ? $s . ' ' . $e['medio'] . ' ' . $e['num'] : $s;
}

/** ¿La casilla $sq está atacada por el color $por? */
function ajAtacada(array $t, int $sq, string $por): bool {
    $r = intdiv($sq, 8); $c = $sq % 8; $w = $por === 'w';
    // Peones: un peón blanco ataca hacia arriba (fila menor), así que lo buscamos abajo de la casilla.
    $pr = $w ? $r + 1 : $r - 1; $peon = $w ? 'P' : 'p';
    if ($pr >= 0 && $pr < 8) foreach ([-1, 1] as $dc) { $cc = $c + $dc; if ($cc >= 0 && $cc < 8 && $t[$pr * 8 + $cc] === $peon) return true; }
    $cab = $w ? 'N' : 'n';
    foreach (AJ_N as [$dr, $dc]) { $rr = $r + $dr; $cc = $c + $dc; if ($rr >= 0 && $rr < 8 && $cc >= 0 && $cc < 8 && $t[$rr * 8 + $cc] === $cab) return true; }
    $rey = $w ? 'K' : 'k';
    foreach (AJ_K as [$dr, $dc]) { $rr = $r + $dr; $cc = $c + $dc; if ($rr >= 0 && $rr < 8 && $cc >= 0 && $cc < 8 && $t[$rr * 8 + $cc] === $rey) return true; }
    foreach ([[AJ_DIAG, $w ? 'BQ' : 'bq'], [AJ_REC, $w ? 'RQ' : 'rq']] as [$dirs, $quien]) {
        foreach ($dirs as [$dr, $dc]) {
            $rr = $r + $dr; $cc = $c + $dc;
            while ($rr >= 0 && $rr < 8 && $cc >= 0 && $cc < 8) {
                $p = $t[$rr * 8 + $cc];
                if ($p !== '') { if (strpos($quien, $p) !== false) return true; break; }
                $rr += $dr; $cc += $dc;
            }
        }
    }
    return false;
}
function ajRey(array $t, string $color): int { $k = $color === 'w' ? 'K' : 'k'; $i = array_search($k, $t, true); return $i === false ? -1 : $i; }
function ajJaque(array $e): bool { $k = ajRey($e['t'], $e['turno']); return $k >= 0 && ajAtacada($e['t'], $k, $e['turno'] === 'w' ? 'b' : 'w'); }

/** Jugadas posibles sin revisar si dejan al rey en jaque: [desde, hasta, coronación, tipo]. */
function ajPseudo(array $e): array {
    $t = $e['t']; $yo = $e['turno']; $el = $yo === 'w' ? 'b' : 'w'; $o = [];
    for ($i = 0; $i < 64; $i++) {
        $p = $t[$i]; if ($p === '' || ajColor($p) !== $yo) continue;
        $r = intdiv($i, 8); $c = $i % 8; $tipo = strtolower($p);
        if ($tipo === 'p') {
            $dir = $yo === 'w' ? -1 : 1; $ini = $yo === 'w' ? 6 : 1; $ult = $yo === 'w' ? 0 : 7;
            $r1 = $r + $dir;
            if ($r1 >= 0 && $r1 < 8) {
                $a = $r1 * 8 + $c;
                if ($t[$a] === '') {
                    if ($r1 === $ult) foreach (['q', 'r', 'b', 'n'] as $cor) $o[] = [$i, $a, $cor, 'n'];
                    else {
                        $o[] = [$i, $a, '', 'n'];
                        $a2 = ($r + 2 * $dir) * 8 + $c;
                        if ($r === $ini && $t[$a2] === '') $o[] = [$i, $a2, '', 'b'];
                    }
                }
                foreach ([-1, 1] as $dc) {
                    $cc = $c + $dc; if ($cc < 0 || $cc > 7) continue; $a = $r1 * 8 + $cc;
                    if ($t[$a] !== '' && ajColor($t[$a]) === $el) {
                        if ($r1 === $ult) foreach (['q', 'r', 'b', 'n'] as $cor) $o[] = [$i, $a, $cor, 'c'];
                        else $o[] = [$i, $a, '', 'c'];
                    } elseif ($a === $e['ep'] && $t[$a] === '') {
                        $o[] = [$i, $a, '', 'ep'];
                    }
                }
            }
            continue;
        }
        if ($tipo === 'n' || $tipo === 'k') {
            foreach ($tipo === 'n' ? AJ_N : AJ_K as [$dr, $dc]) {
                $rr = $r + $dr; $cc = $c + $dc; if ($rr < 0 || $rr > 7 || $cc < 0 || $cc > 7) continue;
                $a = $rr * 8 + $cc; if ($t[$a] !== '' && ajColor($t[$a]) === $yo) continue;
                $o[] = [$i, $a, '', $t[$a] === '' ? 'n' : 'c'];
            }
            if ($tipo === 'k') {
                // Enroque: el rey en su casilla, el camino libre y sin pasar por casillas atacadas.
                $base = $yo === 'w' ? 60 : 4; $torre = $yo === 'w' ? 'R' : 'r';
                if ($i === $base && !ajAtacada($t, $base, $el)) {
                    $corto = $yo === 'w' ? 'K' : 'k'; $largo = $yo === 'w' ? 'Q' : 'q';
                    if (strpos($e['enroque'], $corto) !== false && $t[$base + 3] === $torre && $t[$base + 1] === '' && $t[$base + 2] === ''
                        && !ajAtacada($t, $base + 1, $el) && !ajAtacada($t, $base + 2, $el)) $o[] = [$i, $base + 2, '', 'k'];
                    if (strpos($e['enroque'], $largo) !== false && $t[$base - 4] === $torre && $t[$base - 1] === '' && $t[$base - 2] === '' && $t[$base - 3] === ''
                        && !ajAtacada($t, $base - 1, $el) && !ajAtacada($t, $base - 2, $el)) $o[] = [$i, $base - 2, '', 'q'];
                }
            }
            continue;
        }
        $dirs = $tipo === 'b' ? AJ_DIAG : ($tipo === 'r' ? AJ_REC : array_merge(AJ_DIAG, AJ_REC));
        foreach ($dirs as [$dr, $dc]) {
            $rr = $r + $dr; $cc = $c + $dc;
            while ($rr >= 0 && $rr < 8 && $cc >= 0 && $cc < 8) {
                $a = $rr * 8 + $cc;
                if ($t[$a] === '') $o[] = [$i, $a, '', 'n'];
                else { if (ajColor($t[$a]) === $el) $o[] = [$i, $a, '', 'c']; break; }
                $rr += $dr; $cc += $dc;
            }
        }
    }
    return $o;
}

/** Aplica una jugada (ya validada) y devuelve el estado nuevo. */
function ajHacer(array $e, array $m): array {
    [$de, $a, $cor, $tipo] = $m; $t = $e['t']; $p = $t[$de]; $yo = $e['turno'];
    $captura = $t[$a] !== '' || $tipo === 'ep';
    $t[$a] = $cor !== '' ? ($yo === 'w' ? strtoupper($cor) : $cor) : $p; $t[$de] = '';
    if ($tipo === 'ep') $t[$a + ($yo === 'w' ? 8 : -8)] = '';
    if ($tipo === 'k') { $t[$a - 1] = $t[$a + 1]; $t[$a + 1] = ''; }
    if ($tipo === 'q') { $t[$a + 1] = $t[$a - 2]; $t[$a - 2] = ''; }
    // Derechos de enroque: se pierden si el rey o la torre se mueven, o si capturan la torre en su casilla.
    $enr = $e['enroque'];
    $quita = [60 => 'KQ', 4 => 'kq', 63 => 'K', 56 => 'Q', 7 => 'k', 0 => 'q'];
    foreach ([$de, $a] as $s) if (isset($quita[$s])) $enr = str_replace(str_split($quita[$s]), '', $enr);
    $esPeon = strtolower($p) === 'p';
    return ['t' => $t, 'turno' => $yo === 'w' ? 'b' : 'w', 'enroque' => $enr,
        'ep' => $tipo === 'b' ? ($de + $a) >> 1 : -1,
        'medio' => $esPeon || $captura ? 0 : $e['medio'] + 1, 'num' => $e['num'] + ($yo === 'b' ? 1 : 0)];
}

/** Jugadas legales: las que no dejan al propio rey en jaque. */
function ajLegales(array $e): array {
    $o = [];
    foreach (ajPseudo($e) as $m) {
        $n = ajHacer($e, $m); $k = ajRey($n['t'], $e['turno']);
        if ($k >= 0 && !ajAtacada($n['t'], $k, $n['turno'])) $o[] = $m;
    }
    return $o;
}

/** Material insuficiente para dar mate, con los mismos casos que chess.js:
 *  rey contra rey, rey y un caballo o un alfil contra rey, y solo alfiles del mismo color. */
function ajSinMaterial(array $t): bool {
    $n = 0; $cuenta = []; $alfiles = [];
    foreach ($t as $i => $p) {
        if ($p === '') continue; $n++; $k = strtolower($p); $cuenta[$k] = ($cuenta[$k] ?? 0) + 1;
        if ($k === 'b') $alfiles[] = (intdiv($i, 8) + $i % 8) % 2;
    }
    if ($n === 2) return true;
    if ($n === 3 && (($cuenta['b'] ?? 0) === 1 || ($cuenta['n'] ?? 0) === 1)) return true;
    if ($n === count($alfiles) + 2) { $s = array_sum($alfiles); return $s === 0 || $s === count($alfiles); }
    return false;
}
/** ¿Este color, solo con lo que le queda, podría dar mate? (si se le acaba el tiempo al rival y no puede, es tablas) */
function ajPuedeGanar(array $t, string $color): bool {
    $mios = []; foreach ($t as $p) if ($p !== '' && ajColor($p) === $color && strtolower($p) !== 'k') $mios[] = strtolower($p);
    if (!$mios) return false;
    if (count($mios) === 1 && in_array($mios[0], ['b', 'n'], true)) return false;
    return true;
}

/** Clave de la posición para contar repeticiones: piezas, turno, enroques y captura al paso legal. */
function ajClave(array $e): string { return substr(md5(ajFen($e, false)), 0, 12); }

/** Convierte "e2e4" o "e7e8q" en una jugada legal de la posición, o null si no lo es. */
function ajBuscar(array $e, string $uci): ?array {
    if (!preg_match('/^([a-h][1-8])([a-h][1-8])([qrbn]?)$/', $uci, $m)) return null;
    $de = ajIndice($m[1]); $a = ajIndice($m[2]); $cor = $m[3];
    foreach (ajLegales($e) as $j) if ($j[0] === $de && $j[1] === $a && $j[2] === $cor) return $j;
    return null;
}

/** Qué pasa después de una jugada: null si sigue la partida, o [ganador ('w', 'b' o '='), motivo]. */
function ajFinal(array $e, array $claves): ?array {
    $hay = (bool) ajLegales($e);
    if (!$hay) return ajJaque($e) ? [$e['turno'] === 'w' ? 'b' : 'w', 'mate'] : ['=', 'ahogado'];
    if (ajSinMaterial($e['t'])) return ['=', 'material'];
    $k = ajClave($e); $n = 0; foreach ($claves as $c) if ($c === $k) $n++;
    if ($n >= 3) return ['=', 'repeticion'];
    if ($e['medio'] >= 100) return ['=', '50'];
    return null;
}
