<?php
/**
 * Efemérides de Wikipedia en español (feed "onthisday" de Wikimedia), con lo de Colombia aparte y primero.
 * La usan /un-dia-como-hoy/ (página para buscadores) y /efemerides.php (datos para la app).
 * Caché por fecha en cache/efemerides/MM-DD.json por 7 días; si la fuente falla se usa la última copia buena.
 * Así Wikimedia recibe como mucho una consulta por fecha cada 7 días, sin importar cuántos usuarios haya.
 */

const EFE_TTL = 7 * 86400;
const EFE_VER = 2;   // 2: guarda también la foto (th) de cada hecho

function efe_traer($url) {
    if (!function_exists('curl_init')) return null;
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3,
        CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 12, CURLOPT_ENCODING => '',
        CURLOPT_USERAGENT => 'PortalHoy/4 (https://acostacaly.com/)',
    ]);
    $r = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    return ($r !== false && $code === 200) ? json_decode($r, true) : null;
}
function efe_item($e) {
    $p = $e['pages'][0] ?? [];
    $txt = trim(preg_replace('/\s+/u', ' ', strip_tags((string) ($e['text'] ?? ''))));
    $txt = preg_replace('/\s*\((en|a la (izquierda|derecha) de) la imagen\)|\s*\(en la imagen[^)]*\)/u', '', $txt);
    if ($txt === '') return null;
    return [
        'y' => isset($e['year']) ? (int) $e['year'] : null,
        't' => $txt,
        'u' => (string) ($p['content_urls']['desktop']['page'] ?? ''),
        'n' => (string) ($p['titles']['normalized'] ?? $p['title'] ?? ''),
        'th' => (string) ($p['thumbnail']['source'] ?? ''),
    ];
}
function efe_limpiar($j) {
    if (!is_array($j)) return null;
    $o = [];
    foreach (['selected', 'events', 'births', 'deaths', 'holidays'] as $k) {
        $o[$k] = array_values(array_filter(array_map('efe_item', is_array($j[$k] ?? null) ? $j[$k] : [])));
    }
    return ($o['selected'] || $o['events']) ? $o : null;
}

/** Datos crudos de una fecha (mes 1-12, día 1-31), o null si no hay ni fuente ni copia. */
function efe_datos($mes, $dia) {
    $mm = sprintf('%02d', $mes); $dd = sprintf('%02d', $dia);
    $DIR = dirname(__DIR__) . '/cache/efemerides';
    $CACHE = "$DIR/$mm-$dd.json";
    $g = is_file($CACHE) ? json_decode((string) @file_get_contents($CACHE), true) : null;
    $E = is_array($g['e'] ?? null) ? $g['e'] : null;
    $vieja = !$E || (int) ($g['v'] ?? 1) < EFE_VER || (time() - (int) ($g['ts'] ?? 0)) > EFE_TTL;
    if ($vieja) {
        $nuevo = efe_limpiar(efe_traer("https://api.wikimedia.org/feed/v1/wikipedia/es/onthisday/all/$mm/$dd"))
              ?? efe_limpiar(efe_traer("https://es.wikipedia.org/api/rest_v1/feed/onthisday/all/$mm/$dd"));
        if ($nuevo) {
            $E = $nuevo;
            if (is_dir($DIR) || @mkdir($DIR, 0755, true))
                @file_put_contents($CACHE, json_encode(['ts' => time(), 'v' => EFE_VER, 'e' => $E], JSON_UNESCAPED_UNICODE), LOCK_EX);
        } elseif ($E) {
            // La fuente falló: se sigue usando la copia, y se vuelve a intentar en una hora (no en cada visita).
            $g['ts'] = time() - EFE_TTL + 3600; $g['v'] = EFE_VER;
            @file_put_contents($CACHE, json_encode($g, JSON_UNESCAPED_UNICODE), LOCK_EX);
        }
    }
    return $E;
}

/** ¿El texto habla de Colombia? Nombres del país, gentilicios, ciudades y departamentos que no se confunden con otros lugares. */
function efe_es_col($t) {
    static $RE = '/(?<![\p{L}-])(Colombia(?! Británica)|colombian[oa]s?|Nueva Granada|neogranadin[oa]s?|Gran Colombia|Bogotá|Medellín(?! \\(Badajoz)|Cali|Barranquilla|Cartagena de Indias|Bucaramanga|Popayán|Tunja|Cúcuta|Santa Marta(?! de)|Manizales|Ibagué|Valledupar|Montería|Sincelejo|Quibdó|Riohacha|Zipaquirá|Boyacá|Antioquia|antioqueñ[oa]s?|Cundinamarca|Quindío|Risaralda|Valle del Cauca|caleñ[oa]s?|barranquiller[oa]s?|bogotan[oa]s?|cartagener[oa]s? de Indias|Eje Cafetero|San Andrés y Providencia|FARC|M-19|Cártel de Medellín|Cártel de Cali|Avianca|Ecopetrol|El Espectador|Gabriel García Márquez|Francisco de Paula Santander|Jorge Eliécer Gaitán|Bogotazo)(?![\p{L}])/u';
    return (bool) preg_match($RE, $t);
}

