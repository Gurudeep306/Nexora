const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
const MOD = 1000000007;
const memo = new Array(n).fill(-1);

function ways(i) {
  if (i === n) return 1;                       // read everything: one decoding
  if (s[i] === '0') return 0;                  // no code starts with 0
  if (memo[i] !== -1) return memo[i];
  let w = ways(i + 1);                         // one digit
  if (i + 1 < n && Number(s.slice(i, i + 2)) <= 26) w += ways(i + 2);   // two digits
  return (memo[i] = w % MOD);
}

console.log(String(ways(0)));
