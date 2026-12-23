const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], k = v[1], h = v.slice(2, 2 + n);
const cost = new Array(n).fill(Infinity);
cost[0] = 0;
for (let j = 1; j < n; j++)
  for (let i = Math.max(0, j - k); i < j; i++)                  // the last jump came from i
    cost[j] = Math.min(cost[j], cost[i] + Math.abs(h[j] - h[i]));
console.log(cost[n - 1]);
