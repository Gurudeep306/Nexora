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
const b = new Array(n + 1).fill(-1); // heaviest truck that reaches each town so far
b[1] = Infinity;
hpush(-b[1], 1); // the min-heap holds negated values, so the largest comes first
while (hk.length) {
  const [neg, u] = hpop();
  const cur = -neg;
  if (cur < b[u]) continue;
  const a = adj[u];
  for (let e = 0; e < a.length; e += 2) {
    const v = a[e], cand = Math.min(cur, a[e + 1]); // the weakest bridge decides
    if (cand > b[v]) { b[v] = cand; hpush(-cand, v); }
  }
}
console.log(b[n]);
