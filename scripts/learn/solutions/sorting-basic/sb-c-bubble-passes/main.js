const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
if (n === 1) {
  console.log('0');
} else {
  const idx = Array.from({ length: n }, (_, i) => i);
  idx.sort((x, y) => a[x] - a[y] || x - y);
  let d = 0;
  for (let p = 0; p < n; p++) if (idx[p] - p > d) d = idx[p] - p;
  console.log(String(Math.min(d + 1, n - 1)));
}
