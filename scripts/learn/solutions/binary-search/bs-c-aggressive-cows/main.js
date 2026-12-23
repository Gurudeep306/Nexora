const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const p = Float64Array.from(v.slice(2, 2 + n)).sort();
let lo = 1, hi = p[n - 1] - p[0];
while (lo < hi) {
  const mid = lo + Math.ceil((hi - lo) / 2);
  let cnt = 1, last = p[0];
  for (let i = 1; i < n; i++) if (p[i] - last >= mid) { cnt++; last = p[i]; }
  if (cnt >= k) lo = mid; else hi = mid - 1;
}
console.log(lo);
