const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let s = 0, h = 0, r = 0;               // best ending with swim, hike, read
for (let d = 0; d < n; d++) {
  const a = v[1 + 3 * d], b = v[2 + 3 * d], c = v[3 + 3 * d];
  [s, h, r] = [a + Math.max(h, r), b + Math.max(s, r), c + Math.max(s, h)];   // never the same twice
}
console.log(Math.max(s, h, r));
