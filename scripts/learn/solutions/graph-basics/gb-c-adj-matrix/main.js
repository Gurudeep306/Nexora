const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const M = Array.from({ length: n }, () => new Array(n).fill(0));
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i] - 1, v = t[3 + 2 * i] - 1;
  M[u][v] = M[v][u] = 1; // undirected: the table is symmetric
}
console.log(M.map((row) => row.join('')).join('\n'));
