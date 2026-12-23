const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const MOD = 1000000007;
const memo = new Array(n + 1).fill(-1);

function ways(i) {
  if (i < 0) return 0;
  if (i === 0) return 1;
  if (memo[i] !== -1) return memo[i];
  return (memo[i] = (ways(i - 1) + ways(i - 2) + ways(i - 3)) % MOD);   // < 3.1e9: exact
}

console.log(String(ways(n)));
