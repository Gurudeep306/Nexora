const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const m = v[0], moves = v.slice(1, 1 + m), k = v[1 + m], piles = v.slice(2 + m, 2 + m + k);
let N = 0;
for (const p of piles) if (p > N) N = p;
const g = new Int32Array(N + 1);
for (let x = 1; x <= N; x++) {
  const seen = new Uint8Array(16);
  for (const s of moves) if (s <= x) seen[g[x - s]] = 1;
  let val = 0;
  while (seen[val]) val++;                         // mex: smallest value no move reaches
  g[x] = val;
}
let total = 0;
for (const p of piles) total ^= g[p];
console.log(total ? 'First' : 'Second');
