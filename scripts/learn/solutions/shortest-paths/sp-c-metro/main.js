const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const ids = new Map(); // (station, line) -> node number, after the platforms 1..n
const adj = Array.from({ length: n + 1 }, () => []);
function node(s, c) {
  const key = s * 1048576 + c;
  let id = ids.get(key);
  if (id === undefined) {
    id = adj.length;
    ids.set(key, id);
    adj.push([s, 0]); // get off: free
    adj[s].push(id, 1); // board: one ticket
  }
  return id;
}
for (let i = 0; i < m; i++) {
  const a = node(data[2 + 3 * i], data[4 + 3 * i]), b = node(data[3 + 3 * i], data[4 + 3 * i]);
  adj[a].push(b, 0); // ride along the line: free
  adj[b].push(a, 0);
}
const N = adj.length, d = new Array(N).fill(Infinity);
let edges = 0;
for (const a of adj) edges += a.length / 2;
const cap = 2 * edges + 2, dq = new Int32Array(cap);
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
      if (w === 0) { head = (head - 1 + cap) % cap; dq[head] = v; }
      else dq[(head + size) % cap] = v;
      size++;
    }
  }
}
console.log(d[n] === Infinity ? -1 : d[n]);
