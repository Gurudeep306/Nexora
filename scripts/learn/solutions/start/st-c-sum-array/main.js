const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
let total = 0;                       // 2e14 < 2^53: exact
for (let i = 0; i < n; i++) total += Number(next());
console.log(String(total));
