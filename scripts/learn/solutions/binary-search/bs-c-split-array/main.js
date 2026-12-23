const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
let lo = 0, hi = 0;
for (const x of a) { lo = Math.max(lo, x); hi += x; }
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2);
  let parts = 1, cur = 0;
  for (const x of a) {
    if (cur + x > mid) { parts++; cur = 0; }
    cur += x;
  }
  if (parts <= k) hi = mid; else lo = mid + 1;
}
console.log(lo);
