const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}

function solve() {
  const seen = new Uint8Array(n + 1), parent = new Int32Array(n + 1);
  const q = new Int32Array(n);
  for (let s = 1; s <= n; s++) {
    if (seen[s]) continue;
    let head = 0, tail = 0;
    seen[s] = 1;
    q[tail++] = s;
    while (head < tail) {
      const u = q[head++];
      for (const v of adj[u]) {
        if (!seen[v]) { seen[v] = 1; parent[v] = u; q[tail++] = v; }
        else if (v !== parent[u]) return 'YES'; // seen, and not the edge we came in on
      }
    }
  }
  return 'NO';
}

console.log(solve());
