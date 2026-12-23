const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
const kinds = new Set(s).size;
const cnt = new Array(26).fill(0);
let have = 0, l = 0, best = n;
for (let r = 0; r < n; r++) {
  if (cnt[s.charCodeAt(r) - 97]++ === 0) have++;
  while (have === kinds) {
    if (r - l + 1 < best) best = r - l + 1;
    if (--cnt[s.charCodeAt(l++) - 97] === 0) have--;
  }
}
console.log(String(best));
