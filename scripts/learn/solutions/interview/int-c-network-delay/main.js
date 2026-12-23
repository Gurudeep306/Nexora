const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], m = data[1], s = data[2];
const head = new Int32Array(n + 1).fill(-1), nxt = new Int32Array(m), to = new Int32Array(m), wt = new Float64Array(m);
for (let i = 0; i < m; i++) {
  const a = data[3 + 3 * i];
  to[i] = data[4 + 3 * i]; wt[i] = data[5 + 3 * i];
  nxt[i] = head[a]; head[a] = i;
}
// A binary min-heap of [distance, server].
const heap = [];
const push = (d, u) => {
  heap.push([d, u]);
  let i = heap.length - 1;
  while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; }
};
const pop = () => {
  const top = heap[0], last = heap.pop();
  if (heap.length) {
    heap[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let b = i;
      if (l < heap.length && heap[l][0] < heap[b][0]) b = l;
      if (r < heap.length && heap[r][0] < heap[b][0]) b = r;
      if (b === i) break;
      [heap[b], heap[i]] = [heap[i], heap[b]]; i = b;
    }
  }
  return top;
};
const dist = new Float64Array(n + 1).fill(-1); // distances stay below 2^53
push(0, s);
while (heap.length) {
  const [d, u] = pop();
  if (dist[u] >= 0) continue; // already settled more cheaply
  dist[u] = d; // closest unsettled: final
  for (let e = head[u]; e >= 0; e = nxt[e]) if (dist[to[e]] < 0) push(d + wt[e], to[e]);
}
let ans = 0;
for (let v = 1; v <= n; v++) { if (dist[v] < 0) { ans = -1; break; } ans = Math.max(ans, dist[v]); }
console.log(String(ans));
