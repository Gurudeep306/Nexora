const [s, ks] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const k = Number(ks);
const cnt = new Int32Array(26);
let distinct = 0, left = 0, best = 0;
for (let right = 0; right < s.length; right++) {
  if (cnt[s.charCodeAt(right) - 97]++ === 0) distinct++; // a new letter enters
  while (distinct > k) if (--cnt[s.charCodeAt(left++) - 97] === 0) distinct--; // shrink from the left
  if (right - left + 1 > best) best = right - left + 1;
}
console.log(String(best));
