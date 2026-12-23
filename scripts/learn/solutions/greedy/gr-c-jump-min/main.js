const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let jumps = 0, end = 0, far = 0, stuck = false;
for (let i = 0; i + 1 < n; i++) {
  far = Math.max(far, i + v[1 + i]);
  if (i === end) {                      // this window is used up
    if (far <= i) { stuck = true; break; }
    jumps++; end = far;
  }
}
console.log(String(stuck ? -1 : jumps));
