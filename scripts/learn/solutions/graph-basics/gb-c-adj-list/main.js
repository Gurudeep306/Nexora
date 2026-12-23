const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v); // undirected: the edge goes into both lists
  adj[v].push(u);
}
const out = [];
for (let u = 1; u <= n; u++) {
  const a = adj[u].sort((x, y) => x - y);
  out.push([a.length, ...a].join(' '));
}
console.log(out.join('\n'));
