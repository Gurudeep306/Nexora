const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
let l = 0, zeros = 0, best = 0;
for (let r = 0; r < n; r++) {
  if (a[r] === 0) zeros++;
  while (zeros > 1) if (a[l++] === 0) zeros--;
  if (r - l > best) best = r - l;
}
console.log(String(best));
