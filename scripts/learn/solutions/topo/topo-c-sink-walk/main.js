const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const nxt = new Int32Array(n + 1);
for (let i = 0; i < m; i++) {
  const u = t[2 + 2 * i], v = t[3 + 2 * i];
  if (nxt[u] === 0 || v < nxt[u]) nxt[u] = v; // keep the smallest way out of u
}
let u = t[2 + 2 * m], steps = 0;
while (nxt[u]) { // no cycle, so this stops within n - 1 steps
  u = nxt[u];
  steps++;
}
console.log(u + ' ' + steps);
