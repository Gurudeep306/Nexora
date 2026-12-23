const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const x = [], y = [];
for (let i = 0; i < n; i++) { x.push(data[1 + 2 * i]); y.push(data[2 + 2 * i]); }
let best = n <= 2 ? n : 0;
const c = new Map();
for (let i = 0; n > 2 && i < n; i++) {
  c.clear();
  let top = 0;
  for (let j = 0; j < n; j++) {
    if (j === i) continue;
    let dx = x[j] - x[i], dy = y[j] - y[i];
    const g = gcd(Math.abs(dx), Math.abs(dy));
    dx /= g; dy /= g;
    if (dx < 0 || (dx === 0 && dy < 0)) { dx = -dx; dy = -dy; }
    const key = dx * 100000 + (dy + 50000);
    const v = (c.get(key) ?? 0) + 1;
    c.set(key, v);
    if (v > top) top = v;
  }
  best = Math.max(best, top + 1);
}
console.log(best);
