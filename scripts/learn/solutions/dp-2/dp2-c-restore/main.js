const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const MOD = 1000000007;
const s = t[0], k = Number(t[1]), D = t[1].length;
const n = s.length;
const ways = new Array(n + 1).fill(0);
ways[n] = 1;                                       // nothing left: one way
for (let i = n - 1; i >= 0; i--) {
  if (s[i] === '0') continue;                      // no leading zeros
  let val = 0, total = 0;
  for (let j = i; j < n && j < i + D; j++) {       // first number s[i..j]
    val = val * 10 + (s.charCodeAt(j) - 48);
    if (val > k) break;
    total += ways[j + 1];
  }
  ways[i] = total % MOD;
}
console.log(ways[0]);
