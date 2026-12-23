const s = require('fs').readFileSync(0, 'utf8').trim();
const cnt = new Array(26).fill(0);
const first = new Array(26).fill(Infinity);
for (let i = 0; i < s.length; i++) {
  const c = s.charCodeAt(i) - 97;
  cnt[c]++;
  if (first[c] === Infinity) first[c] = i;
}
const letters = [];
for (let c = 0; c < 26; c++) if (cnt[c]) letters.push(c);
letters.sort((x, y) => cnt[y] - cnt[x] || first[x] - first[y]);
console.log(letters.map((c) => String.fromCharCode(97 + c).repeat(cnt[c])).join(''));
