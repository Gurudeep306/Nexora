const MOD = 1000000007;
const n = Number(require('fs').readFileSync(0, 'utf8').trim());
let a = 1, b = 1;                      // C(i), C(i + 1)
for (let i = 0; i < n; i++) {
  const c = (1 + a + b) % MOD;         // the call itself + both subtrees
  a = b; b = c;
}
console.log(a);
