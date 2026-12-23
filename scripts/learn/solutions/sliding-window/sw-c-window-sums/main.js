const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
let s = 0;                                          // |s| ≤ 2e14: exact in a double
for (let i = 0; i < k; i++) s += a[i];
const out = [s];
for (let r = k; r < n; r++) {
  s += a[r] - a[r - k];
  out.push(s);
}
console.log(out.join(' '));
