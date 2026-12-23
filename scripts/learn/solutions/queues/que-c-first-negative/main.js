const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, k] = data;
const a = data.slice(2, 2 + n);
const q = new Int32Array(n);
let h = 0, t = 0;                       // indices of negatives in the window
const out = [];
for (let i = 0; i < n; i++) {
  if (a[i] < 0) q[t++] = i;
  if (h < t && q[h] <= i - k) h++;      // slid out of the window
  if (i >= k - 1) out.push(h < t ? a[q[h]] : 0);
}
console.log(out.join(' '));
