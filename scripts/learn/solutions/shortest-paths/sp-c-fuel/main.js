const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1], C = data[2];
const price = [0, ...data.slice(3, 3 + n)];
const p = 3 + n, adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = data[p + 3 * i], v = data[p + 3 * i + 1], w = data[p + 3 * i + 2];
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
// state (town, litres) as town * (C + 1) + litres
const d = new Array((n + 1) * (C + 1)).fill(Infinity);
const relax = (s, nd) => { if (nd < d[s]) { d[s] = nd; hpush(nd, s); } };
relax(C + 1, 0);
let ans = -1;
while (hk.length) {
  const [c, s] = hpop();
  if (c > d[s]) continue;
  const u = Math.floor(s / (C + 1)), f = s % (C + 1);
  if (u === n) { ans = c; break; }
  if (f < C) relax(s + 1, c + price[u]); // buy one litre
  const a = adj[u];
  for (let e = 0; e < a.length; e += 2) if (f >= a[e + 1]) relax(a[e] * (C + 1) + f - a[e + 1], c); // drive
}
console.log(ans);
