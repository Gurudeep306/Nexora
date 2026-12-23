const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const total = a.reduce((x, y) => x + y, 0);   // at most 1.8e10: exact in a double
let best = total;
function go(i, s) {                           // s = team A's total so far
  if (i === n - 1) { best = Math.min(best, Math.abs(total - 2 * s)); return; }
  go(i + 1, s + a[i]);                        // a[i] joins team A
  go(i + 1, s);                               // a[i] joins team B
}
go(0, 0);                                     // a[n-1] always in team B
console.log(best);
