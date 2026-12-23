const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], m = v[1];
const A = v.slice(2, 2 + n), B = v.slice(2 + n, 2 + n + m);
const need = Math.floor((n + m + 1) / 2);
let i = 0, j = 0, x = 0;
for (let step = 0; step < need; step++) {
  if (j === m || (i < n && A[i] <= B[j])) x = A[i++];
  else x = B[j++];
}
console.log(String(x));
