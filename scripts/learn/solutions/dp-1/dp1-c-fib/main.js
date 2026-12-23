const MOD = 1000000007;
const n = Number(require('fs').readFileSync(0, 'utf8').trim());
let a = 0, b = 1;                      // F(i), F(i + 1)
for (let i = 0; i < n; i++) {
  const c = (a + b) % MOD;
  a = b; b = c;
}
console.log(a);
