const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
const dp = new Float64Array(n), dq = new Int32Array(n);
let head = 0, tail = 0, best = -Infinity;
for (let i = 0; i < n; i++) {
  while (tail > head && dq[head] < i - k) head++;
  dp[i] = a[i] + Math.max(0, tail > head ? dp[dq[head]] : 0);   // extend the best, or start at i
  while (tail > head && dp[dq[tail - 1]] <= dp[i]) tail--;
  dq[tail++] = i;
  best = Math.max(best, dp[i]);
}
console.log(String(best));
