const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const p = [];
for (let i = 0; i < n; i++) p.push([data[1 + 2 * i], data[2 + 2 * i]]);
const upper = (x, y) => y > 0 || (y === 0 && x > 0);   // angle in [0°, 180°)
p.sort((a, b) => {
  const ha = upper(a[0], a[1]), hb = upper(b[0], b[1]);
  if (ha !== hb) return ha ? -1 : 1;                   // the upper half comes first
  const c = a[0] * b[1] - a[1] * b[0];
  if (c !== 0) return c > 0 ? -1 : 1;                  // b counter-clockwise from a: a first
  return (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]);   // nearer first
});
console.log(p.map((q) => q[0] + ' ' + q[1]).join('\n'));
