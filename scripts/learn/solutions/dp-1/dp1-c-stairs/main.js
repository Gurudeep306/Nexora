const MOD = 1000000007;
const n = Number(require('fs').readFileSync(0, 'utf8').trim());
let prev2 = 1, prev1 = 1;              // ways[0], ways[1]
for (let i = 2; i <= n; i++) {
  const cur = (prev1 + prev2) % MOD;   // last move was 1 or 2 steps
  prev2 = prev1; prev1 = cur;
}
console.log(prev1);
