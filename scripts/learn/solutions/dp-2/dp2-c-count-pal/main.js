const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
let total = 0;
for (let c = 0; c < 2 * n - 1; c++) {            // centre: a letter or a gap
  let l = c >> 1, r = l + (c & 1);
  while (l >= 0 && r < n && s[l] === s[r]) {     // grow while the ends match
    total++;
    l--; r++;
  }
}
console.log(total);
