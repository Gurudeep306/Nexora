const MOD = 1000000007;
const [r, c] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const row = new Array(c).fill(1);      // the top row: one route each
for (let i = 1; i < r; i++)
  for (let j = 1; j < c; j++) row[j] = (row[j] + row[j - 1]) % MOD;   // above + left
console.log(row[c - 1]);
