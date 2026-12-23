const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const [ax, ay, bx, by, n] = data;
const ux = bx - ax, uy = by - ay;
let left = 0, right = 0, on = 0;
for (let i = 0; i < n; i++) {
  const px = data[5 + 2 * i], py = data[6 + 2 * i];
  const c = ux * (py - ay) - uy * (px - ax);       // orient(A, B, P)
  if (c > 0) left++;
  else if (c < 0) right++;
  else on++;
}
console.log(`${left} ${right} ${on}`);
