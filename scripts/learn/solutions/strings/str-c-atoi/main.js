const s = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
let i = 0;
const n = s.length;
while (i < n && s[i] === ' ') i++;
let sign = 1, value = 0;
if (i < n && (s[i] === '+' || s[i] === '-')) { sign = s[i] === '-' ? -1 : 1; i++; }
const CAP = 2 ** 31;
while (i < n && s[i] >= '0' && s[i] <= '9') {
  value = Math.min(CAP, value * 10 + (s.charCodeAt(i) - 48));
  i++;
}
const r = Math.max(-CAP, Math.min(CAP - 1, sign * value));
console.log(String(r === 0 ? 0 : r));
