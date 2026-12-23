const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], h = v.slice(1, 1 + n);
const cost = new Array(n).fill(0);
for (let j = 1; j < n; j++) {
  cost[j] = cost[j - 1] + Math.abs(h[j] - h[j - 1]);                          // from j - 1
  if (j >= 2) cost[j] = Math.min(cost[j], cost[j - 2] + Math.abs(h[j] - h[j - 2]));   // from j - 2
}
console.log(cost[n - 1]);
