const n = 3, m = 4;
const dp = Array.from({ length: n }, () => new Array(m).fill(0));
for (let i = 0; i < n; i++) {
  for (let j = 0; j < m; j++) {
    if (i === 0 || j === 0) dp[i][j] = 1;
    else dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
  }
}
console.log(dp[n - 1][m - 1]);
