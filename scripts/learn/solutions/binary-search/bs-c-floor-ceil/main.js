const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], q = v[1];
const a = v.slice(2, 2 + n);
function bound(x, upper) {
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (a[mid] < x || (upper && a[mid] === x)) lo = mid + 1; else hi = mid;
  }
  return lo;
}
const out = [];
for (let t = 0; t < q; t++) {
  const x = v[2 + n + t];
  const r = bound(x, true), l = bound(x, false);
  out.push(`${r > 0 ? a[r - 1] : 'none'} ${l < n ? a[l] : 'none'}`);
}
console.log(out.join('\n'));
