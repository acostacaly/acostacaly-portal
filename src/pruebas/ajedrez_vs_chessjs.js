// Compara lib/ajedrez.php con chess.js en miles de partidas al azar.
// Uso: node ajedrez_vs_chessjs.js <ruta a chess.js cjs> <partidas>
const { Chess } = require(process.argv[2]);
const { spawnSync } = require('child_process');
const N = +process.argv[3] || 200;
let rnd = 12345; const azar = n => { rnd = (rnd * 1103515245 + 12345) & 0x7fffffff; return rnd % n; };
const lineas = [], esperado = [];
const FENS = [null, 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
  'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',
  '8/8/8/4k3/8/8/3K4/8 w - - 0 1', '8/8/3k4/8/3P4/8/3K4/8 w - - 0 1', '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'k7/8/8/8/8/8/1B6/K1N5 w - - 0 1'];
for (let g = 0; g < N; g++) {
  const fen0 = FENS[g % FENS.length]; const ch = fen0 ? new Chess(fen0) : new Chess();
  let first = true;
  for (let ply = 0; ply < 400 && !ch.isGameOver(); ply++) {
    const ms = ch.moves({ verbose: true }); const m = ms[azar(ms.length)]; const uci = m.from + m.to + (m.promotion || '');
    const fen = ch.fen(); ch.move(m);
    let fin = null;
    if (ch.isCheckmate()) fin = [ch.turn() === 'w' ? 'b' : 'w', 'mate']; else if (ch.isStalemate()) fin = ['=', 'ahogado'];
    else if (ch.isInsufficientMaterial()) fin = ['=', 'material']; else if (ch.isThreefoldRepetition()) fin = ['=', 'repeticion']; else if (ch.isDrawByFiftyMoves()) fin = ['=', '50'];
    lineas.push(JSON.stringify({ fen, uci, reset: first })); first = false;
    esperado.push({ legales: ms.map(x => x.from + x.to + (x.promotion || '')).sort(), fen, nueva: ch.fen(), final: fin, partida: g, ply });
  }
}
const r = spawnSync('php', [__dirname + '/ajedrez_cli.php'], { input: lineas.join('\n') + '\n', maxBuffer: 1 << 30 });
if (r.status !== 0) { console.error(r.stderr.toString()); process.exit(1); }
const out = r.stdout.toString().trim().split('\n').map(l => JSON.parse(l));
let mal = 0;
for (let i = 0; i < esperado.length; i++) {
  const e = esperado[i], o = out[i], dif = [];
  if (JSON.stringify(e.legales) !== JSON.stringify(o.legales)) dif.push('legales');
  if (e.fen !== o.fen) dif.push('fen ' + o.fen);
  if (e.nueva !== o.nueva) dif.push('nueva ' + o.nueva + ' vs ' + e.nueva);
  if (JSON.stringify(e.final) !== JSON.stringify(o.final)) dif.push('final ' + JSON.stringify(o.final) + ' vs ' + JSON.stringify(e.final));
  if (dif.length) { if (mal++ < 10) console.log('DIF', e.partida, e.ply, e.fen, dif.join(' | ')); }
}
const fins = {}; esperado.forEach(e => { if (e.final) fins[e.final[1]] = (fins[e.final[1]] || 0) + 1; });
console.log(`posiciones ${esperado.length}, diferencias ${mal}, finales`, fins);
process.exit(mal ? 1 : 0);
