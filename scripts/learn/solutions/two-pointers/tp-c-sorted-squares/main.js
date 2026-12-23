const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const out = new Array(n);
let lo = 0, hi = n - 1;
for (let w = n - 1; w >= 0; w--) {
  if (Math.abs(a[lo]) > Math.abs(a[hi])) { out[w] = a[lo] * a[lo]; lo++; }
  else { out[w] = a[hi] * a[hi]; hi--; }
}
console.log(out.join(' '));
