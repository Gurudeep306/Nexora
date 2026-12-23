const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const r = v[0], c = v[1];
const row = new Array(c).fill(Infinity);
row[0] = 0;
let k = 2;
for (let i = 0; i < r; i++)
  for (let j = 0; j < c; j++) {
    const from = j === 0 ? row[j] : Math.min(row[j], row[j - 1]);   // above, or left
    row[j] = v[k++] + from;
  }
console.log(row[c - 1]);
