const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const keys = new Set();
for (let i = 1; i <= n; i++) keys.add(data[i].split('').sort().join(''));
console.log(String(keys.size));
