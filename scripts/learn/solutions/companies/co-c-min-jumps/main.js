const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
function solve() {
  if (n === 1) return 0;
  let jumps = 0, end = 0, far = 0; // [.., end] is reachable in `jumps` jumps
  for (let i = 0; i < n - 1; i++) {
    far = Math.max(far, i + data[1 + i]); // reachable with one more jump
    if (i === end) { // this level is used up
      if (far <= i) return -1;
      jumps++; end = far;
      if (end >= n - 1) break;
    }
  }
  return jumps;
}
console.log(String(solve()));
