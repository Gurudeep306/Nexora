const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
let LOG = 1;
while ((1 << LOG) <= n) LOG++;
const up = [new Int32Array(n + 1)];
const depth = new Int32Array(n + 1);
const dist = new Array(n + 1).fill(0);           // length from the capital (< 2^53)
up[0][1] = 1;
for (let v = 2; v <= n; v++) {
  up[0][v] = data[p++];
  const w = data[p++];
  depth[v] = depth[up[0][v]] + 1;
  dist[v] = dist[up[0][v]] + w;
}
for (let b = 1; b < LOG; b++) {
  const prev = up[b - 1], row = new Int32Array(n + 1);
  for (let v = 1; v <= n; v++) row[v] = prev[prev[v]];
  up.push(row);
}
function lca(u, v) {
  if (depth[u] < depth[v]) [u, v] = [v, u];
  for (let k = depth[u] - depth[v], b = 0; k; b++, k >>= 1) if (k & 1) u = up[b][u];
  if (u === v) return u;
  for (let b = LOG - 1; b >= 0; b--)
    if (up[b][u] !== up[b][v]) { u = up[b][u]; v = up[b][v]; }
  return up[0][u];
}
const out = [];
for (let i = 0; i < q; i++) {
  const u = data[p++], v = data[p++];
  out.push(dist[u] + dist[v] - 2 * dist[lca(u, v)]);
}
console.log(out.join('\n'));
