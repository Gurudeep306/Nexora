const s = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
const ok = (c) => /[A-Za-z0-9]/.test(c);
let lo = 0, hi = s.length - 1, good = true;
while (lo < hi) {
  if (!ok(s[lo])) lo++;
  else if (!ok(s[hi])) hi--;
  else if (s[lo].toLowerCase() !== s[hi].toLowerCase()) { good = false; break; }
  else { lo++; hi--; }
}
console.log(good ? 'YES' : 'NO');
