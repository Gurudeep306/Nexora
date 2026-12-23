const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let low = Infinity, best = 0;
for (let i = 1; i <= n; i++) {
  best = Math.max(best, v[i] - low);   // sell today after the cheapest earlier day
  low = Math.min(low, v[i]);
}
console.log(best);
