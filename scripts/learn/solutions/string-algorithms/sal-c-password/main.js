const s = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean)[0];
const n = s.length;
const z = new Int32Array(n);
let l = 0, r = 0;
for (let i = 1; i < n; i++) {
  if (i < r) z[i] = Math.min(r - i, z[i - l]);
  while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
  if (i + z[i] > r) { l = i; r = i + z[i]; }
}
let mid = 0;   // longest prefix seen strictly inside
for (let j = 1; j < n; j++) mid = Math.max(mid, Math.min(z[j], n - 1 - j));
let ans = 'NONE';
for (let i = 1; i < n; i++) {   // longest prefix-suffix first
  if (i + z[i] === n && z[i] <= mid) { ans = s.slice(0, z[i]); break; }
}
console.log(ans);
