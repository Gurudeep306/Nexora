const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let cur = data[1], best = data[1]; // a run must be non-empty
for (let i = 2; i <= n; i++) {
  const x = data[i];
  cur = Math.max(x, cur + x); // extend, or start again here
  best = Math.max(best, cur);
}
console.log(String(best));
