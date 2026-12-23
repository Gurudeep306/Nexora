const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let hold = -v[1], free = 0;
for (let d = 1; d < n; d++) {
  const p = v[1 + d];
  [hold, free] = [Math.max(hold, free - p), Math.max(free, hold + p)];   // buy / sell
}
console.log(free);
