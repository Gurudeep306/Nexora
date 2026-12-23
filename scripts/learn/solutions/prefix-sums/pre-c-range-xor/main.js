const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], q = v[1];
const X = new Int32Array(n + 1);
for (let i = 0; i < n; i++) X[i + 1] = X[i] ^ v[2 + i];
const out = [];
for (let k = 0, p = 2 + n; k < q; k++, p += 2) out.push(X[v[p + 1] + 1] ^ X[v[p]]);
console.log(out.join('\n'));
