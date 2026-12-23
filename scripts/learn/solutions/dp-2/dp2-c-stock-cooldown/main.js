const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let hold = -v[1], sold = -Infinity, rest = 0;
for (let d = 1; d < n; d++) {
  const p = v[1 + d];
  [hold, sold, rest] = [
    Math.max(hold, rest - p),   // keep, or buy after resting
    hold + p,                   // sell what we held
    Math.max(rest, sold),       // rest, or cool down after a sale
  ];
}
console.log(Math.max(sold, rest));
