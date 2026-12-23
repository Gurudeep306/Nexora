const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], q = data[1];
const P = [0];
for (let i = 0; i < n; i++) P.push(P[i] + data[2 + i]);
const out = [];
for (let k = 0, p = 2 + n; k < q; k++, p += 2) {
  const l = data[p], r = data[p + 1];
  out.push(l <= r ? P[r + 1] - P[l] : P[n] - P[l] + P[r + 1]);
}
console.log(out.join('\n'));
