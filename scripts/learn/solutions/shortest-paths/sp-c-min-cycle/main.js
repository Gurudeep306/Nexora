const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const w = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(Infinity));
for (let i = 0; i < m; i++) {
  const u = data[2 + 3 * i], v = data[3 + 3 * i], c = data[4 + 3 * i];
  if (c < w[u][v]) w[u][v] = w[v][u] = c;
}
const d = w.map((row) => row.slice());
for (let i = 1; i <= n; i++) d[i][i] = 0;
let best = Infinity;
for (let k = 1; k <= n; k++) {
  // d[i][j] still avoids k and every node above it
  for (let i = 1; i < k; i++) {
    if (w[k][i] === Infinity) continue;
    for (let j = i + 1; j < k; j++) best = Math.min(best, d[i][j] + w[j][k] + w[k][i]);
  }
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= n; j++) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
}
console.log(best === Infinity ? -1 : best);
