const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let a = v.slice(1, 1 + n), out = new Array(n);
const rows = [];
for (let w = 1; w < n; w *= 2) {
  for (let lo = 0; lo < n; lo += 2 * w) {
    const mid = Math.min(lo + w, n), hi = Math.min(lo + 2 * w, n);
    let i = lo, j = mid, k = lo;
    while (i < mid && j < hi) out[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < mid) out[k++] = a[i++];
    while (j < hi) out[k++] = a[j++];
  }
  [a, out] = [out, a];
  rows.push(a.join(' '));
}
console.log(rows.join('\n'));
