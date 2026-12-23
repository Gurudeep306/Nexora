const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const d = Float64Array.from(v.slice(1, 1 + v[0])).sort();   // shortest first
let wait = 0n, clock = 0;                                    // clock ≤ 2e11 fits a double; the total needs BigInt
for (const x of d) { wait += BigInt(clock); clock += x; }
console.log(wait.toString());
