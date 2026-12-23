const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const X = [], Y = [];
for (let i = 0; i < n; i++) { X.push(data[1 + 2 * i]); Y.push(data[2 + 2 * i]); }
const orient = (i, j, qx, qy) => (X[j] - X[i]) * (qy - Y[i]) - (Y[j] - Y[i]) * (qx - X[i]);
const q = data[1 + 2 * n], base = 2 + 2 * n;
const out = [];
for (let k = 0; k < q; k++) {
  const qx = data[base + 2 * k], qy = data[base + 2 * k + 1];
  const a = orient(0, 1, qx, qy), b = orient(0, n - 1, qx, qy);
  if (a < 0 || b > 0) { out.push('OUTSIDE'); continue; }   // outside the wedge at P_0
  let lo = 1, hi = n - 1;                                  // find the wedge P_0, P_lo, P_(lo+1) holding Q
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (orient(0, mid, qx, qy) >= 0) lo = mid; else hi = mid;
  }
  const w = orient(lo, lo + 1, qx, qy);
  if (w < 0) out.push('OUTSIDE');
  else if (w === 0 || (lo === 1 && a === 0) || (lo + 1 === n - 1 && b === 0)) out.push('BOUNDARY');   // far edge, or an edge at P_0
  else out.push('INSIDE');
}
console.log(out.join('\n'));
