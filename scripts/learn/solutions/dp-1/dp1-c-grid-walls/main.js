const MOD = 1000000007;
const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = Number(data[0]), c = Number(data[1]);
const row = new Array(c).fill(0);
row[0] = 1;                            // one way to stand at the start (if free)
for (let i = 0; i < r; i++) {
  const s = data[2 + i];
  for (let j = 0; j < c; j++) {
    if (s[j] === '#') row[j] = 0;      // no route enters a wall
    else if (j) row[j] = (row[j] + row[j - 1]) % MOD;
  }
}
console.log(row[c - 1]);
