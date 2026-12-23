const s = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean)[0];
const r = s.split('').reverse().join('');
const t = s + '#' + r;
const m = t.length;
const pi = new Int32Array(m);
for (let i = 1; i < m; i++) {
  let j = pi[i - 1];
  while (j > 0 && t[i] !== t[j]) j = pi[j - 1];
  if (t[i] === t[j]) j++;
  pi[i] = j;
}
const k = pi[m - 1];   // longest palindromic prefix of s
console.log(r.slice(0, s.length - k) + s);
