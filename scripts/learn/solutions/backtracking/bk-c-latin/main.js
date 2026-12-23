const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(data[0]);
const rowM = new Array(n).fill(0), colM = new Array(n).fill(0);
const cells = [];
let bad = false;
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
  const v = Number(data[1 + r][c]);
  if (v === 0) cells.push([r, c]);
  else if ((rowM[r] >> v) & 1 || (colM[c] >> v) & 1) bad = true;
  else { rowM[r] |= 1 << v; colM[c] |= 1 << v; }
}
function go(k) {
  if (k === cells.length) return 1;
  const [r, c] = cells[k];
  let total = 0;
  for (let v = 1; v <= n; v++) {
    if ((rowM[r] >> v) & 1 || (colM[c] >> v) & 1) continue;   // already in row or column
    rowM[r] |= 1 << v; colM[c] |= 1 << v;
    total += go(k + 1);
    rowM[r] &= ~(1 << v); colM[c] &= ~(1 << v);
  }
  return total;
}
console.log(bad ? 0 : go(0));
