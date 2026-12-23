const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n), out = new Array(n);
let i = 0, j = n - 1;
for (let k = n - 1; k >= 0; k--) {
  if (Math.abs(a[i]) > Math.abs(a[j])) { out[k] = a[i] * a[i]; i++; }
  else { out[k] = a[j] * a[j]; j--; }
}
console.log(out.join(' '));
