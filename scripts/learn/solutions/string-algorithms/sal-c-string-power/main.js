const s = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean)[0];
const n = s.length;
const pi = new Int32Array(n);
for (let i = 1; i < n; i++) {
  let j = pi[i - 1];
  while (j > 0 && s[i] !== s[j]) j = pi[j - 1];
  if (s[i] === s[j]) j++;
  pi[i] = j;
}
const p = n - pi[n - 1];   // the smallest period
console.log(String(n % p === 0 ? n / p : 1));
