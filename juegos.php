<?php
/**
 * Juegos de la actualidad: palabra y titulares del día, iguales para todos.
 * Se arman una vez al día con las noticias en caché de noticias.php.
 *   juegos.php        → {fecha, palabra:{p, n, ej:[...]}, titulares:[...], lista:[...]}
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=600');
date_default_timezone_set('America/Bogota');
$DIR = __DIR__ . '/cache';
$hoy = date('Y-m-d');
$CF = "$DIR/juegos-$hoy.json";
if (is_file($CF) && !isset($_GET['rehacer'])) { readfile($CF); exit; }

$LISTA = explode(' ', 'ABEJA ABONO ACERO ACTOR AGUJA ALAMO ALDEA ALETA ALTAR ALZAR AMIGO ANCHO ANGEL ANIMO ANTES APODO ARBOL ARENA AREPA ARETE ARROZ ASADO ASTRO ATAJO ATLAS AUDAZ AUTOR AVENA AVISO AYUDA BAHIA BALON BANCO BANDA BARCO BARRO BELLO BICHO BINGO BOLSA BOMBA BORDE BRAZO BREVE BRISA BROMA BRUJA BUENA BUQUE BURRO CABLE CABRA CACAO CAIDA CALDO CALLE CALMA CALOR CAMPO CANAL CANOA CANTO CAPAZ CARNE CARRO CARTA CASCO CAUSA CAZAR CEBRA CERCA CERDO CESTA CHICO CHIVA CICLO CIELO CIFRA CINCO CIRCO CLARO CLASE CLAVE CLIMA COBRE COCHE COFRE COLOR COMER CORAL CORTE COSTA CREMA CRUCE CUERO CUEVA CULPA CURSO DANZA DEBIL DECIR DELTA DESEO DIOSA DISCO DOLOR DONDE DOSIS DRAMA DUCHA DUEÑO DULCE DUQUE ENANO ENERO ENVIO ERROR ETAPA EXITO EXTRA FALDA FALSO FALTA FANGO FAROL FAUNA FELIZ FERIA FIBRA FICHA FIERA FINCA FIRMA FLACO FLORA FONDO FORMA FRESA FRUTA FUEGO GAFAS GALLO GANAR GARZA GASTO GENTE GLOBO GOLPE GORDO GORRA GRADO GRANO GRASA GRAVE GRITO GRUPO GUAPO HABIL HACER HACHA HIELO HIMNO HOGAR HONGO HORNO HOTEL HUEVO HUMOR IGUAL JABON JARRA JAULA JOVEN JUEGO JUGAR JULIO JUNIO JUNTO JUSTO LABIO LAPIZ LARGO LATIR LAVAR LECHE LEJOS LENTO LEONA LETRA LIBRO LIDER LIMON LINEA LISTO LLAMA LLAVE LLENO LOCAL LUCHA LUGAR LUNES MADRE MANGO MARCO MAREO MARZO MAYOR MEDIO MEJOR MENOR MENTA MENTE METAL METRO MIEDO MIRAR MISMO MITAD MOLER MONTE MORAL MORIR MOSCA MOTOR MOVER MUCHO MUJER MUNDO MUSEO MUSGO NACER NADAR NAIPE NARIZ NEGRO NIEVE NOCHE NORTE NOVIA NUEVO NUNCA OLIVA ORDEN OREJA OTOÑO PADRE PAGAR PALMA PANAL PAPEL PARAR PARCE PARED PARTE PASAR PASTA PATIO PAUSA PAVOR PECHO PEDAL PEGAR PEINE PELEA PENAL PERLA PERRO PESCA PIANO PICAR PIEZA PILAR PINTA PINZA PISTA PLACA PLANO PLATA PLATO PLAYA PLAZA PLUMA POBRE PODER POEMA POETA POLVO POLLO PONER PRADO PRESA PRIMA PRISA PULPO PUNTO QUESO RADIO RAMPA RAZON RECTA REGLA REINA RELOJ REMAR RENTA RESTO RIFLE RIVAL ROBAR ROBLE RODAR ROLLO RONDA ROSAL RUANA RUBIO RUEDA RUIDO RUMBO SABIO SABOR SACAR SALIR SALSA SALTO SALUD SANTO SAUCE SECAR SELVA SEÑAL SEÑOR SERIE SIGLO SIGNO SILLA SOBRE SORDO SUAVE SUBIR SUCIO SUDOR SUELO SUEÑO TABLA TALLA TALLO TANGO TARDE TAREA TECHO TECLA TEJER TELAR TEMOR TENAZ TENIS TENOR TERCO TIBIO TIGRE TINTA TINTO TIRAR TOCAR TOMAR TONTO TORRE TORTA TOSCO TOTAL TRAGO TRAJE TRAMA TRAPO TRATO TRAZO TRIBU TRIGO TROPA TRUCO TUMBA TURNO UNIDO UNTAR USADO VAGON VALLE VALOR VAPOR VEJEZ VELOZ VENTA VERDE VIAJE VICIO VIDEO VIEJO VIGOR VIOLA VIRUS VISOR VISTA VIUDO VIVIR VOLAR VOTAR YEGUA YERNO ZANJA ZARPA ZORRO ZURDO');
// Palabras que no sirven para el juego de titulares (vacías o muy genéricas)
$VACIAS = array_flip(explode(' ', 'para como pero porque cuando donde desde hasta entre sobre tras ante contra este esta estos estas esos esas aquel otro otra otros otras todo toda todos todas cada mismo misma solo tambien ademas aunque segun mientras luego antes despues ahora hace tiene tienen tuvo habia haber seria puede pueden dijo dice dicen durante fueron estan estar sido siendo cual cuales quien quienes cuanto mucho mucha muchos muchas poco pocos menos mayor nueva nuevo nuevas nuevos primer primera ultimo ultima años dias horas semana millones parte casos video fotos esto alli aqui sera seran será están está tras ellos ellas sobre segun según'));

function norm($s) { $s = mb_strtolower($s, 'UTF-8'); return strtr($s, ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ú'=>'u','ü'=>'u']); }
// Noticias recientes desde la caché de noticias.php
$items = [];
foreach (glob("$DIR/v3-*.json") ?: [] as $f) {
    if (time() - filemtime($f) > 2 * 86400) continue;
    $feed = substr(basename($f, '.json'), 3);
    foreach (json_decode(file_get_contents($f), true) ?: [] as $it) {
        if (empty($it['title']) || empty($it['date']) || strtotime($it['date']) < time() - 36 * 3600) continue;
        $it['feed'] = $feed; $items[] = $it;
    }
}
// --- Palabra del día: la palabra de la lista que más medios usaron en sus titulares ---
$enLista = array_flip($LISTA);
$GRAMA = array_flip(explode(' ', 'SOBRE DONDE ANTES NUNCA MUCHO MISMO IGUAL JUNTO CERCA LEJOS MAYOR MEJOR MENOR PARTE TOTAL HACER DECIR PODER PONER SALIR PASAR TOMAR SACAR CLARO LISTO MEDIO NUEVO BUENA EXTRA LOCAL GRUPO LUGAR FORMA TARDE NOCHE SERIE LUNES ENERO MARZO JUNIO JULIO CINCO MITAD MUCHO TOTAL'));
$COL = array_flip(['eltiempo','eltiempodep','semana','semanaeco','semanadep','espectador','caracoltv','caracolradio','colombiano','heraldo','elpaiscali','infobaecol','silla','orillas','valora','portafolio','larepublica','bluradio','pulzo','futbolred']);
$hist = is_file("$DIR/juegos-hist.json") ? (json_decode(file_get_contents("$DIR/juegos-hist.json"), true) ?: []) : [];
$prev = array_values(array_diff_key($hist, [$hoy => 1])); $cuenta = []; $ej = [];
foreach ($items as $it) {
    preg_match_all('/[a-záéíóúüñ]+/u', mb_strtolower($it['title'], 'UTF-8'), $m);
    foreach (array_unique($m[0]) as $w) {
        $W = mb_strtoupper(norm($w), 'UTF-8');
        if (mb_strlen($W, 'UTF-8') !== 5 || !isset($enLista[$W]) || isset($GRAMA[$W]) || in_array($W, $prev)) continue;
        $cuenta[$W][$it['feed']] = 1; if (count($ej[$W] ?? []) < 3) $ej[$W][] = ['t' => $it['title'], 'u' => $it['link'], 'src' => $it['feed']];
    }
}
uksort($cuenta, fn($a, $b) => count($cuenta[$b]) <=> count($cuenta[$a]) ?: strcmp($a, $b));
$n = (int) ((strtotime($hoy) - strtotime('2026-11-30')) / 86400) + 1;
$pal = $cuenta ? array_key_first($cuenta) : $LISTA[($n * 97) % count($LISTA)];

// --- Titulares del día: completa la palabra que falta ---
$sig = function ($t) use ($VACIAS) { preg_match_all('/[a-záéíóúüñ]{4,}/u', mb_strtolower($t, 'UTF-8'), $m); return array_values(array_diff(array_unique(array_map('norm', $m[0])), array_keys($VACIAS))); };
foreach ($items as $i => $it) $items[$i]['sig'] = $sig($it['title']);
// importancia = cuántos otros titulares comparten al menos 2 palabras con este
foreach ($items as $i => $a) { $c = 0; global $COL; foreach ($items as $j => $b) if ($i !== $j && $a['feed'] !== $b['feed'] && count(array_intersect($a['sig'], $b['sig'])) >= 2) $c++; $items[$i]['peso'] = $c + (empty($a['image']) ? 0 : 0.5) + (isset($COL[$a['feed']]) ? 4 : 0); }
usort($items, fn($a, $b) => $b['peso'] <=> $a['peso']);
// palabras candidatas: en minúscula en el titular original (evita nombres propios), 5+ letras
$cand = function ($t) use ($VACIAS) {
    preg_match_all('/(?<=\s)[a-záéíóúüñ]{5,}(?=[\s,.:;?!»”"\']|$)/u', $t, $m);
    return array_values(array_filter(array_unique($m[0]), fn($w) => !isset($VACIAS[norm($w)])));
};
$bolsa = []; foreach ($items as $it) foreach ($cand($it['title']) as $w) $bolsa[] = $w;
$bolsa = array_values(array_unique($bolsa));
$tit = []; $usados = [];
foreach ($items as $it) {
    if (count($tit) >= 5) break;
    if (array_intersect($it['sig'], $usados) && count(array_intersect($it['sig'], $usados)) >= 2) continue;
    $cs = $cand($it['title']); if (!$cs) continue;
    usort($cs, fn($a, $b) => mb_strlen($b) <=> mb_strlen($a)); $ok = $cs[0]; $L = mb_strlen($ok);
    $fin = mb_substr(norm($ok), -2);
    $dis = array_values(array_filter($bolsa, fn($w) => norm($w) !== norm($ok) && abs(mb_strlen($w) - $L) <= 3 && !in_array($w, $cs) && mb_substr(norm($w), -2) === $fin));
    if (count($dis) < 3) $dis = array_values(array_filter($bolsa, fn($w) => norm($w) !== norm($ok) && abs(mb_strlen($w) - $L) <= 2 && !in_array($w, $cs) && mb_substr(norm($w), -1) === mb_substr($fin, -1)));
    if (count($dis) < 3) continue;
    mt_srand(crc32($hoy . $it['link'])); shuffle($dis);
    $ops = array_merge([$ok], array_slice($dis, 0, 3)); shuffle($ops);
    $tit[] = ['t' => preg_replace('/(?<=\s)' . preg_quote($ok, '/') . '(?=[\s,.:;?!»”"\']|$)/u', '_____', $it['title'], 1), 'ok' => $ok, 'ops' => $ops, 'u' => $it['link'], 'src' => $it['feed'], 'img' => $it['image'] ?? ''];
    $usados = array_merge($usados, $it['sig']);
}
$out = ['fecha' => $hoy, 'n' => $n, 'palabra' => ['p' => $pal, 'medios' => count($cuenta[$pal] ?? []), 'ej' => $ej[$pal] ?? []], 'titulares' => $tit];
$js = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if (count($tit) >= 3) { @file_put_contents($CF, $js, LOCK_EX); $hist[$hoy] = $pal; @file_put_contents("$DIR/juegos-hist.json", json_encode(array_slice($hist, -60, null, true))); }
echo $js;
