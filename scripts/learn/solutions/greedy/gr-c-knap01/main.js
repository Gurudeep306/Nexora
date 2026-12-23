const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], W = v[1];
const dp = new Float64Array(W + 1);             // values stay below 2^53
for (let i = 0; i < n; i++) {
  const w = v[2 + 2 * i], val = v[3 + 2 * i];
  for (let c = W; c >= w; c--)                  // downwards: each item once
    if (dp[c - w] + val > dp[c]) dp[c] = dp[c - w] + val;   // take it
}
console.log(String(dp[W]));
