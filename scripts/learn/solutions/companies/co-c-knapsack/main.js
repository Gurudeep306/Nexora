const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], W = data[1];
const best = new Float64Array(W + 1); // values up to 10^11: exact
for (let i = 0; i < n; i++) {
  const w = data[2 + 2 * i], v = data[3 + 2 * i];
  for (let c = W; c >= w; c--) { // downwards: each item at most once
    const t = best[c - w] + v; // take it
    if (t > best[c]) best[c] = t;
  }
}
console.log(String(best[W]));
