const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], m = v[1];
const A = v.slice(2, 2 + n), B = v.slice(2 + n, 2 + n + m);
const out = [];
let i = 0, j = 0;
while (i < n && j < m) {
  if (A[i] < B[j]) i++;
  else if (A[i] > B[j]) j++;
  else { out.push(A[i]); i++; j++; }
}
console.log(out.length ? out.length + '\n' + out.join(' ') : '0');
