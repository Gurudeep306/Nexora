const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const x = (i) => data[1 + 2 * i], y = (i) => data[2 + 2 * i];
let out = '';
for (let i = 1; i + 1 < n; i++) {
  // (P[i] − P[i−1]) × (P[i+1] − P[i])
  const c = (x(i) - x(i - 1)) * (y(i + 1) - y(i)) - (y(i) - y(i - 1)) * (x(i + 1) - x(i));
  out += c > 0 ? 'L' : c < 0 ? 'R' : 'S';
}
console.log(out);
