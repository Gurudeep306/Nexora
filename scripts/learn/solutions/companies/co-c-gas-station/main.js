const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let total = 0;
for (let i = 0; i < n; i++) total += data[1 + i] - data[1 + n + i];
if (total < 0) console.log('-1'); // not enough fuel overall
else {
  let start = 0, tank = 0;
  for (let i = 0; i < n; i++) {
    tank += data[1 + i] - data[1 + n + i];
    if (tank < 0) { start = i + 1; tank = 0; } // nothing in [start, i] works
  }
  console.log(String(start));
}
