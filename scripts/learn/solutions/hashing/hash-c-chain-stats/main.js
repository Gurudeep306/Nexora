const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], m = data[1];
const len = new Array(m).fill(0);
for (const k of new Set(data.slice(2, 2 + n))) len[k % m]++;
let longest = 0, empty = 0;
for (const x of len) { if (x > longest) longest = x; if (x === 0) empty++; }
console.log(`${longest} ${empty}`);
