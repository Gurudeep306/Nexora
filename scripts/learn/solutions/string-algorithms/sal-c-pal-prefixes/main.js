const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length, m = 2 * n + 1;
const t = new Int32Array(m);   // '#' is 0, letters are their codes
for (let i = 1; i < m; i += 2) t[i] = s.charCodeAt((i - 1) / 2);
const d = new Int32Array(m);   // d[i]: length in s of the longest palindrome centred at t[i]
let l = 0, r = -1;
for (let i = 0; i < m; i++) {
  let k = i > r ? 0 : Math.min(d[l + r - i], r - i);
  while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] === t[i + k + 1]) k++;
  d[i] = k;
  if (i + k > r) { l = i - k; r = i + k; }
}
// The prefix s[0..L-1] is centred at t[L]; it is a palindrome when that radius reaches it.
let count = 0;
for (let L = 1; L <= n; L++) if (d[L] >= L) count++;
console.log(count);
