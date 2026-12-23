const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const r = data[0], c = data[1];
const g = (i, j) => data[2 + i * c + j];
const q = data[2 + r * c];
const out = [];
for (let t = 0; t < q; t++) {
  const x = data[3 + r * c + t];
  let i = 0, j = c - 1, found = false; // top-right corner
  while (i < r && j >= 0) {
    const y = g(i, j);
    if (y === x) { found = true; break; }
    if (y > x) j--; // this column is too big from here down
    else i++; // this row is too small from here left
  }
  out.push(found ? 'YES' : 'NO');
}
console.log(out.join('\n'));
