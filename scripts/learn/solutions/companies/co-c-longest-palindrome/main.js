const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
let bs = 0, bl = 1;
for (let c = 0; c < 2 * n - 1; c++) {
  let lo = c >> 1, hi = lo + (c & 1); // odd centre or even gap
  while (lo >= 0 && hi < n && s[lo] === s[hi]) { lo--; hi++; }
  const len = hi - lo - 1, st = lo + 1;
  if (len > bl || (len === bl && st < bs)) { bs = st; bl = len; } // longest, then earliest
}
console.log(s.slice(bs, bs + bl));
