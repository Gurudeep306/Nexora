const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
const deg = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
  deg[u]++;
  deg[v]++;
}
const removed = new Uint8Array(n + 1);
const q = [];
for (let x = 1; x <= n; x++) if (deg[x] === 1) q.push(x); // leaves are never on a cycle
for (let h = 0; h < q.length; h++) {
  const u = q[h];
  removed[u] = 1;
  for (const v of adj[u]) if (!removed[v] && --deg[v] === 1) q.push(v);
}
for (let i = m - 1; i >= 0; i--) { // the last cable with both ends on the cycle
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  if (!removed[u] && !removed[v]) { console.log(u + ' ' + v); break; }
}
