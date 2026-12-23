const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const par = new Int32Array(n).fill(-1);
const kids = Array.from({ length: n }, () => []);
for (let i = 1; i < n; i++) { par[i] = v[i] - 1; kids[par[i]].push(i); }
const order = [0];
for (let i = 0; i < order.length; i++) for (const c of kids[order[i]]) order.push(c);
const inn = new Int32Array(n).fill(1), out = new Int32Array(n);   // guard at u / no guard at u
for (let i = n - 1; i > 0; i--) {
  const u = order[i], p = par[u];
  inn[p] += Math.min(inn[u], out[u]);             // p watches the path to u
  out[p] += inn[u];                               // u must watch it
}
console.log(Math.min(inn[0], out[0]));
