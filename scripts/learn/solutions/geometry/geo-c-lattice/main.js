const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const x = (i) => data[1 + 2 * i], y = (i) => data[2 + 2 * i];
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
let twice = 0, boundary = 0;
for (let i = 0; i < n; i++) {
  const j = (i + 1) % n;
  twice += x(i) * y(j) - x(j) * y(i);                              // shoelace
  boundary += gcd(Math.abs(x(j) - x(i)), Math.abs(y(j) - y(i)));   // lattice points on this edge, not counting P_i
}
twice = Math.abs(twice);
const inside = (twice - boundary + 2) / 2;                         // Pick: A = I + B/2 − 1
console.log(`${inside} ${boundary}`);
