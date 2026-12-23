const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const a = Int32Array.from(v.slice(1, 1 + n)).sort();
const b = Int32Array.from(v.slice(1 + n, 1 + 2 * n)).sort();
let i = 0, wins = 0;
for (const x of a)
  if (x > b[i]) { wins++; i++; }  // weakest card that still wins
console.log(String(wins));
