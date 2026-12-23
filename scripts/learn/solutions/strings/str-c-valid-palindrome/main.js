const s = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
const keep = (c) => /[A-Za-z0-9]/.test(c);
let i = 0, j = s.length - 1, ok = true;
while (i < j) {
  while (i < j && !keep(s[i])) i++;
  while (i < j && !keep(s[j])) j--;
  if (s[i].toLowerCase() !== s[j].toLowerCase()) { ok = false; break; }
  i++;
  j--;
}
console.log(ok ? 'YES' : 'NO');
