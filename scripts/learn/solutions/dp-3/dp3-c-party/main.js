const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const par = new Int32Array(n).fill(-1);
const kids = Array.from({ length: n }, () => []);
for (let i = 1; i < n; i++) { par[i] = v[i] - 1; kids[par[i]].push(i); }
const take = v.slice(n, 2 * n), skip = new Array(n).fill(0);   // totals stay below 2^53
const order = [0];                                // BFS order: parents before children
for (let i = 0; i < order.length; i++) for (const c of kids[order[i]]) order.push(c);
for (let i = n - 1; i > 0; i--) {                 // children before parents (order[0] is the root)
  const u = order[i], p = par[u];
  take[p] += skip[u];                             // u's boss comes: u stays home
  skip[p] += Math.max(take[u], skip[u]);          // boss stays home: u is free
}
console.log(String(Math.max(take[0], skip[0])));
