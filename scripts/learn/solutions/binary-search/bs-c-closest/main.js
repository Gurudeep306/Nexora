const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], q = v[1];
const a = v.slice(2, 2 + n);
const out = [];
for (let t = 0; t < q; t++) {
  const x = v[2 + n + t];
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] < x) lo = mid + 1; else hi = mid;
  }
  let best = lo > 0 ? a[lo - 1] : a[lo];
  if (lo < n && Math.abs(a[lo] - x) < Math.abs(best - x)) best = a[lo];
  out.push(best);
}
console.log(out.join('\n'));
