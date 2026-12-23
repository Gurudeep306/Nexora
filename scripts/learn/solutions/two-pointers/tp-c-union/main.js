const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], m = v[1];
const A = v.slice(2, 2 + n), B = v.slice(2 + n, 2 + n + m);
const out = [];
let i = 0, j = 0;
while (i < n || j < m) {
  let x;
  if (j === m || (i < n && A[i] <= B[j])) x = A[i++];
  else x = B[j++];
  if (out.length === 0 || out[out.length - 1] !== x) out.push(x);
}
console.log(out.length + '\n' + out.join(' '));
