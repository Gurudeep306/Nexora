const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const OFF = 1e7, W = 2e7 + 1;
const key = (x, y) => (x + OFF) * W + (y + OFF);
const cnt = new Map();
for (let i = 0; i < n; i++) {
  const x = data[1 + 2 * i], y = data[2 + 2 * i];
  const g = gcd(Math.abs(x), Math.abs(y));
  const k = key(x / g, y / g);                     // the direction, as a reduced vector
  cnt.set(k, (cnt.get(k) || 0) + 1);
}
let total = 0;
for (const [k, c] of cnt) {
  const x = Math.floor(k / W) - OFF, y = (k % W) - OFF;
  total += c * (cnt.get(key(-y, x)) || 0);         // the direction 90° counter-clockwise
}
console.log(String(total));
