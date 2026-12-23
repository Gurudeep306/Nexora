const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = data[0];
const gas = data.slice(1, 1 + n), cost = data.slice(1 + n, 1 + 2 * n);
let total = 0, tank = 0, start = 0;
for (let i = 0; i < n; i++) {
  total += gas[i] - cost[i];
  tank += gas[i] - cost[i];
  if (tank < 0) { start = i + 1; tank = 0; }   // no pump from start to i can work
}
console.log(total < 0 ? -1 : start);
