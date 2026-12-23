const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const rows = [];
let k = 1;
for (let i = 0; i < n; i++) { rows.push(v.slice(k, k + i + 1)); k += i + 1; }
const best = rows[n - 1].slice();      // from the bottom row: the numbers
for (let i = n - 2; i >= 0; i--)
  for (let j = 0; j <= i; j++) best[j] = rows[i][j] + Math.min(best[j], best[j + 1]);   // better child
console.log(best[0]);
