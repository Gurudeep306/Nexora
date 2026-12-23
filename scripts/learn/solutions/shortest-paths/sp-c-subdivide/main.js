const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
const link = (a, b) => { adj[a].push(b); adj[b].push(a); };
for (let i = 0; i < m; i++) {
  const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
  let prev = u;
  for (let k = 1; k < w; k++) { // w - 1 new towns in the middle
    adj.push([]);
    const x = adj.length - 1;
    link(prev, x);
    prev = x;
  }
  link(prev, v);
}
const d = new Array(adj.length).fill(-1);
d[1] = 0;
const q = [1];
for (let head = 0; head < q.length; head++) {
  const u = q[head];
  for (const v of adj[u]) if (d[v] < 0) { d[v] = d[u] + 1; q.push(v); }
}
console.log(d.slice(1, n + 1).join(' '));
