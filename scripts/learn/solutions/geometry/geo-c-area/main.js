const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const x = (i) => data[1 + 2 * i], y = (i) => data[2 + 2 * i];
let s = 0;
for (let i = 0; i < n; i++) {
  const j = (i + 1) % n;
  s += x(i) * y(j) - x(j) * y(i);                 // cross(P_i, P_(i+1))
}
s = Math.abs(s);                                  // twice the area
console.log(Math.floor(s / 2) + (s % 2 ? '.5' : ''));
