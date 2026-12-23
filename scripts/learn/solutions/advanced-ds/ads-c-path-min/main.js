const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
let LOG = 1;
while ((1 << LOG) <= n) LOG++;
const INF = 2 ** 31;
const up = [new Int32Array(n + 1)], mn = [new Float64Array(n + 1).fill(INF)];
const depth = new Int32Array(n + 1);
up[0][1] = 1;
for (let v = 2; v <= n; v++) {
  up[0][v] = data[p++];
  mn[0][v] = data[p++];                           // mn[b][v]: weakest bridge on the jump up[b][v]
  depth[v] = depth[up[0][v]] + 1;
}
for (let b = 1; b < LOG; b++) {
  const pu = up[b - 1], pm = mn[b - 1];
  const ru = new Int32Array(n + 1), rm = new Float64Array(n + 1).fill(INF);
  for (let v = 1; v <= n; v++) { ru[v] = pu[pu[v]]; rm[v] = Math.min(pm[v], pm[pu[v]]); }
  up.push(ru); mn.push(rm);
}
const out = [];
for (let i = 0; i < q; i++) {
  let u = data[p++], v = data[p++], best = INF;
  if (depth[u] < depth[v]) [u, v] = [v, u];
  for (let k = depth[u] - depth[v], b = 0; k; b++, k >>= 1)
    if (k & 1) { best = Math.min(best, mn[b][u]); u = up[b][u]; }
  if (u !== v) {
    for (let b = LOG - 1; b >= 0; b--)
      if (up[b][u] !== up[b][v]) {
        best = Math.min(best, mn[b][u], mn[b][v]);
        u = up[b][u]; v = up[b][v];
      }
    best = Math.min(best, mn[0][u], mn[0][v]);    // the last two bridges
  }
  out.push(best);
}
console.log(out.join('\n'));
