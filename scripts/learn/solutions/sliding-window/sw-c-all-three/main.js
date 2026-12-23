const s = require('fs').readFileSync(0, 'utf8').trim();
const cnt = [0, 0, 0];
let l = 0, count = 0;
for (let r = 0; r < s.length; r++) {
  cnt[s.charCodeAt(r) - 97]++;
  while (cnt[0] && cnt[1] && cnt[2]) cnt[s.charCodeAt(l++) - 97]--;
  count += l;
}
console.log(String(count));
