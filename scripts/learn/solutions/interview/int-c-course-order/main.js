const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
const indeg = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  const a = data[2 + 2 * i], b = data[3 + 2 * i];
  adj[a].push(b);
  indeg[b]++;
}
// binary min-heap: the smallest ready course first
const h = [];
const push = (x) => {
  h.push(x);
  let i = h.length - 1;
  while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; }
};
const pop = () => {
  const top = h[0], last = h.pop();
  if (h.length) {
    h[0] = last;
    let i = 0;
    for (;;) {
      let s = i; const l = 2 * i + 1, r = l + 1;
      if (l < h.length && h[l] < h[s]) s = l;
      if (r < h.length && h[r] < h[s]) s = r;
      if (s === i) break;
      [h[s], h[i]] = [h[i], h[s]]; i = s;
    }
  }
  return top;
};
for (let u = 1; u <= n; u++) if (indeg[u] === 0) push(u);
const order = [];
while (h.length) {
  const u = pop();
  order.push(u);
  for (const w of adj[u]) if (--indeg[w] === 0) push(w);
}
console.log(order.length < n ? '-1' : order.join(' ')); // short means a cycle
