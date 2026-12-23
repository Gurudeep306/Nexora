const s = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean)[0];
const n = s.length;
const pi = new Int32Array(n);
for (let i = 1; i < n; i++) {
  let j = pi[i - 1];
  while (j > 0 && s[i] !== s[j]) j = pi[j - 1];
  if (s[i] === s[j]) j++;
  pi[i] = j;
}
const out = [];
for (let b = pi[n - 1]; b > 0; b = pi[b - 1]) out.push(b);   // the border chain
out.reverse();
console.log(out.length + '\n' + out.join(' '));
