const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const k = Number(data[0]), s = data[1];
const cnt = new Array(26).fill(0);
let distinct = 0, l = 0, best = -1;
for (let r = 0; r < s.length; r++) {
  if (cnt[s.charCodeAt(r) - 97]++ === 0) distinct++;
  while (distinct > k) if (--cnt[s.charCodeAt(l++) - 97] === 0) distinct--;
  if (distinct === k && r - l + 1 > best) best = r - l + 1;
}
console.log(String(best));
