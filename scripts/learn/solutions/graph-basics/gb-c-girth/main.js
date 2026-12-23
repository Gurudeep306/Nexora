const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}
const INF = 1e9;
let best = INF;
const dist = new Int32Array(n + 1), par = new Int32Array(n + 1), q = new Int32Array(n + 1);
for (let s = 1; s <= n; s++) {
  dist.fill(-1);
  let head = 0, tail = 0;
  dist[s] = 0;
  par[s] = 0;
  q[tail++] = s;
  while (head < tail) {
    const u = q[head++];
    if (2 * dist[u] + 1 >= best) break; // nothing deeper can make a shorter loop
    for (const v of adj[u]) {
      if (dist[v] === -1) { dist[v] = dist[u] + 1; par[v] = u; q[tail++] = v; }
      else if (par[u] !== v) best = Math.min(best, dist[u] + dist[v] + 1); // two waves meet
    }
  }
}
console.log(best < INF ? best : -1);
