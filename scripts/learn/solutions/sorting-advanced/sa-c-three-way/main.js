const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const piv = a[0];
let lt = 0, i = 0, gt = n - 1;
while (i <= gt) {
  if (a[i] < piv) { [a[lt], a[i]] = [a[i], a[lt]]; lt++; i++; }
  else if (a[i] > piv) { [a[i], a[gt]] = [a[gt], a[i]]; gt--; }
  else i++;
}
console.log(`${lt} ${gt}\n${a.join(' ')}`);
