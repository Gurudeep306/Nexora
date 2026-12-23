const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) adj[t[2 + 2 * i]].push(t[3 + 2 * i]); // one-way: only u -> v
const a = t[2 + 2 * m], b = t[3 + 2 * m];
const seen = new Uint8Array(n + 1);
seen[a] = 1;
const stack = [a];
while (stack.length) {
  const u = stack.pop();
  for (const v of adj[u]) if (!seen[v]) { seen[v] = 1; stack.push(v); }
}
console.log(seen[b] ? 'YES' : 'NO');
