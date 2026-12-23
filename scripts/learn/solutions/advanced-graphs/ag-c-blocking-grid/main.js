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

const tok = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = Number(tok[0]), c = Number(tok[1]);
const g = tok.slice(2, 2 + r);
const INF = 1e9;
const solve = () => {
  const f = new Flow(2 * r * c);   // square v: in = 2v, out = 2v + 1
  let src = 0, snk = 0;
  for (let i = 0; i < r; i++)
    for (let j = 0; j < c; j++) {
      const ch = g[i][j];
      if (ch === '#') continue;
      const v = i * c + j;
      if (ch === 'S') src = 2 * v + 1;
      if (ch === 'E') snk = 2 * v;
      f.add(2 * v, 2 * v + 1, ch === '.' ? 1 : INF);
      for (const [ii, jj] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        if (ii < 0 || ii >= r || jj < 0 || jj >= c || g[ii][jj] === '#') continue;
        if (ch === 'S' && g[ii][jj] === 'E') return -1;
        f.add(2 * v + 1, 2 * (ii * c + jj), INF);
      }
    }
  return f.maxflow(src, snk);
};
console.log(solve());
