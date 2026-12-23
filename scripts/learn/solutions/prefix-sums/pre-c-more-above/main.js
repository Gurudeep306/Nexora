const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], t = data[1];
const first = new Int32Array(2 * n + 3).fill(-2);
let bal = 0, best = 0;
for (let j = 0; j < n; j++) {
  bal += data[2 + j] > t ? 1 : -1;
  if (bal > 0) best = j + 1;
  else if (first[bal + n] !== -2) best = Math.max(best, j - first[bal + n]);
  if (first[bal + n + 1] === -2) first[bal + n + 1] = j;
}
console.log(String(best));
