const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
let bestL = 0, bestLen = 1;
for (let c = 0; c < n; c++) {
  for (let e = 0; e < 2; e++) {
    let lo = c, hi = c + e;
    while (lo >= 0 && hi < n && s[lo] === s[hi]) { lo--; hi++; }
    const len = hi - lo - 1;
    if (len > bestLen || (len === bestLen && lo + 1 < bestL)) { bestL = lo + 1; bestLen = len; }
  }
}
console.log(s.slice(bestL, bestL + bestLen));
