// Intercepts reach about 10^15 and the hull test multiplies them by slopes, so everything is BigInt.
const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(v[0]), a = BigInt(v[1]), b = BigInt(v[2]), c = BigInt(v[3]);
const M = [0n], Bl = [0n];                        // line of j = 0: y = 0
let head = 0, S = 0n, dp = 0n;
for (let i = 0; i < n; i++) {
  S += BigInt(v[4 + i]);
  while (head + 1 < M.length && M[head + 1] * S + Bl[head + 1] >= M[head] * S + Bl[head]) head++;
  dp = M[head] * S + Bl[head] + a * S * S + b * S + c;   // the highest line at x = S
  const m = -2n * a * S, bb = dp + a * S * S - b * S;
  while (M.length - head >= 2) {                  // drop the last line if it is never on top
    const k = M.length, m1 = M[k - 2], b1 = Bl[k - 2], m2 = M[k - 1], b2 = Bl[k - 1];
    if ((bb - b1) * (m2 - m1) >= (b2 - b1) * (m - m1)) { M.pop(); Bl.pop(); } else break;
  }
  M.push(m); Bl.push(bb);
}
console.log(dp.toString());
