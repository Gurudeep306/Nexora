const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], T = v[1];
const a = v.slice(2, 2 + n);
let lo = 0, hi = n - 1, cnt = 0;                    // cnt ≤ 2e10: exact in a double
while (lo < hi) {
  const s = a[lo] + a[hi];
  if (s < T) lo++;
  else if (s > T) hi--;
  else if (a[lo] === a[hi]) { const k = hi - lo + 1; cnt += k * (k - 1) / 2; break; }
  else {
    let l2 = lo, h2 = hi;
    while (a[l2] === a[lo]) l2++;
    while (a[h2] === a[hi]) h2--;
    cnt += (l2 - lo) * (hi - h2);
    lo = l2; hi = h2;
  }
}
console.log(String(cnt));
