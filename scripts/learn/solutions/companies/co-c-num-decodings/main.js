const s = require('fs').readFileSync(0, 'utf8').trim();
const MOD = 1000000007;
let prev2 = 1, prev1 = s[0] !== '0' ? 1 : 0; // empty prefix, first digit
for (let i = 1; i < s.length; i++) {
  let cur = 0;
  if (s[i] !== '0') cur += prev1; // last digit alone
  if (s[i - 1] === '1' || (s[i - 1] === '2' && s[i] <= '6')) cur += prev2; // last two: 10..26
  prev2 = prev1; prev1 = cur % MOD;
}
console.log(String(prev1));
