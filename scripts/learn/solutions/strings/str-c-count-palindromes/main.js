const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
let total = 0;
for (let c = 0; c < n; c++)
  for (let e = 0; e < 2; e++)
    for (let lo = c, hi = c + e; lo >= 0 && hi < n && s[lo] === s[hi]; lo--, hi++) total++;
console.log(String(total));
