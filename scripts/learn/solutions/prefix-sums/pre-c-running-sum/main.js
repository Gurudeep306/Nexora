const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const out = [];
let run = 0;                               // at most 2e14, exact in a double
for (let i = 1; i <= n; i++) { run += data[i]; out.push(run); }
console.log(out.join(' '));
