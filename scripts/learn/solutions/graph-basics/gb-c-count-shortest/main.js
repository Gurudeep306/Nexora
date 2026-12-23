const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}
const MOD = 1000000007;
const dist = new Int32Array(n + 1).fill(-1);
const ways = new Array(n + 1).fill(0);
const q = new Int32Array(n);
let head = 0, tail = 0;
dist[1] = 0;
ways[1] = 1;
q[tail++] = 1;
while (head < tail) {
  const u = q[head++];
  for (const v of adj[u]) {
    if (dist[v] === -1) { dist[v] = dist[u] + 1; q[tail++] = v; }
    if (dist[v] === dist[u] + 1) ways[v] = (ways[v] + ways[u]) % MOD; // u is in the ring just before v
  }
}
console.log(ways[n]);
