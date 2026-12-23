const s = require('fs').readFileSync(0, 'utf8').trim();
let u = '';
for (const c of s) if (!u || u[u.length - 1] !== c) u += c;   // squeeze runs
const n = u.length;
const D = Array.from({ length: n }, () => new Int32Array(n));
for (let i = n - 1; i >= 0; i--) {
  D[i][i] = 1;
  for (let j = i + 1; j < n; j++) {
    let best = D[i][j - 1] + 1;                        // u[j] gets its own turn
    for (let k = i; k < j; k++)
      if (u[k] === u[j])                               // stretch u[k]'s turn to j
        best = Math.min(best, D[i][k] + (k + 1 <= j - 1 ? D[k + 1][j - 1] : 0));
    D[i][j] = best;
  }
}
console.log(D[0][n - 1]);
