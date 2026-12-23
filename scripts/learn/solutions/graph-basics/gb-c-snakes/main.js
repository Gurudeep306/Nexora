const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const N = t[0], k = t[1];
const jump = new Int32Array(N + 1);
for (let x = 0; x <= N; x++) jump[x] = x;
for (let i = 0; i < k; i++) jump[t[2 + 2 * i]] = t[3 + 2 * i];
const dist = new Int32Array(N + 1).fill(-1);
const q = new Int32Array(N + 1);
let head = 0, tail = 0;
dist[1] = 0;
q[tail++] = 1;
while (head < tail) {
  const u = q[head++];
  for (let d = 1; d <= 6 && u + d <= N; d++) {
    const v = jump[u + d]; // where you end up after any snake or ladder
    if (dist[v] === -1) { dist[v] = dist[u] + 1; q[tail++] = v; }
  }
}
console.log(dist[N]);
