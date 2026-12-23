const MOD = 1000000007;
const n = Number(require('fs').readFileSync(0, 'utf8').trim());
let end0 = 1, end1 = 1;                // length 1: "0" and "1"
for (let i = 2; i <= n; i++) {
  const n0 = (end0 + end1) % MOD;      // a 0 may follow anything
  const n1 = end0;                     // a 1 only after a 0
  end0 = n0; end1 = n1;
}
console.log((end0 + end1) % MOD);
