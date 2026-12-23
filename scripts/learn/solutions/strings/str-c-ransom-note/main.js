const [note, mag] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
const cnt = new Array(26).fill(0);
for (const c of mag) cnt[c.charCodeAt(0) - 97]++;
let ok = true;
for (const c of note) {
  if (--cnt[c.charCodeAt(0) - 97] < 0) { ok = false; break; }
}
console.log(ok ? 'YES' : 'NO');
