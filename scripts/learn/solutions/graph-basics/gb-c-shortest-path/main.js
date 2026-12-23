const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}
// distances measured FROM n, so every step can check "is this one closer?"
const d = new Int32Array(n + 1).fill(-1);
const q = new Int32Array(n);
let head = 0, tail = 0;
d[n] = 0;
q[tail++] = n;
while (head < tail) {
  const u = q[head++];
  for (const v of adj[u]) if (d[v] === -1) { d[v] = d[u] + 1; q[tail++] = v; }
}
if (d[1] === -1) {
  console.log(-1);
} else {
  const path = [1];
  let u = 1;
  while (u !== n) {
    let best = Infinity;
    for (const v of adj[u]) if (d[v] === d[u] - 1 && v < best) best = v; // smallest step that stays shortest
    u = best;
    path.push(u);
  }
  console.log(d[1] + '\n' + path.join(' '));
}
