const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let take = 0, skip = 0; // best with this stall run / skipped; totals stay below 2^53
for (let i = 1; i <= n; i++) [take, skip] = [skip + data[i], Math.max(take, skip)];
console.log(String(Math.max(take, skip)));
