// worths stay below 2^53, so plain numbers are exact
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], W = v[1];
const best = new Float64Array(W + 1);
for (let i = 0; i < n; i++) {
  const w = v[2 + 2 * i], val = v[3 + 2 * i];
  for (let c = W; c >= w; c--)                           // downward: each item at most once
    if (best[c - w] + val > best[c]) best[c] = best[c - w] + val;
}
console.log(String(best[W]));
