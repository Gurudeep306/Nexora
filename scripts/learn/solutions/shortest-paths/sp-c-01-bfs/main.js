const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) adj[data[2 + 3 * i]].push(data[3 + 3 * i], data[4 + 3 * i]);
const d = new Array(n + 1).fill(Infinity);
// a ring buffer as the deque
const cap = 2 * m + 2, dq = new Int32Array(cap);
let head = 0, size = 1;
d[1] = 0;
dq[0] = 1;
while (size > 0) {
  const u = dq[head];
  head = (head + 1) % cap;
  size--;
  const a = adj[u];
  for (let e = 0; e < a.length; e += 2) {
    const v = a[e], w = a[e + 1];
    if (d[u] + w < d[v]) {
      d[v] = d[u] + w;
      if (w === 0) { head = (head - 1 + cap) % cap; dq[head] = v; } // same distance: front
      else dq[(head + size) % cap] = v; // one more: back
      size++;
    }
  }
}
console.log(d.slice(1).map((x) => (x === Infinity ? -1 : x)).join(' '));
