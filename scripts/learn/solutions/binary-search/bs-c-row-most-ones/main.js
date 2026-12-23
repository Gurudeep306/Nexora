const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const r = v[0], c = v[1];
let j = c, best = 0, row = -1;
for (let i = 0; i < r; i++) {
  const base = 2 + i * c;
  while (j > 0 && v[base + j - 1] === 1) { j--; best = c - j; row = i; }
}
console.log(`${row} ${best}`);
