const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const h = v.slice(1, 1 + n);
const out = new Array(n).fill(0);
let i = 0, j = n - 1, lmax = 0, rmax = 0;
while (i < j) {
  if (h[i] < h[j]) { lmax = Math.max(lmax, h[i]); out[i] = lmax - h[i]; i++; }
  else { rmax = Math.max(rmax, h[j]); out[j] = rmax - h[j]; j--; }
}
console.log(out.join(' '));
