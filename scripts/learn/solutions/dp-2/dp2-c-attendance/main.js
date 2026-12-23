const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const MOD = 1000000007;
let a0 = 1, a1 = 0, a2 = 0, b0 = 0, b1 = 0, b2 = 0;   // [A so far][L at the end]
for (let d = 0; d < n; d++) {
  const noA = (a0 + a1 + a2) % MOD, oneA = (b0 + b1 + b2) % MOD;
  [a0, a1, a2, b0, b1, b2] = [noA, a0, a1, (noA + oneA) % MOD, b0, b1];   // P / L / A or P / L
}
console.log((a0 + a1 + a2 + b0 + b1 + b2) % MOD);
