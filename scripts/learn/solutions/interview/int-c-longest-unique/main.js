const s = require('fs').readFileSync(0, 'utf8').trim();
const last = new Int32Array(128).fill(-1); // last index of each character
let left = 0, best = 0;
for (let right = 0; right < s.length; right++) {
  const c = s.charCodeAt(right);
  if (last[c] >= left) left = last[c] + 1; // repeat inside the window: jump past it
  last[c] = right;
  if (right - left + 1 > best) best = right - left + 1;
}
console.log(String(best));
