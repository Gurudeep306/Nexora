const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
let run = 0, low = Infinity;
for (let i = 1; i <= n; i++) { run += data[i]; if (run < low) low = run; }
console.log(String(Math.max(1, 1 - low)));
