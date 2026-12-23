const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const gain = new Array(10001).fill(0);
for (let i = 1; i <= n; i++) gain[v[i]] += v[i];   // take all copies of x
let prev2 = 0, prev1 = 0;
for (let x = 1; x <= 10000; x++) {     // the robber over values
  const cur = Math.max(prev1, prev2 + gain[x]);
  prev2 = prev1; prev1 = cur;
}
console.log(prev1);
