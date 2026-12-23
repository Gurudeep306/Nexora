const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const a = data[2 + 3 * i], b = data[3 + 3 * i], w = data[4 + 3 * i];
  adj[a].push(b, w); adj[b].push(a, w); // pairs: (neighbour, cost)
}
const dist = new Float64Array(n + 1).fill(Infinity); // at most 10^14: exact
const hd = [], hu = []; // a min-heap of (distance, junction) in two arrays
function push(d, u) {
  hd.push(d); hu.push(u);
  let i = hd.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (hd[p] <= hd[i]) break;
    [hd[p], hd[i]] = [hd[i], hd[p]]; [hu[p], hu[i]] = [hu[i], hu[p]]; i = p;
  }
}
function pop() {
  const d = hd[0], u = hu[0];
  const ld = hd.pop(), lu = hu.pop();
  if (hd.length) {
    hd[0] = ld; hu[0] = lu;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let s = i;
      if (l < hd.length && hd[l] < hd[s]) s = l;
      if (r < hd.length && hd[r] < hd[s]) s = r;
      if (s === i) break;
      [hd[s], hd[i]] = [hd[i], hd[s]]; [hu[s], hu[i]] = [hu[i], hu[s]]; i = s;
    }
  }
  return [d, u];
}
dist[1] = 0; push(0, 1);
while (hd.length) {
  const [d, u] = pop();
  if (d > dist[u]) continue; // an old entry: skip
  const e = adj[u];
  for (let k = 0; k < e.length; k += 2) {
    const w = e[k], nd = d + e[k + 1];
    if (nd < dist[w]) { dist[w] = nd; push(nd, w); }
  }
}
console.log(dist[n] === Infinity ? '-1' : String(dist[n]));
