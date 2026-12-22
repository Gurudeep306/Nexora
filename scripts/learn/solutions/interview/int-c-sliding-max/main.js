const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const a = data.slice(2, 2 + n);
const dq = new Int32Array(n); // indices; their values fall front to back
let head = 0, tail = 0;
const out = [];
for (let i = 0; i < n; i++) {
  while (tail > head && a[dq[tail - 1]] <= a[i]) tail--; // can never win again
  dq[tail++] = i;
  if (dq[head] <= i - k) head++; // left the window
  if (i >= k - 1) out.push(a[dq[head]]); // the front is the maximum
}
console.log(out.join(' '));
