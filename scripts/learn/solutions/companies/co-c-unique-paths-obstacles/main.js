const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const r = Number(data[0]), c = Number(data[1]);
const MOD = 1000000007;
const dp = new Array(c).fill(0);
dp[0] = 1; // the start, if free (checked below)
for (let i = 0; i < r; i++) {
  const row = data[2 + i];
  for (let j = 0; j < c; j++) {
    if (row[j] === '#') dp[j] = 0; // no path through a block
    else if (j) dp[j] = (dp[j] + dp[j - 1]) % MOD; // from above + from the left
  }
}
console.log(String(dp[c - 1]));
