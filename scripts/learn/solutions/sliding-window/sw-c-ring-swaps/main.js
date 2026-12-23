const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let m = 0;
for (const x of a) m += x;
if (m === 0) {
  console.log('0');
} else {
  let z = 0;
  for (let i = 0; i < m; i++) if (a[i] === 0) z++;
  let best = z;
  for (let s = 1; s < n; s++) {
    if (a[(s + m - 1) % n] === 0) z++;
    if (a[s - 1] === 0) z--;
    if (z < best) best = z;
  }
  console.log(String(best));
}
