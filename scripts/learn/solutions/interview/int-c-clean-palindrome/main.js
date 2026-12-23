const s = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
const ok = (c) => /[A-Za-z0-9]/.test(c);
let i = 0, j = s.length - 1, pal = true;
while (i < j) {
  if (!ok(s[i])) { i++; continue; } // skip what does not count
  if (!ok(s[j])) { j--; continue; }
  if (s[i].toLowerCase() !== s[j].toLowerCase()) { pal = false; break; }
  i++; j--;
}
console.log(pal ? 'YES' : 'NO');
