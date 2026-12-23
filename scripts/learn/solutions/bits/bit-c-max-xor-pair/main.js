const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const n = Number(data[p++]);
const a = new Int32Array(n);
for (let i = 0; i < n; i++) a[i] = Number(data[p++]);
const zero = new Int32Array(30 * n + 2), one = new Int32Array(30 * n + 2);   // 0 means "no child"
let size = 1;
for (let i = 0; i < n; i++) {
  let cur = 0;
  for (let b = 29; b >= 0; b--) {
    const kids = (a[i] >> b) & 1 ? one : zero;
    if (!kids[cur]) kids[cur] = size++;
    cur = kids[cur];
  }
}
let best = 0;
for (let i = 0; i < n; i++) {
  let cur = 0, x = 0;
  for (let b = 29; b >= 0; b--) {
    const want = (a[i] >> b) & 1 ? zero : one;   // the opposite bit makes this XOR bit 1
    if (want[cur]) { x |= 1 << b; cur = want[cur]; }
    else cur = (want === one ? zero : one)[cur];
  }
  if (x > best) best = x;
}
console.log(best);
