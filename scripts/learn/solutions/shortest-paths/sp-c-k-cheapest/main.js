const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) adj[data[2 + 3 * i]].push(data[3 + 3 * i], data[4 + 3 * i]);
const k = data[2 + 3 * m];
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
const pops = new Int32Array(n + 1), out = [];
hpush(0, 1);
while (hk.length && out.length < k) {
  const [c, u] = hpop();
  if (pops[u] >= k) continue; // u already has its k cheapest routes
  pops[u]++;
  if (u === n) out.push(c);
  const a = adj[u];
  for (let e = 0; e < a.length; e += 2) if (pops[a[e]] < k) hpush(c + a[e + 1], a[e]);
}
console.log(out.join(' '));
