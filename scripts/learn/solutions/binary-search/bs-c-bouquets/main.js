const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], m = v[1], k = v[2];
const b = v.slice(3, 3 + n);
if (m * k > n) {
  console.log(-1);
} else {
  let lo = Infinity, hi = 0;
  for (const x of b) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    let cnt = 0, run = 0;
    for (const x of b) {
      if (x <= mid) { if (++run === k) { cnt++; run = 0; } }
      else run = 0;
    }
    if (cnt >= m) hi = mid; else lo = mid + 1;
  }
  console.log(lo);
}
