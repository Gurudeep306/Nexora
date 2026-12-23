const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const k = Number(data[0]), s = data[1];
const cnt = new Array(26).fill(0);
let distinct = 0, good = 0;
for (let r = 0; r < s.length; r++) {
  if (cnt[s.charCodeAt(r) - 97]++ === 0) distinct++;
  if (r >= k && --cnt[s.charCodeAt(r - k) - 97] === 0) distinct--;
  if (r >= k - 1 && distinct === k) good++;
}
console.log(String(good));
