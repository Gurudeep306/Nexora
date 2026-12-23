const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const s = new Array(n);
const out = [];
for (let t = 0; t < n; t++) {
  const x = v[1 + t];
  let j = t - 1;
  while (j >= 0 && s[j] > x) { s[j + 1] = s[j]; j--; }
  s[j + 1] = x;
  out.push(s[t >> 1]);
}
console.log(out.join(' '));
