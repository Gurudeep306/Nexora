const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const full = (1 << n) - 1;
function go(cols, d1, d2) {
  if (cols === full) return 1; // a queen in every row
  let cnt = 0;
  let free = full & ~(cols | d1 | d2); // safe columns in this row
  while (free) {
    const bit = free & -free; // lowest safe column
    free ^= bit;
    cnt += go(cols | bit, ((d1 | bit) << 1) & full, (d2 | bit) >> 1); // diagonals move one column per row
  }
  return cnt;
}
console.log(String(go(0, 0, 0)));
