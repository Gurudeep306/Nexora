const s = require('fs').readFileSync(0, 'utf8').trim();
const out = [];
let i = 0;
while (i < s.length) {
  let j = i;
  while (j < s.length && s[j] === s[i]) j++;
  out.push(s[i] + (j - i));
  i = j;
}
console.log(out.join(''));
