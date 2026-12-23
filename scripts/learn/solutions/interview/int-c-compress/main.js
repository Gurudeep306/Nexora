const s = require('fs').readFileSync(0, 'utf8').trim();
const out = [];
for (let i = 0; i < s.length;) {
  let j = i;
  while (j < s.length && s[j] === s[i]) j++; // s[i..j-1] is one run
  out.push(j - i > 1 ? s[i] + (j - i) : s[i]);
  i = j;
}
console.log(out.join(''));
