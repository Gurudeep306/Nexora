const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], m = v[1];
const A = Float64Array.from(v.slice(2, 2 + n)).sort();
const B = Float64Array.from(v.slice(2 + n, 2 + n + m)).sort();
let i = 0, j = 0, best = Infinity;
while (i < n && j < m) {
  best = Math.min(best, Math.abs(A[i] - B[j]));
  if (A[i] < B[j]) i++; else j++;
}
console.log(String(best));
