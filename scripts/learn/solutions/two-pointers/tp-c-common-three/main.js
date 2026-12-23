const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], m = v[1], p = v[2];
const A = v.slice(3, 3 + n), B = v.slice(3 + n, 3 + n + m), C = v.slice(3 + n + m, 3 + n + m + p);
const out = [];
let i = 0, j = 0, k = 0;
while (i < n && j < m && k < p) {
  if (A[i] === B[j] && B[j] === C[k]) {
    const x = A[i];
    out.push(x);
    while (i < n && A[i] === x) i++;
    while (j < m && B[j] === x) j++;
    while (k < p && C[k] === x) k++;
  } else {
    const lo = Math.min(A[i], B[j], C[k]);
    if (A[i] === lo) i++;
    if (B[j] === lo) j++;
    if (C[k] === lo) k++;
  }
}
console.log(out.length ? out.length + '\n' + out.join(' ') : '0');