function efe_por_anio($a) { usort($a, fn($x, $y) => ($y['y'] ?? 0) <=> ($x['y'] ?? 0)); return $a; }

/**
 * Lo de Colombia, sin repetidos: primero los hechos (más recientes arriba), luego nacimientos y fallecimientos.
 * Si un hecho ya cuenta la muerte de alguien ese mismo año, no se repite su "Muere…".
 */
function efe_colombia($E) {
    $hechos = []; $gente = [];
    foreach (['selected', 'events'] as $k) foreach ($E[$k] as $x)
        if (efe_es_col($x['t'])) $hechos[$x['y'] . '|' . $x['t']] = $x + ['pre' => '', 'k' => 'hecho'];
    // Lo más importante arriba: primero lo que Wikipedia destaca del día, luego lo histórico (independencia, batallas,
    // presidentes, fundaciones…) y al final lo demás; dentro de cada grupo, lo más reciente primero.
    $selT = array_flip(array_column($E['selected'], 't'));
    $peso = fn($x) => isset($selT[$x['t']]) ? 2 : (preg_match('/independencia|Constitución|constituyente|presidente|Bolívar|Santander|Nariño|[Bb]atalla|fund[aó]|Gran Colombia|Nueva Granada|Congreso|asesinad|masacre|toma del Palacio|terremoto|tragedia|acuerdo de paz|Premio Nobel/u', $x['t']) ? 1 : 0);
    $hechos = array_values($hechos);
    usort($hechos, fn($a, $b) => [$peso($b), $b['y'] ?? 0] <=> [$peso($a), $a['y'] ?? 0]);
    foreach (['births' => 'Nace ', 'deaths' => 'Muere '] as $k => $pre) foreach ($E[$k] as $x) {
        if (!efe_es_col($x['t'])) continue;
        $nombre = trim(explode(',', $x['t'])[0]);
        $ya = false;
        foreach ($hechos as $hh) if ($hh['y'] === $x['y'] && $nombre !== '' && mb_stripos($hh['t'], $nombre, 0, 'UTF-8') !== false) { $ya = true; break; }
        if (!$ya) $gente[] = $x + ['pre' => $pre, 'k' => $k === 'births' ? 'nace' : 'muere'];
    }
    return array_merge($hechos, efe_por_anio($gente));
}

// Mayúscula inicial (algunos textos de Wikipedia empiezan en minúscula).
function efe_mayus($t) { return mb_strtoupper(mb_substr($t, 0, 1, 'UTF-8'), 'UTF-8') . mb_substr($t, 1, null, 'UTF-8'); }

// Etiqueta corta para "Se conmemora": solo el nombre de la fecha y el país, sin la explicación.
function efe_etiqueta($t) {
    $t = preg_replace('/\s*Por (estados|provincias|regiones|departamentos|comunidades autónomas|regiones autónomas):\s*/iu', ' ', $t);
    $t = preg_replace('/\s*\.?\s*\((véase|en inglés|en [a-zé]+):[^)]*\)/u', '', $t);
    if (preg_match('/^(.+?[^\s.])\.(?=\s*\p{Lu}|\s*$)/u', $t, $m)) $t = $m[1];
    if (preg_match('/^([^:]+):\s*(.+)$/u', $t, $m)) {
        $pais = $m[1];
        do { $antes = $pais; $pais = preg_replace('/^(\p{L}[\p{L} ]*?)\s*\1(?=\s|$)/u', '$1', $pais); } while ($pais !== $antes);
        $t = trim($pais) . ': ' . trim($m[2]);
    }
    $t = trim(preg_replace('/\s+/u', ' ', $t));
    if (mb_strlen($t, 'UTF-8') > 90) $t = rtrim(mb_substr($t, 0, 88, 'UTF-8'), ' ,;:') . '…';
    return efe_mayus($t);
}

/** Fechas que se conmemoran: las de Colombia primero. Devuelve [etiqueta => item]. */
function efe_conmemora($E, $max = 12) {
    $col = []; $otras = [];
    foreach ($E['holidays'] as $x) {
        $e = efe_etiqueta($x['t']);
        if ($e === '' || isset($col[$e]) || isset($otras[$e])) continue;
        if (efe_es_col($x['t'])) $col[$e] = $x; else $otras[$e] = $x;
    }
    return array_slice($col + $otras, 0, $max, true);
}
