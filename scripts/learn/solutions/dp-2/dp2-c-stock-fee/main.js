const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], f = v[1];
let hold = -v[2], free = 0;
for (let d = 1; d < n; d++) {
  const p = v[2 + d];
  [hold, free] = [Math.max(hold, free - p), Math.max(free, hold + p - f)];   // buy / sell and pay the fee
}
console.log(free);
