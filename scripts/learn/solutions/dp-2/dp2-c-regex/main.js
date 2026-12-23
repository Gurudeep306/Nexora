const [t, p] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = t.length, m = p.length;
const M = Array.from({ length: m + 1 }, () => new Uint8Array(n + 1));
M[0][0] = 1;
for (let i = 1; i <= m; i++) {
  const c = p[i - 1];
  if (c === '*') {
    const x = p[i - 2];
    for (let j = 0; j <= n; j++)
      M[i][j] = M[i - 2][j] ||                                        // x* matches nothing
        (j > 0 && (x === '.' || x === t[j - 1]) && M[i][j - 1]) ? 1 : 0; // one more x
  } else {
    for (let j = 1; j <= n; j++)
      M[i][j] = (c === '.' || c === t[j - 1]) && M[i - 1][j - 1] ? 1 : 0;
  }
}
console.log(M[m][n] ? 'YES' : 'NO');
