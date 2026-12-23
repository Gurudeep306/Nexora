const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}

function solve() {
  const col = new Uint8Array(n + 1);
  const q = new Int32Array(n);
  for (let s = 1; s <= n; s++) {
    if (col[s]) continue;
    let head = 0, tail = 0;
    col[s] = 1;
    q[tail++] = s;
    while (head < tail) {
      const u = q[head++];
      for (const v of adj[u]) {
        if (!col[v]) { col[v] = 3 - col[u]; q[tail++] = v; } // forced: the other colour
        else if (col[v] === col[u]) return 'NO'; // an edge inside one colour: odd cycle
      }
    }
  }
  return 'YES';
}

console.log(solve());
