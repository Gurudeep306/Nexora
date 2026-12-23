const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(data[0]);
const full = (1 << n) - 1;
const bad = [];
for (let r = 0; r < n; r++) {
  let m = 0;
  for (let c = 0; c < n; c++) if (data[1 + r][c] === '#') m |= 1 << c;
  bad.push(m);
}
function go(r, cols, d1, d2) {
  if (r === n) return 1;
  let total = 0;
  let free = full & ~(cols | d1 | d2 | bad[r]);   // safe and not broken
  while (free) {
    const b = free & -free;
    free ^= b;
    total += go(r + 1, cols | b, ((d1 | b) << 1) & full, (d2 | b) >> 1);
  }
  return total;
}
console.log(go(0, 0, 0, 0));
