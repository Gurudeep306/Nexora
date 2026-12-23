const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], d = data[1];
const w = data.slice(2, 2 + n);
function days(cap) { // greedy: fill each day as much as fits
  let used = 1, load = 0;
  for (const x of w) {
    if (load + x > cap) { used++; load = 0; }
    load += x;
  }
  return used;
}
let lo = 0, hi = 0;
for (const x of w) { if (x > lo) lo = x; hi += x; }
while (lo < hi) { // first capacity with days <= d
  const mid = Math.floor((lo + hi) / 2);
  if (days(mid) <= d) hi = mid; else lo = mid + 1;
}
console.log(String(lo));
