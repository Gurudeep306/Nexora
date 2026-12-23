const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
let prev2 = 0, prev1 = 0;              // best[i - 2], best[i - 1]
for (let i = 1; i <= v[0]; i++) {
  const cur = Math.max(prev1, prev2 + v[i]);   // skip house i, or take it
  prev2 = prev1; prev1 = cur;
}
console.log(prev1);
