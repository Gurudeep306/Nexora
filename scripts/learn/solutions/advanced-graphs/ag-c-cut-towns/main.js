// Dinic's max flow: build BFS levels from the source, then push blocking
// flow along level-increasing arcs; repeat until the sink is unreachable.
// Capacities stay below 2^53, so plain numbers are exact.
class Flow {
  constructor(n) { this.n = n; this.g = Array.from({ length: n }, () => []); this.to = []; this.cap = []; }
  add(u, v, c, rc = 0) {
    this.g[u].push(this.to.length); this.to.push(v); this.cap.push(c);
    this.g[v].push(this.to.length); this.to.push(u); this.cap.push(rc);
  }
  maxflow(s, t) {
    const { g, to, cap, n } = this;
    let flow = 0;
    for (;;) {
      const level = new Int32Array(n).fill(-1);
      level[s] = 0;
      const q = [s];
      for (let h = 0; h < q.length; h++) {
        const u = q[h];
        for (const i of g[u]) if (cap[i] > 0 && level[to[i]] < 0) { level[to[i]] = level[u] + 1; q.push(to[i]); }
      }
      if (level[t] < 0) return flow;
      const it = new Int32Array(n);
      const dfs = (u, f) => {
        if (u === t) return f;
        for (; it[u] < g[u].length; it[u]++) {
          const i = g[u][it[u]], v = to[i];
          if (cap[i] <= 0 || level[v] !== level[u] + 1) continue;
          const d = dfs(v, Math.min(f, cap[i]));
          if (d > 0) { cap[i] -= d; cap[i ^ 1] += d; return d; }
        }
        return 0;
      };
      for (let d; (d = dfs(s, Infinity)) > 0; ) flow += d;
    }
  }
}

const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, m] = data;
const INF = 1e15;
const f = new Flow(2 * n + 2);   // town v: in = 2v, out = 2v + 1
for (let v = 1; v <= n; v++) f.add(2 * v, 2 * v + 1, v === 1 || v === n ? INF : data[1 + v]);
let direct = false;
const p = 2 + n;
for (let i = 0; i < m; i++) {
  const u = data[p + 2 * i], v = data[p + 1 + 2 * i];
  if ((u === 1 && v === n) || (u === n && v === 1)) direct = true;
  f.add(2 * u + 1, 2 * v, INF);
  f.add(2 * v + 1, 2 * u, INF);
}
console.log(direct ? -1 : f.maxflow(3, 2 * n));
