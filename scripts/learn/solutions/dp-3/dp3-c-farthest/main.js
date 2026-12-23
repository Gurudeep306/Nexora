const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const par = new Int32Array(n).fill(-1);
const kids = Array.from({ length: n }, () => []);
for (let i = 1; i < n; i++) { par[i] = v[i] - 1; kids[par[i]].push(i); }
const order = [0];
for (let i = 0; i < order.length; i++) for (const c of kids[order[i]]) order.push(c);
const d1 = new Int32Array(n), d2 = new Int32Array(n), via = new Int32Array(n).fill(-1), up = new Int32Array(n);
for (let i = n - 1; i > 0; i--) {                 // the two longest chains down
  const u = order[i], p = par[u], h = d1[u] + 1;
  if (h > d1[p]) { d2[p] = d1[p]; d1[p] = h; via[p] = u; } else if (h > d2[p]) d2[p] = h;
}
for (let i = 1; i < n; i++) {                     // the longest path that starts upward
  const c = order[i], p = par[c];
  const other = via[p] === c ? d2[p] : d1[p];     // p's best chain that avoids c
  up[c] = 1 + Math.max(up[p], other);
}
const out = new Array(n);
for (let u = 0; u < n; u++) out[u] = Math.max(d1[u], up[u]);
console.log(out.join(' '));
