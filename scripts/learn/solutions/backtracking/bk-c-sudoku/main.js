const rows = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).slice(0, 9);
const g = rows.map((s) => [...s].map(Number));
const rowM = new Array(9).fill(0), colM = new Array(9).fill(0), boxM = new Array(9).fill(0);
const boxOf = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);
const bits = (x) => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
  const d = g[r][c];
  if (d) { rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[boxOf(r, c)] |= 1 << d; }
}
function solve() {
  let br = -1, bc = -1, bestFree = 0, bestCnt = 10;
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    if (g[r][c]) continue;
    const fr = ~(rowM[r] | colM[c] | boxM[boxOf(r, c)]) & 0x3fe;   // bits 1..9
    const cnt = bits(fr);
    if (cnt < bestCnt) { bestCnt = cnt; br = r; bc = c; bestFree = fr; }
  }
  if (br < 0) return true;                       // no empty cell left
  if (bestCnt === 0) return false;               // a cell with no digit: dead end
  const b = boxOf(br, bc);
  for (let d = 1; d <= 9; d++) {
    if (!((bestFree >> d) & 1)) continue;
    g[br][bc] = d; rowM[br] |= 1 << d; colM[bc] |= 1 << d; boxM[b] |= 1 << d;
    if (solve()) return true;
    g[br][bc] = 0; rowM[br] &= ~(1 << d); colM[bc] &= ~(1 << d); boxM[b] &= ~(1 << d);
  }
  return false;
}
solve();
console.log(g.map((row) => row.join('')).join('\n'));
