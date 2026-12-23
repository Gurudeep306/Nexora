const s = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean)[0];
const n = s.length, m = 2 * n + 1;
const t = new Uint8Array(m);   // '#' is 0, letters keep their codes
for (let i = 0; i < n; i++) t[2 * i + 1] = s.charCodeAt(i);
const d = new Int32Array(m);
let l = 0, r = -1, best = 0, bi = 0;
for (let i = 0; i < m; i++) {
  let k = i > r ? 0 : Math.min(d[l + r - i], r - i);   // start from the mirror
  while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] === t[i + k + 1]) k++;
  d[i] = k;
  if (i + k > r) { l = i - k; r = i + k; }
  if (k > best) { best = k; bi = i; }   // strictly longer: keeps the leftmost
}
console.log(s.substr((bi - best) >> 1, best));
