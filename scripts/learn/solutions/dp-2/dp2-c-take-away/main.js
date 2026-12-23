const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const m = v[0], moves = v.slice(1, 1 + m), q = v[1 + m], qs = v.slice(2 + m, 2 + m + q);
const N = Math.max(...qs);
const win = new Uint8Array(N + 1);                // win[0] = 0: no move
for (let x = 1; x <= N; x++)
  for (const s of moves)
    if (s <= x && !win[x - s]) { win[x] = 1; break; }   // leave the opponent a loss
console.log(qs.map(x => (win[x] ? 'First' : 'Second')).join('\n'));
