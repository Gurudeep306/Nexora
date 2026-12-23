const VAL = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const s = require('fs').readFileSync(0, 'utf8').trim();
let total = 0;
for (let i = 0; i < s.length; i++) {
  if (i + 1 < s.length && VAL[s[i]] < VAL[s[i + 1]]) total -= VAL[s[i]];
  else total += VAL[s[i]];
}
console.log(String(total));
