const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], a = v.slice(1, 1 + n);
function line(from, to) {              // houses from .. to - 1
  let prev2 = 0, prev1 = 0;
  for (let i = from; i < to; i++) {
    const cur = Math.max(prev1, prev2 + a[i]);
    prev2 = prev1; prev1 = cur;
  }
  return prev1;
}
console.log(n === 1 ? a[0] : Math.max(line(1, n), line(0, n - 1)));   // leave out first, or last
