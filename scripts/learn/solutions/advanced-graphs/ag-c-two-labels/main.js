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
const src = n, snk = n + 1;   // source side = sky, sink side = ground
const f = new Flow(n + 2);
for (let i = 0; i < n; i++) {
  f.add(src, i, data[2 + n + i]);   // b_i: cut when i is ground
  f.add(i, snk, data[2 + i]);       // a_i: cut when i is sky
}
const q = 2 + 2 * n;
for (let i = 0; i < m; i++) {
  const c = data[q + 2 + 3 * i];
  f.add(data[q + 3 * i] - 1, data[q + 1 + 3 * i] - 1, c, c);   // cut when they differ
}
console.log(f.maxflow(src, snk));
