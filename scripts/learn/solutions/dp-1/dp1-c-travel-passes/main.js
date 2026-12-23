const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], days = v.slice(1, 1 + n);
const [p1, p7, p30] = v.slice(1 + n, 4 + n);
const last = days[n - 1];
const travel = new Uint8Array(last + 1);
for (const d of days) travel[d] = 1;
const best = new Array(last + 1).fill(0);
for (let d = 1; d <= last; d++) {
  if (!travel[d]) { best[d] = best[d - 1]; continue; }
  best[d] = Math.min(best[d - 1] + p1, best[Math.max(0, d - 7)] + p7, best[Math.max(0, d - 30)] + p30);   // ends today
}
console.log(best[last]);
