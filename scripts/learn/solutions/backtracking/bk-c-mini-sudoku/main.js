const rows = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).slice(0, 4);
const rowM = [0, 0, 0, 0], colM = [0, 0, 0, 0], boxM = [0, 0, 0, 0];
const boxOf = (r, c) => Math.floor(r / 2) * 2 + Math.floor(c / 2);
const cells = [];
let bad = false;
for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
  const d = Number(rows[r][c]), b = boxOf(r, c);
  if (d === 0) cells.push([r, c]);
  else if (((rowM[r] | colM[c] | boxM[b]) >> d) & 1) bad = true;   // givens clash
  else { rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d; }
}
function go(k) {
  if (k === cells.length) return 1;
  const [r, c] = cells[k];
  const b = boxOf(r, c), used = rowM[r] | colM[c] | boxM[b];
  let total = 0;
  for (let d = 1; d <= 4; d++) {
    if ((used >> d) & 1) continue;
    rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[b] |= 1 << d;
    total += go(k + 1);
    rowM[r] &= ~(1 << d); colM[c] &= ~(1 << d); boxM[b] &= ~(1 << d);
  }
  return total;
}
console.log(bad ? 0 : go(0));
