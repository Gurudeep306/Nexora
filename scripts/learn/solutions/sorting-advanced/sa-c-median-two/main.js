const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const m = v[1 + n];
const b = v.slice(2 + n, 2 + n + m);
const target = Math.floor((n + m - 1) / 2);
let i = 0, j = 0, x = 0;
for (let k = 0; k <= target; k++) {
  if (j >= m || (i < n && a[i] <= b[j])) x = a[i++];
  else x = b[j++];
}
console.log(String(x));
