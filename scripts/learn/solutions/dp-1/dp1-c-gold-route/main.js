const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const r = v[0], c = v[1];
const g = [], best = [];
for (let i = 0; i < r; i++) { g.push(v.slice(2 + i * c, 2 + (i + 1) * c)); best.push(new Array(c).fill(0)); }
for (let i = r - 1; i >= 0; i--)       // most gold from (i, j) to the corner
  for (let j = c - 1; j >= 0; j--) {
    let nxt = 0;
    if (i + 1 < r && j + 1 < c) nxt = Math.max(best[i + 1][j], best[i][j + 1]);
    else if (i + 1 < r) nxt = best[i + 1][j];
    else if (j + 1 < c) nxt = best[i][j + 1];
    best[i][j] = g[i][j] + nxt;
  }
let path = '', i = 0, j = 0;
while (i !== r - 1 || j !== c - 1) {   // prefer D whenever it stays optimal
  if (i + 1 < r && (j + 1 >= c || best[i + 1][j] >= best[i][j + 1])) { path += 'D'; i++; }
  else { path += 'R'; j++; }
}
console.log(best[0][0] + '\n' + path);
