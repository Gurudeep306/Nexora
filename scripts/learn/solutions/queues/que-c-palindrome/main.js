const line = require('fs').readFileSync(0, 'utf8').split('\n')[0];
const s = line.toLowerCase().replace(/[^a-z0-9]/g, '');
// Two indices walking inward do the deque's job: pop front and pop back.
let lo = 0, hi = s.length - 1, ok = true;
while (lo < hi) {
  if (s[lo] !== s[hi]) { ok = false; break; }   // mirror characters differ
  lo++;
  hi--;
}
console.log(ok ? 'YES' : 'NO');
