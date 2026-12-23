const s = require('fs').readFileSync(0, 'utf8').trim();
const cnt = new Array(26).fill(0);
for (const c of s) cnt[c.charCodeAt(0) - 97]++;
let ans = -1;
for (let i = 0; i < s.length; i++) {
  if (cnt[s.charCodeAt(i) - 97] === 1) { ans = i; break; }
}
console.log(String(ans));
