const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], a = v.slice(1, 1 + n);
const len = new Array(n).fill(1);      // longest run ending exactly at i
for (let i = 0; i < n; i++)
  for (let j = 0; j < i; j++)
    if (a[j] < a[i] && len[j] + 1 > len[i]) len[i] = len[j] + 1;
console.log(Math.max(...len));
