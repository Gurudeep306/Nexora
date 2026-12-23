const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const par = new Int32Array(n).fill(-1);
const kids = Array.from({ length: n }, () => []);
for (let i = 1; i < n; i++) { par[i] = v[i] - 1; kids[par[i]].push(i); }
const order = [0];
for (let i = 0; i < order.length; i++) for (const c of kids[order[i]]) order.push(c);
const a = new Int32Array(n), b = new Int32Array(n);   // the two longest chains down from each node
let best = 0;
for (let i = n - 1; i >= 0; i--) {
  const u = order[i];
  best = Math.max(best, a[u] + b[u]);                 // the path that turns at u
  if (u) {
    const p = par[u], x = a[u] + 1;
    if (x > a[p]) { b[p] = a[p]; a[p] = x; } else if (x > b[p]) b[p] = x;
  }
}
console.log(best);
