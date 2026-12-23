const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], W = v[1];
const best = new Array(W + 1).fill(0);
for (let i = 0; i < n; i++) {
  const w = v[2 + 2 * i], val = v[3 + 2 * i];
  for (let c = w; c <= W; c++)         // upward: copies of this kind allowed
    if (best[c - w] + val > best[c]) best[c] = best[c - w] + val;
}
console.log(best[W]);
