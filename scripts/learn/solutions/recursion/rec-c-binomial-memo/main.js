const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const t = data[0];
const MOD = 1000000007;
const M = Array.from({ length: 1001 }, () => new Int32Array(1001).fill(-1));

function C(n, k) {
  if (k === 0 || k === n) return 1;
  if (M[n][k] !== -1) return M[n][k];                          // shared by every question
  return (M[n][k] = (C(n - 1, k - 1) + C(n - 1, k)) % MOD);    // take it or leave it
}

const out = [];
for (let i = 0; i < t; i++) out.push(C(data[1 + 2 * i], data[2 + 2 * i]));
console.log(out.join('\n'));
