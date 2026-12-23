// Costs reach about 2 · 10^17 and the hull test multiplies them by slopes, so everything is BigInt.
const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(v[0]), C = BigInt(v[1]);
const h = [];
for (let i = 0; i < n; i++) h.push(BigInt(v[2 + i]));
const M = new Array(n), B = new Array(n);
M[0] = -2n * h[0]; B[0] = h[0] * h[0];
const hull = [0];                                 // lower hull, slopes falling
let head = 0, d = 0n;
for (let i = 1; i < n; i++) {
  const x = h[i];
  while (head + 1 < hull.length && M[hull[head + 1]] * x + B[hull[head + 1]] <= M[hull[head]] * x + B[hull[head]]) head++;
  const j = hull[head];
  d = x * x + C + M[j] * x + B[j];                // the lowest line at x = h[i]
  M[i] = -2n * x; B[i] = d + x * x;
  while (hull.length - head >= 2) {               // drop the last line if it is never lowest
    const a = hull[hull.length - 2], b = hull[hull.length - 1];
    if ((B[i] - B[a]) * (M[a] - M[b]) <= (B[b] - B[a]) * (M[a] - M[i])) hull.pop();
    else break;
  }
  hull.push(i);
}
console.log(d.toString());
