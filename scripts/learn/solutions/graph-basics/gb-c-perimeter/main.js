const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const R = Number(t[0]), C = Number(t[1]);
const g = t.slice(2, 2 + R);
const land = (r, c) => r >= 0 && r < R && c >= 0 && c < C && g[r][c] === '1';
let p = 0;
for (let r = 0; r < R; r++) {
  for (let c = 0; c < C; c++) {
    if (g[r][c] !== '1') continue;
    // a side not facing another land cell is part of the outline
    if (!land(r - 1, c)) p++;
    if (!land(r + 1, c)) p++;
    if (!land(r, c - 1)) p++;
    if (!land(r, c + 1)) p++;
  }
}
console.log(p);
