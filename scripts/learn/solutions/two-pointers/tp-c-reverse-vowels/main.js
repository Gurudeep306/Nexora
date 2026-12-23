const s = require('fs').readFileSync(0, 'utf8').trim().split('');
const V = new Set('aeiouAEIOU');
let lo = 0, hi = s.length - 1;
while (lo < hi) {
  if (!V.has(s[lo])) lo++;
  else if (!V.has(s[hi])) hi--;
  else { const t = s[lo]; s[lo++] = s[hi]; s[hi--] = t; }
}
console.log(s.join(''));
