const s = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean)[0];
const n = s.length;
let i = 0, j = 1, k = 0;   // two candidate starts, k letters agree
while (i < n && j < n && k < n) {
  const a = s.charCodeAt((i + k) % n), b = s.charCodeAt((j + k) % n);
  if (a === b) { k++; continue; }
  if (a > b) i += k + 1;   // i .. i+k all lose
  else j += k + 1;
  if (i === j) j++;
  k = 0;
}
const st = Math.min(i, j);
console.log(s.slice(st) + s.slice(0, st));
