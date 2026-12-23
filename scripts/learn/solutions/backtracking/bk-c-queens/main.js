const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const full = (1 << n) - 1;
function go(r, cols, d1, d2) {
  if (r === n) return 1;
  let total = 0;
  let free = full & ~(cols | d1 | d2);           // squares no queen attacks
  while (free) {
    const b = free & -free;                      // lowest free column
    free ^= b;
    total += go(r + 1, cols | b, ((d1 | b) << 1) & full, (d2 | b) >> 1);
  }
  return total;
}
console.log(go(0, 0, 0, 0));
