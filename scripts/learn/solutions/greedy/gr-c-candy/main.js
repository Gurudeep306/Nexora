const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const r = v.slice(1, 1 + n);
const c = new Array(n).fill(1);
for (let i = 1; i < n; i++)
  if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;                 // left rule
for (let i = n - 2; i >= 0; i--)
  if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1); // right rule
let total = 0;
for (const x of c) total += x;
console.log(String(total));
