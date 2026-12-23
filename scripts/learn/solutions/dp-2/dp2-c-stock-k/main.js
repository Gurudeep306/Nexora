const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1], p = v.slice(2);
let prev = new Float64Array(n), cur = new Float64Array(n);   // best[t − 1][·], best[t][·]
for (let t = 1; t <= k; t++) {
  let bestBuy = prev[0] - p[0];
  cur[0] = 0;
  for (let d = 1; d < n; d++) {
    cur[d] = Math.max(cur[d - 1], p[d] + bestBuy);   // rest, or sell today
    bestBuy = Math.max(bestBuy, prev[d] - p[d]);     // buy on day d for a later sale
  }
  [prev, cur] = [cur, prev];
}
console.log(prev[n - 1]);
