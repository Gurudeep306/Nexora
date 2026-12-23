const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const m = data[0], A = data[1];
const coins = data.slice(2, 2 + m);
const dp = new Array(A + 1).fill(Infinity); // dp[x] = fewest coins for amount x
dp[0] = 0;
for (let x = 1; x <= A; x++)
  for (const c of coins)
    if (c <= x && dp[x - c] + 1 < dp[x]) dp[x] = dp[x - c] + 1; // c is the last coin
console.log(String(dp[A] === Infinity ? -1 : dp[A]));
