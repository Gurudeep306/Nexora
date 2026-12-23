const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
  adj[u].push(v, w);
  adj[v].push(u, w);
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
const d = new Array(2 * n + 2).fill(Infinity); // state = 2 * town + parity of roads used so far
d[2] = 0;
hpush(0, 2);
while (hk.length) {
  const [du, s] = hpop();
  if (du > d[s]) continue;
  const u = s >> 1, p = s & 1, a = adj[u];
  for (let e = 0; e < a.length; e += 2) {
    const ts = 2 * a[e] + (1 - p), nd = du + a[e + 1]; // every road flips the parity
    if (nd < d[ts]) { d[ts] = nd; hpush(nd, ts); }
  }
}
console.log(d[2 * n] === Infinity ? -1 : d[2 * n]);
