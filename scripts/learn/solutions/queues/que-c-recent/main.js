const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0];
const t = data.slice(1, 1 + n);
let head = 0;                              // the queue is t[head .. i]
const out = new Array(n);
for (let i = 0; i < n; i++) {
  while (t[head] < t[i] - 3000) head++;    // too old: leaves from the front
  out[i] = i - head + 1;
}
console.log(out.join(' '));
