// totals stay below 2^53, so plain numbers are exact
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
let cur = v[1], best = v[1];           // best stretch ending here, best overall
for (let i = 2; i <= n; i++) {
  cur = v[i] + Math.max(0, cur);       // extend only if it helps
  best = Math.max(best, cur);
}
console.log(best);
