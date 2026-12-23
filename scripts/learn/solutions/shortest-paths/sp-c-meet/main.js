const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
  adj[u].push(v, w);
  adj[v].push(u, w);
}
const a = data[2 + 3 * m], b = data[3 + 3 * m];
// A binary min-heap of (key, node) pairs; keys are distances.
const hk = [], hv = [];
function hpush(k, v) {
  let i = hk.length;
  hk.push(k); hv.push(v);
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (hk[p] <= k) break;
    hk[i] = hk[p]; hv[i] = hv[p];
    i = p;
  }
  hk[i] = k; hv[i] = v;
}
function hpop() { // returns [key, node]
  const top = [hk[0], hv[0]];
  const lk = hk.pop(), lv = hv.pop();
  const n = hk.length;
  if (n > 0) {
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= n) break;
      if (c + 1 < n && hk[c + 1] < hk[c]) c++;
      if (hk[c] >= lk) break;
      hk[i] = hk[c]; hv[i] = hv[c];
      i = c;
    }
    hk[i] = lk; hv[i] = lv;
  }
  return top;
}
function dijkstra(s) {
  const d = new Array(n + 1).fill(Infinity);
  d[s] = 0;
  hpush(0, s);
  while (hk.length) {
    const [du, u] = hpop();
    if (du > d[u]) continue;
    const g = adj[u];
    for (let e = 0; e < g.length; e += 2) {
      const v = g[e], nd = du + g[e + 1];
      if (nd < d[v]) { d[v] = nd; hpush(nd, v); }
    }
  }
  return d;
}
const da = dijkstra(a), db = dijkstra(b);
let best = Infinity;
for (let v = 1; v <= n; v++) best = Math.min(best, Math.max(da[v], db[v])); // the later friend decides
console.log(best === Infinity ? -1 : best);
