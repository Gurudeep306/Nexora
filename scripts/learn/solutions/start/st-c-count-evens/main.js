const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
let count = 0;
for (let i = 0; i < n; i++) if (Number(next()) % 2 === 0) count++;   // -4 % 2 is -0, and -0 === 0
console.log(String(count));
