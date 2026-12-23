const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
let bestL = 0, bestLen = 1;
for (let c = 0; c < 2 * n - 1; c++) {
  let l = c >> 1, r = l + (c & 1);
  while (l >= 0 && r < n && s[l] === s[r]) { l--; r++; }
  const len = r - l - 1;                           // s[l + 1 .. r − 1]
  if (len > bestLen) { bestLen = len; bestL = l + 1; }   // strict: keep the leftmost
}
console.log(s.slice(bestL, bestL + bestLen));
