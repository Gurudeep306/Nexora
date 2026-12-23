const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const k = Number(data[0]), s = data[1];
const cnt = new Array(26).fill(0);
let l = 0, best = 0, maxc = 0;
for (let r = 0; r < s.length; r++) {
  const c = s.charCodeAt(r) - 65;
  if (++cnt[c] > maxc) maxc = cnt[c];              // never lowered: see the editorial
  while (r - l + 1 - maxc > k) cnt[s.charCodeAt(l++) - 65]--;
  if (r - l + 1 > best) best = r - l + 1;
}
console.log(String(best));
