const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const fwd = Array.from({ length: n + 1 }, () => []), rev = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
  fwd[u].push(v, w);
  rev[v].push(u, w); // the arrow turned around
}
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
function dijkstra(adj, s) {
  const d = new Array(n + 1).fill(Infinity);
  d[s] = 0;
  hpush(0, s);
  while (hk.length) {
    const [du, u] = hpop();
    if (du > d[u]) continue;
    const a = adj[u];
    for (let e = 0; e < a.length; e += 2) {
      const v = a[e], nd = du + a[e + 1];
      if (nd < d[v]) { d[v] = nd; hpush(nd, v); }
    }
  }
  return d;
}
const there = dijkstra(fwd, 1), back = dijkstra(rev, 1);
let total = 0n, ok = true;
for (let v = 1; v <= n; v++) {
  if (there[v] === Infinity || back[v] === Infinity) ok = false;
  else total += BigInt(there[v] + back[v]); // the sum can pass 2^53
}
console.log(ok ? total.toString() : '-1');
