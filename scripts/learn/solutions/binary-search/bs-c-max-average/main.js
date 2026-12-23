const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
let lo = Infinity, hi = -Infinity;
for (const x of a) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
const prev = new Float64Array(n + 1);
for (let it = 0; it < 60; it++) {
  const mid = (lo + hi) / 2;
  let pre = 0, best = 0, ok = false;
  for (let i = 0; i < n; i++) {
    pre += a[i] - mid;
    prev[i + 1] = pre;
    if (i + 1 >= k) {
      best = Math.min(best, prev[i + 1 - k]);
      if (pre - best >= 0) { ok = true; break; }
    }
  }
  if (ok) lo = mid; else hi = mid;
}
console.log(lo.toFixed(6));
