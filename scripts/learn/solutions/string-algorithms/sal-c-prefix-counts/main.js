const s = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean)[0];
const n = s.length;
const pi = new Int32Array(n), cnt = new Int32Array(n + 1);
for (let i = 1; i < n; i++) {
  let j = pi[i - 1];
  while (j > 0 && s[i] !== s[j]) j = pi[j - 1];
  if (s[i] === s[j]) j++;
  pi[i] = j;
}
for (const v of pi) cnt[v]++;
for (let L = n; L >= 1; L--) cnt[pi[L - 1]] += cnt[L];   // push down each border chain
const out = new Array(n);
for (let L = 1; L <= n; L++) out[L - 1] = cnt[L] + 1;
console.log(out.join(' '));
