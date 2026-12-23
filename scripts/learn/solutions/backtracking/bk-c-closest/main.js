const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], T = v[1];
const a = v.slice(2, 2 + n);
let best = T;                                   // the empty subset
function go(i, s) {
  best = Math.min(best, Math.abs(s - T));
  if (s - T >= best || i === n) return;         // sums only grow: no better below
  go(i + 1, s + a[i]);                          // take a[i]
  go(i + 1, s);                                 // skip a[i]
}
go(0, 0);
console.log(best);
