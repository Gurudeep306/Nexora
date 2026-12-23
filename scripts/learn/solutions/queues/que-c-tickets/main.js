const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, k] = data;
const t = data.slice(2, 2 + n);
let total = 0;                            // stays below 2^53, so it is exact
for (let i = 0; i < n; i++)
  total += i <= k ? Math.min(t[i], t[k]) : Math.min(t[i], t[k] - 1);   // behind k: one round fewer
console.log(String(total));
