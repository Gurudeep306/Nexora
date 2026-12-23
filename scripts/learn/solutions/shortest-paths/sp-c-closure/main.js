const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const r = Array.from({ length: n }, (_, i) => { const row = new Uint8Array(n); row[i] = 1; return row; });
for (let i = 0; i < m; i++) r[data[2 + 2 * i] - 1][data[3 + 2 * i] - 1] = 1;
for (let k = 0; k < n; k++)
  for (let i = 0; i < n; i++)
    if (r[i][k]) // i reaches k, so i reaches all that k reaches
      for (let j = 0; j < n; j++) if (r[k][j]) r[i][j] = 1;
console.log(r.map((row) => row.join('')).join('\n'));
