const n = 5;
const adj = Array.from({ length: n }, () => []);
for (const [u, v] of [[0, 1], [0, 2], [1, 3], [2, 4]]) { adj[u].push(v); adj[v].push(u); }
const dist = new Array(n).fill(-1);
const q = [0];
dist[0] = 0;
while (q.length) {
  const u = q.shift();
  for (const v of adj[u]) {
    if (dist[v] === -1) { dist[v] = dist[u] + 1; q.push(v); }
  }
}
console.log(dist[4]);
