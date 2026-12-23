const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
let total = 0;
for (const x of a) total += x;
const w = n - k;
if (w === 0) {
  console.log(String(total));
} else {
  let s = 0;
  for (let i = 0; i < w; i++) s += a[i];
  let low = s;
  for (let r = w; r < n; r++) {
    s += a[r] - a[r - w];
    if (s < low) low = s;
  }
  console.log(String(total - low));
}
