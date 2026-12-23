const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1], a = v.slice(2);
// sums up to 2·10^13 stay exact in a double (below 2^53)
const best = new Float64Array(n + 1);
for (let j = 1; j <= n; j++) {
  let mx = 0;
  for (let L = 1; L <= Math.min(k, j); L++) {          // last block a[j-L .. j-1]
    if (a[j - L] > mx) mx = a[j - L];
    const c = best[j - L] + mx * L;
    if (c > best[j]) best[j] = c;
  }
}
console.log(String(best[n]));
