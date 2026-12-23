const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, k] = data;
const buf = new Array(k);                // circular buffer holding the window
let head = 0, size = 0, tot = 0;         // tot stays below 2^53, so it is exact
const out = new Array(n);
for (let i = 0; i < n; i++) {
  const x = data[2 + i];
  if (size === k) {                      // the oldest leaves
    tot -= buf[head];
    head = (head + 1) % k;
    size--;
  }
  buf[(head + size++) % k] = x;
  tot += x;
  out[i] = Math.floor(tot / size);
}
console.log(out.join(' '));
