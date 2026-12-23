const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];

function solve() {
  if (m !== n - 1) return 'NO'; // a tree on n nodes has exactly n - 1 edges
  const adj = Array.from({ length: n + 1 }, () => []);
  for (let i = 0; i < m; i++) {
    const u = t[2 + 2 * i], v = t[3 + 2 * i];
    adj[u].push(v);
    adj[v].push(u);
  }
  const seen = new Uint8Array(n + 1);
  const q = [1];
  seen[1] = 1;
  for (let h = 0; h < q.length; h++) for (const v of adj[q[h]]) if (!seen[v]) { seen[v] = 1; q.push(v); }
  return q.length === n ? 'YES' : 'NO'; // ... and is connected
}

console.log(solve());
