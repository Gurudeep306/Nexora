const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const x = (i) => data[1 + 2 * i], y = (i) => data[2 + 2 * i];
let left = false, right = false;
for (let i = 0; i < n; i++) {
  const a = (i + n - 1) % n, b = (i + 1) % n;          // the corner i, with its neighbours
  const c = (x(i) - x(a)) * (y(b) - y(i)) - (y(i) - y(a)) * (x(b) - x(i));
  if (c > 0) left = true;
  if (c < 0) right = true;
}
console.log(left && right ? 'NO' : 'YES');
