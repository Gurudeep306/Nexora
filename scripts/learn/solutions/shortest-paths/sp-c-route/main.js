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
const dn = new Array(n + 1).fill(Infinity); // distance to n
dn[n] = 0;
hpush(0, n);
while (hk.length) {
  const [du, u] = hpop();
  if (du > dn[u]) continue;
  const a = adj[u];
  for (let k = 0; k < a.length; k += 2) {
    const v = a[k], nd = du + a[k + 1];
    if (nd < dn[v]) { dn[v] = nd; hpush(nd, v); }
  }
}
if (dn[1] === Infinity) console.log(-1);
else {
  const route = [1];
  for (let u = 1; u !== n;) {
    let best = Infinity;
    const a = adj[u];
    for (let k = 0; k < a.length; k += 2) if (dn[a[k]] + a[k + 1] === dn[u]) best = Math.min(best, a[k]); // still on a shortest route
    route.push((u = best));
  }
  console.log(`${dn[1]}\n${route.length}\n${route.join(' ')}`);
}
