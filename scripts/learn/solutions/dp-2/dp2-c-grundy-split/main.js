const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const k = v[0], piles = v.slice(1, 1 + k);
let N = 0;
for (const p of piles) if (p > N) N = p;
const g = new Int32Array(N + 1);
for (let x = 3; x <= N; x++) {
  const seen = new Uint8Array(2 * N + 2);
  for (let a = 1; a < x - a; a++) seen[g[a] ^ g[x - a]] = 1;   // split into a and x − a
  let val = 0;
  while (seen[val]) val++;                                    // mex
  g[x] = val;
}
let total = 0;
for (const p of piles) total ^= g[p];
console.log(total ? 'First' : 'Second');
