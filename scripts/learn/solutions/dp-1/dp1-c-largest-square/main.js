const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = Number(data[0]), c = Number(data[1]);
const row = new Array(c + 1).fill(0);  // row[0] is a sentinel 0
let best = 0;
for (let i = 0; i < r; i++) {
  const s = data[2 + i];
  let diag = 0;                        // old row[j - 1]: the cell up-left
  for (let j = 1; j <= c; j++) {
    const up = row[j];
    row[j] = s[j - 1] === '1' ? 1 + Math.min(row[j], row[j - 1], diag) : 0;
    diag = up;
    best = Math.max(best, row[j]);
  }
}
console.log(best);
