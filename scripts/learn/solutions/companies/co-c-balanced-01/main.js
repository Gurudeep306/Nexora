const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const first = new Int32Array(2 * n + 1).fill(-2); // running sum s lives at s + n; -2 = not seen
first[n] = -1; // sum 0 before the array starts
let p = 0, best = 0;
for (let i = 0; i < n; i++) {
  p += data[i + 1] === '1' ? 1 : -1;
  if (first[p + n] !== -2) best = Math.max(best, i - first[p + n]);
  else first[p + n] = i; // keep only the earliest position
}
console.log(String(best));
