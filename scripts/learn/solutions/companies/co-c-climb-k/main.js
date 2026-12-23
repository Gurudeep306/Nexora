const [n, k] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const MOD = 1000000007;
const ways = new Array(n + 1).fill(0);
ways[0] = 1;
let window = 1; // ways[i-k .. i-1]
for (let i = 1; i <= n; i++) {
  ways[i] = window;
  window = (window + ways[i]) % MOD;
  if (i - k >= 0) window = (window - ways[i - k] + MOD) % MOD; // slide: drop the oldest
}
console.log(String(ways[n]));
