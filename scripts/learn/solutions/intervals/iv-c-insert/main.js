const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const iv = [];
for (let i = 0; i < n; i++) iv.push([v[1 + 2 * i], v[2 + 2 * i]]);
let a = v[1 + 2 * n], b = v[2 + 2 * n];
const out = [];
let i = 0;
while (i < n && iv[i][1] < a) out.push(iv[i++]);
while (i < n && iv[i][0] <= b) { a = Math.min(a, iv[i][0]); b = Math.max(b, iv[i][1]); i++; }
out.push([a, b]);
while (i < n) out.push(iv[i++]);
console.log(out.length + '\n' + out.map((x) => x.join(' ')).join('\n'));
