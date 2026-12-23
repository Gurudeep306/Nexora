const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const d = Array.from({ length: n + 1 }, (_, i) => new Array(n + 1).fill(Infinity).fill(0, i, i + 1));
for (let i = 0; i < m; i++) {
  const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
  if (w < d[u][v]) d[u][v] = d[v][u] = w;
}
const L = data[2 + 3 * m];
for (let k = 1; k <= n; k++)
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= n; j++) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
let best = Infinity, who = -1;
for (let i = 1; i <= n; i++) {
  let cnt = 0;
  for (let j = 1; j <= n; j++) if (j !== i && d[i][j] <= L) cnt++;
  if (cnt <= best) { best = cnt; who = i; } // "<=" lets the largest number win ties
}
console.log(who);
