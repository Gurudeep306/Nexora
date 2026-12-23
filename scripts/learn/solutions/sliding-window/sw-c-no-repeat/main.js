const s = require('fs').readFileSync(0, 'utf8').trim();
const last = new Array(26).fill(-1);
let l = 0, best = 0;
for (let r = 0; r < s.length; r++) {
  const c = s.charCodeAt(r) - 97;
  if (last[c] >= l) l = last[c] + 1;
  last[c] = r;
  if (r - l + 1 > best) best = r - l + 1;
}
console.log(String(best));
