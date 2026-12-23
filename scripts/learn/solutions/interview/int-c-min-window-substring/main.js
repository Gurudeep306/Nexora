const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const need = new Int32Array(26);
for (const c of b) need[c.charCodeAt(0) - 97]++;
let missing = b.length, left = 0, bestL = -1, bestLen = Infinity;
for (let r = 0; r < a.length; r++) {
  if (need[a.charCodeAt(r) - 97]-- > 0) missing--; // a needed copy arrived
  if (missing === 0) {
    while (need[a.charCodeAt(left) - 97] < 0) need[a.charCodeAt(left++) - 97]++; // drop extras on the left
    if (r - left + 1 < bestLen) { bestLen = r - left + 1; bestL = left; } // strictly shorter
    need[a.charCodeAt(left++) - 97]++; missing++; // break it and look further
  }
}
console.log(bestL < 0 ? '-' : a.slice(bestL, bestL + bestLen));
