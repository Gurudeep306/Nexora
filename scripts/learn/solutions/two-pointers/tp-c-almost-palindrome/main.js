const s = require('fs').readFileSync(0, 'utf8').trim();
const isPal = (i, j) => { while (i < j) if (s[i++] !== s[j--]) return false; return true; };
let lo = 0, hi = s.length - 1, ok = true;
while (lo < hi) {
  if (s[lo] !== s[hi]) { ok = isPal(lo + 1, hi) || isPal(lo, hi - 1); break; }
  lo++; hi--;
}
console.log(ok ? 'YES' : 'NO');
