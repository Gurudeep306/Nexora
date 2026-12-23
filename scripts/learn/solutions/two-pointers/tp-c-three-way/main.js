const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], p = v[1];
const a = v.slice(2, 2 + n);
let lo = 0, mid = 0, hi = n - 1;
while (mid <= hi) {
  if (a[mid] < p) { const t = a[lo]; a[lo] = a[mid]; a[mid] = t; lo++; mid++; }
  else if (a[mid] === p) mid++;
  else { const t = a[mid]; a[mid] = a[hi]; a[hi] = t; hi--; }
}
console.log(lo + ' ' + mid + '\n' + a.join(' '));
