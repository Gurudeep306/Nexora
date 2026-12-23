const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = Float64Array.from(v.slice(1, 1 + n)).sort();
const m = v[1 + n];
const out = [];
for (let i = 0; i < m; i++) {
  const h = v[2 + n + i];
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] < h) lo = mid + 1; else hi = mid;
  }
  out.push(lo);
}
console.log(out.join(' '));
