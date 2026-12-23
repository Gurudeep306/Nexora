const MOD = 1000000007;
const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const f = [1, 1, 2];
for (let i = 3; i <= n; i++) f.push((2 * f[i - 1] + f[i - 3]) % MOD);
console.log(f[n]);
