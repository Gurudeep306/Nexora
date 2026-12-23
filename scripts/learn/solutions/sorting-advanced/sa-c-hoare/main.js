const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const p = a[0];
let i = -1, j = n;
for (;;) {
  do j--; while (a[j] > p);
  do i++; while (a[i] < p);
  if (i < j) { const t = a[i]; a[i] = a[j]; a[j] = t; }
  else break;
}
console.log(`${j}\n${a.join(' ')}`);
