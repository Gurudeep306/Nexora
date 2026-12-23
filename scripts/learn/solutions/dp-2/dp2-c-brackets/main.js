const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
const D = Array.from({ length: n + 1 }, () => new Int32Array(n + 1));   // pieces s[i..j)
for (let i = n - 1; i >= 0; i--)
  for (let j = i + 1; j <= n; j++) {
    let best = 1 + D[i + 1][j];                          // s[i] gets an inserted partner
    if (s[i] === '(' || s[i] === '[') {
      const want = s[i] === '(' ? ')' : ']';
      for (let k = i + 1; k < j; k++)
        if (s[k] === want) best = Math.min(best, D[i + 1][k] + D[k + 1][j]);   // s[i] matches s[k]
    }
    D[i][j] = best;
  }
console.log(D[0][n]);
