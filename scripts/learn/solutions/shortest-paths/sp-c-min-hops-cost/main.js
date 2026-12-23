const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = data[2 + 3 * i], v = data[3 + 3 * i], w = data[4 + 3 * i];
  adj[u].push([v, w]);
  adj[v].push([u, w]);
}
const hop = new Array(n + 1).fill(-1), cost = new Array(n + 1).fill(Infinity);
hop[1] = 0;
cost[1] = 0;
const q = [1];
for (let head = 0; head < q.length; head++) {
  const u = q[head];
  for (const [v, w] of adj[u]) {
    if (hop[v] < 0) { hop[v] = hop[u] + 1; q.push(v); }
    if (hop[v] === hop[u] + 1 && cost[u] + w < cost[v]) cost[v] = cost[u] + w; // same layer: keep the cheapest
  }
}
console.log(hop[n] < 0 ? '-1' : `${hop[n]} ${cost[n]}`);
