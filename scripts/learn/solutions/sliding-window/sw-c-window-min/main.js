const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n);
const dq = new Int32Array(n);
let h = 0, t = 0;
const out = [];
for (let r = 0; r < n; r++) {
  while (t > h && a[dq[t - 1]] >= a[r]) t--;
  dq[t++] = r;
  if (dq[h] === r - k) h++;
  if (r >= k - 1) out.push(a[dq[h]]);
}
console.log(out.join(' '));
