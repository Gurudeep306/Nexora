const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) adj[data[2 + 3 * i]].push(data[3 + 3 * i], data[4 + 3 * i]);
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
// state = (city, coupon used?); stored as 2 * city + used
const d = new Array(2 * n + 2).fill(Infinity);
const relax = (s, nd) => { if (nd < d[s]) { d[s] = nd; hpush(nd, s); } };
relax(2, 0);
while (hk.length) {
  const [du, s] = hpop();
  if (du > d[s]) continue;
  const u = s >> 1, used = s & 1, a = adj[u];
  for (let e = 0; e < a.length; e += 2) {
    const v = a[e], w = a[e + 1];
    relax(2 * v + used, du + w); // pay full price
    if (!used) relax(2 * v + 1, du + Math.floor(w / 2)); // spend the coupon here
  }
}
console.log(Math.min(d[2 * n], d[2 * n + 1]));
