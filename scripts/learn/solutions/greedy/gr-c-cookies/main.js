const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], m = v[1];
const g = Float64Array.from(v.slice(2, 2 + n)).sort();
const s = Float64Array.from(v.slice(2 + n, 2 + n + m)).sort();
let i = 0;                              // least greedy child still unhappy
for (let j = 0; j < m && i < n; j++)
  if (s[j] >= g[i]) i++;                // smallest cookie that is enough
console.log(String(i));
