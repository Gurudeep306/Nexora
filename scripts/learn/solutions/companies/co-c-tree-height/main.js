const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const ch = Array.from({ length: n }, () => []);
let root = 0;
for (let i = 0; i < n; i++) { const p = data[1 + i]; if (p < 0) root = i; else ch[p].push(i); }
const depth = new Int32Array(n);
const q = [root]; // BFS: a growing array as the queue, no recursion
let best = 0;
for (let h = 0; h < q.length; h++) {
  const u = q[h];
  if (depth[u] > best) best = depth[u];
  for (const w of ch[u]) { depth[w] = depth[u] + 1; q.push(w); }
}
console.log(String(best));
