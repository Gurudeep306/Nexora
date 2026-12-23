const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let inv = 0;
for (let i = 0; i < n; i++)
  for (let j = i + 1; j < n; j++)
    if (a[i] > a[j]) inv++;
let newMin = 0, m = a[0];
for (let i = 1; i < n; i++) if (a[i] < m) { newMin++; m = a[i]; }
console.log(String(inv + (n - 1) - newMin));
