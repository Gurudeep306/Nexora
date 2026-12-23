const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const S = new Float64Array(n), E = new Float64Array(n);
for (let i = 0; i < n; i++) { S[i] = v[1 + 2 * i]; E[i] = v[2 + 2 * i]; }
S.sort();
E.sort();
// first index with a[i] > x (strict) or a[i] >= x
function bound(a, x, strict) {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (strict ? a[mid] <= x : a[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
const p = 1 + 2 * n, q = v[p];
const out = new Array(q);
for (let t = 0; t < q; t++) {
  const x = v[p + 1 + t];
  out[t] = bound(S, x, true) - bound(E, x, false);
}
console.log(out.join('\n'));
