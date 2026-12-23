const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  adj[u].push(v);
  adj[v].push(u);
}
const comp = new Int32Array(n + 1);
const q = new Int32Array(n);
let c = 0;
for (let s = 1; s <= n; s++) {
  if (comp[s]) continue;
  c++;
  let head = 0, tail = 0;
  comp[s] = c; // label every node with its component number
  q[tail++] = s;
  while (head < tail) {
    const u = q[head++];
    for (const v of adj[u]) if (!comp[v]) { comp[v] = c; q[tail++] = v; }
  }
}
let p = 2 + 2 * m;
const qn = t[p++];
const out = [];
for (let i = 0; i < qn; i++) {
  const a = t[p++], b = t[p++];
  out.push(comp[a] === comp[b] ? 'YES' : 'NO');
}
console.log(out.join('\n'));
