const [p, t] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const s = p + '#' + t;
const n = s.length, m = p.length;
const z = new Int32Array(n);
let l = 0, r = 0;
for (let i = 1; i < n; i++) {
  if (i < r) z[i] = Math.min(r - i, z[i - l]);
  while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
  if (i + z[i] > r) { l = i; r = i + z[i]; }
}
console.log(Array.from(z.subarray(m + 1)).join(' '));
