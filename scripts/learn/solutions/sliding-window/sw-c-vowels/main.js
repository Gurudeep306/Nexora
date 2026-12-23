const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const k = Number(data[0]), s = data[1];
const v = (ch) => (ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u' ? 1 : 0);
let c = 0;
for (let i = 0; i < k; i++) c += v(s[i]);
let best = c;
for (let r = k; r < s.length; r++) {
  c += v(s[r]) - v(s[r - k]);
  if (c > best) best = c;
}
console.log(String(best));
