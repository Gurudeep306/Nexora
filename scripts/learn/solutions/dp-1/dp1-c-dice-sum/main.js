const MOD = 1000000007;
const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const ways = new Array(n + 1).fill(0);
ways[0] = 1;
for (let i = 1; i <= n; i++)
  for (let f = 1; f <= 6 && f <= i; f++)            // the last throw showed f
    ways[i] = (ways[i] + ways[i - f]) % MOD;
console.log(ways[n]);
