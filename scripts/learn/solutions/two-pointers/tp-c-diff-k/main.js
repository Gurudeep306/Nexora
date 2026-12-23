const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
let i = 0, j = 1, found = false;
while (j < n) {
  if (i === j) { j++; continue; }
  const d = a[j] - a[i];
  if (d === k) { found = true; break; }
  if (d < k) j++; else i++;
}
console.log(found ? 'YES' : 'NO');
