const MOD = 1000000007;
const s = require('fs').readFileSync(0, 'utf8').trim();
let prev2 = 1, prev1 = s[0] !== '0' ? 1 : 0;   // ways[0], ways[1]
for (let i = 2; i <= s.length; i++) {
  let cur = 0;
  if (s[i - 1] !== '0') cur += prev1;          // last letter: one digit
  const two = Number(s.slice(i - 2, i));
  if (two >= 10 && two <= 26) cur += prev2;    // last letter: two digits
  prev2 = prev1; prev1 = cur % MOD;
}
console.log(prev1);
