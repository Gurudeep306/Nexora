const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
function frac(p, q) {
  if (q < 0) { p = -p; q = -q; }
  const g = gcd(Math.abs(p), q);
  p /= g; q /= g;
  return q === 1 ? String(p) : `${p}/${q}`;
}
const q = data[0];
const out = [];
for (let i = 0; i < q; i++) {
  const [ax, ay, bx, by, cx, cy, dx, dy] = data.slice(1 + 8 * i, 9 + 8 * i);
  const ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy;
  const den = ux * vy - uy * vx;                          // cross(B − A, D − C)
  if (den === 0) {
    const on = ux * (cy - ay) - uy * (cx - ax) === 0;    // is C on line AB?
    out.push(on ? 'SAME' : 'PARALLEL');
    continue;
  }
  const num = (cx - ax) * vy - (cy - ay) * vx;            // cross(C − A, D − C)
  // X = A + (num / den)·(B − A), written over the common denominator den
  out.push(frac(ax * den + num * ux, den) + ' ' + frac(ay * den + num * uy, den));
}
console.log(out.join('\n'));
