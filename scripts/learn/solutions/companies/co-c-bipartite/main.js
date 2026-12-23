const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) { const a = data[2 + 2 * i], b = data[3 + 2 * i]; adj[a].push(b); adj[b].push(a); }
function solve() {
  const col = new Int8Array(n + 1).fill(-1);
  for (let s = 1; s <= n; s++) {
    if (col[s] >= 0) continue; // every part of the graph
    col[s] = 0;
    const q = [s];
    for (let h = 0; h < q.length; h++) {
      const u = q[h];
      for (const w of adj[u]) {
        if (col[w] < 0) { col[w] = col[u] ^ 1; q.push(w); } // the other team
        else if (col[w] === col[u]) return 'NO'; // a clash
      }
    }
  }
  return 'YES';
}
console.log(solve());
