const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const pivot = a[n - 1];
let i = 0;
for (let j = 0; j < n - 1; j++) {
  if (a[j] < pivot) { const t = a[i]; a[i] = a[j]; a[j] = t; i++; }
}
const t = a[i]; a[i] = a[n - 1]; a[n - 1] = t;
console.log(i + '\n' + a.join(' '));
