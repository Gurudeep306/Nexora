const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const c = v.slice(2, 2 + n);
const dp = new Float64Array(n), dq = new Int32Array(n);   // dq: dp values increase front to back
let head = 0, tail = 0;
for (let i = 0; i < n; i++) {
  while (tail > head && dq[head] < i - k) head++;
  dp[i] = c[i] + (i < k ? 0 : dp[dq[head]]);      // first tower, or after the cheapest in reach
  while (tail > head && dp[dq[tail - 1]] >= dp[i]) tail--;
  dq[tail++] = i;
}
let ans = Infinity;
for (let i = n - k; i < n; i++) ans = Math.min(ans, dp[i]);   // the last tower is in the last k
console.log(String(ans));
