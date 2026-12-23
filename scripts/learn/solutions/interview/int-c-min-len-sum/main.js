const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], S = data[1];
const a = data.slice(2, 2 + n);
let tot = 0, left = 0, best = n + 1;
for (let r = 0; r < n; r++) {
  tot += a[r]; // widen on the right
  while (tot >= S) { // still enough: try narrower
    best = Math.min(best, r - left + 1);
    tot -= a[left++];
  }
}
console.log(String(best <= n ? best : 0));
