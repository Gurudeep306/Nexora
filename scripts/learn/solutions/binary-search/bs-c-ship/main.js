const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], D = v[1];
const w = v.slice(2, 2 + n);
function fits(cap) {
  let days = 1, load = 0;
  for (const x of w) {
    if (load + x > cap) { days++; load = 0; }
    load += x;
  }
  return days <= D;
}
let lo = 0, hi = 0;
for (const x of w) { lo = Math.max(lo, x); hi += x; }
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2);
  if (fits(mid)) hi = mid; else lo = mid + 1;
}
console.log(lo);
