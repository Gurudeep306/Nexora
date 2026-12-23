const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const p = a[n - 1];
let i = -1;
for (let j = 0; j < n - 1; j++)
  if (a[j] <= p) { i++; [a[i], a[j]] = [a[j], a[i]]; }
[a[i + 1], a[n - 1]] = [a[n - 1], a[i + 1]];
console.log(`${i + 1}\n${a.join(' ')}`);
