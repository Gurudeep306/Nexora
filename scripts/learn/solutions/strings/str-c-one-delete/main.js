const s = require('fs').readFileSync(0, 'utf8').trim();
const pal = (i, j) => {
  while (i < j) if (s[i++] !== s[j--]) return false;
  return true;
};
let i = 0, j = s.length - 1;
while (i < j && s[i] === s[j]) { i++; j--; }
console.log(i >= j || pal(i + 1, j) || pal(i, j - 1) ? 'YES' : 'NO');
