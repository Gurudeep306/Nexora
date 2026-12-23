const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
let LOG = 1;
while ((1 << LOG) <= n) LOG++;
const up = [new Int32Array(n + 1)];
const depth = new Int32Array(n + 1);
up[0][1] = 1;                                     // the root points to itself
for (let v = 2; v <= n; v++) {
  up[0][v] = data[p++];
  depth[v] = depth[up[0][v]] + 1;
}
for (let b = 1; b < LOG; b++) {
  const prev = up[b - 1], row = new Int32Array(n + 1);
  for (let v = 1; v <= n; v++) row[v] = prev[prev[v]];
  up.push(row);
}
const out = [];
for (let i = 0; i < q; i++) {
  let u = data[p++], v = data[p++];
  if (depth[u] < depth[v]) [u, v] = [v, u];
  for (let k = depth[u] - depth[v], b = 0; k; b++, k >>= 1) if (k & 1) u = up[b][u];   // level the depths
  if (u !== v) {
    for (let b = LOG - 1; b >= 0; b--)                                                 // biggest jumps first
      if (up[b][u] !== up[b][v]) { u = up[b][u]; v = up[b][v]; }
    u = up[0][u];
  }
  out.push(u);
}
console.log(out.join('\n'));
