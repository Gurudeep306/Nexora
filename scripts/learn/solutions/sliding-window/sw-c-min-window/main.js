const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const s = data[0], t = data[1];
const need = new Int32Array(128);
for (let i = 0; i < t.length; i++) need[t.charCodeAt(i)]++;
let missing = t.length, l = 0, bl = 0, best = Infinity;
for (let r = 0; r < s.length; r++) {
  if (need[s.charCodeAt(r)]-- > 0) missing--;
  while (missing === 0) {
    if (r - l + 1 < best) { best = r - l + 1; bl = l; }
    if (++need[s.charCodeAt(l++)] > 0) missing++;
  }
}
console.log(best === Infinity ? 'NONE' : s.slice(bl, bl + best));
