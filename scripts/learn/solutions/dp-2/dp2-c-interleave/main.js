const [a, b, c] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = a.length, m = b.length;
if (n + m !== c.length) console.log('NO');
else {
  const can = new Uint8Array(m + 1);
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      if (i === 0 && j === 0) { can[0] = 1; continue; }
      const fromA = i > 0 && can[j] && a[i - 1] === c[i + j - 1];       // row i − 1
      const fromB = j > 0 && can[j - 1] && b[j - 1] === c[i + j - 1];   // row i
      can[j] = fromA || fromB ? 1 : 0;
    }
  console.log(can[m] ? 'YES' : 'NO');
}
