const [t, p] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
const n = t.length, m = p.length;
let ans = -1;
for (let i = 0; i + m <= n && ans === -1; i++) {
  let j = 0;
  while (j < m && t[i + j] === p[j]) j++;
  if (j === m) ans = i;
}
console.log(String(ans));
