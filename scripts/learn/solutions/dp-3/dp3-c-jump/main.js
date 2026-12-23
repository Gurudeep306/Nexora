const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
const dp = new Float64Array(n), dq = new Int32Array(n);   // dq: dp values decrease front to back
let head = 0, tail = 0;
dp[0] = a[0];
dq[tail++] = 0;
for (let i = 1; i < n; i++) {
  while (dq[head] < i - k) head++;                // too far back to reach i
  dp[i] = a[i] + dp[dq[head]];
  while (tail > head && dp[dq[tail - 1]] <= dp[i]) tail--;   // i is newer and as good
  dq[tail++] = i;
}
console.log(String(dp[n - 1]));
