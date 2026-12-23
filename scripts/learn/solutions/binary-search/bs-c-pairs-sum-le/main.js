const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = Float64Array.from(v.slice(2, 2 + n)).sort();
let total = 0;
for (let i = 0; i < n; i++) {
  const lim = k - a[i];
  let lo = i + 1, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] <= lim) lo = mid + 1; else hi = mid;
  }
  total += lo - (i + 1);
}
console.log(String(total));
