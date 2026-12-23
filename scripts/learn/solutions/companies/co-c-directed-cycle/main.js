const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], m = data[1];
const adj = Array.from({ length: n + 1 }, () => []);
const indeg = new Int32Array(n + 1);
for (let i = 0; i < m; i++) { const a = data[2 + 2 * i], b = data[3 + 2 * i]; adj[a].push(b); indeg[b]++; }
const q = [];
for (let u = 1; u <= n; u++) if (indeg[u] === 0) q.push(u); // free to go first
for (let h = 0; h < q.length; h++) for (const w of adj[q[h]]) if (--indeg[w] === 0) q.push(w);
console.log(q.length < n ? 'YES' : 'NO'); // stuck tasks mean a cycle
