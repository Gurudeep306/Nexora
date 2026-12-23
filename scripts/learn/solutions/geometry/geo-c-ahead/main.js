const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const [ox, oy, dx, dy, q] = data;
const ux = dx - ox, uy = dy - oy;                  // the direction you face
const out = [];
for (let i = 0; i < q; i++) {
  const px = data[5 + 2 * i], py = data[6 + 2 * i];
  const d = ux * (px - ox) + uy * (py - oy);       // dot product with O→P
  out.push(d > 0 ? 'AHEAD' : d < 0 ? 'BEHIND' : 'SIDE');
}
console.log(out.join('\n'));
