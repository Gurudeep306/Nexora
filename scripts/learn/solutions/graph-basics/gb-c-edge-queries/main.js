const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
let p = 0;
const n = t[p++], m = t[p++];
// u * 1e9 + v can pass 2^53, so key by u first, then v
const edges = new Map();
for (let i = 0; i < m; i++) {
  let u = t[p++], v = t[p++];
  if (u > v) [u, v] = [v, u];
  if (!edges.has(u)) edges.set(u, new Set());
  edges.get(u).add(v);
}
const q = t[p++];
const out = [];
for (let i = 0; i < q; i++) {
  let u = t[p++], v = t[p++];
  if (u > v) [u, v] = [v, u];
  const s = edges.get(u);
  out.push(s && s.has(v) ? 'YES' : 'NO');
}
console.log(out.join('\n'));
