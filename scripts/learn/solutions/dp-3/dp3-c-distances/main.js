const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const par = new Int32Array(n).fill(-1);
const kids = Array.from({ length: n }, () => []);
for (let i = 1; i < n; i++) { par[i] = v[i] - 1; kids[par[i]].push(i); }
const order = [0];
for (let i = 0; i < order.length; i++) for (const c of kids[order[i]]) order.push(c);
const sz = new Float64Array(n).fill(1), down = new Float64Array(n), ans = new Float64Array(n);
for (let i = n - 1; i > 0; i--) {                 // children first
  const u = order[i], p = par[u];
  sz[p] += sz[u];
  down[p] += down[u] + sz[u];                     // sums stay below 2^53
}
ans[0] = down[0];
for (let i = 1; i < n; i++) {                     // parents first: move the root to c
  const c = order[i];
  ans[c] = ans[par[c]] - sz[c] + (n - sz[c]);
}
console.log(Array.from(ans, String).join(' '));
