const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = t[0], m = t[1];
const adj = Array.from({ length: n + 1 }, () => []);
for (let i = 0; i < m; i++) adj[t[2 + 2 * i]].push(t[3 + 2 * i]); // u's posts reach v
const s = t[2 + 2 * m];
const seen = new Uint8Array(n + 1);
seen[s] = 1;
let count = 1;
const stack = [s];
while (stack.length) {
  const u = stack.pop();
  for (const v of adj[u]) if (!seen[v]) { seen[v] = 1; count++; stack.push(v); } // counted once
}
console.log(count);
