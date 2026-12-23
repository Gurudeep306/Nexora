const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
for (let i = 0; i < Math.min(k, n - 1); i++)
  for (let j = 0; j + 1 < n - i; j++)
    if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
console.log(a.join(' '));
