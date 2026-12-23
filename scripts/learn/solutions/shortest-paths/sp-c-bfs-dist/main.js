const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) adj[data[2 + 2 * i]].push(data[3 + 2 * i]); // one-way
const d = new Array(n + 1).fill(-1);
d[1] = 0;
const q = [1];
for (let head = 0; head < q.length; head++) {
  const u = q[head];
  for (const v of adj[u]) {
    if (d[v] < 0) { // first visit = fewest flights
      d[v] = d[u] + 1;
      q.push(v);
    }
  }
}
console.log(d.slice(1).join(' '));
