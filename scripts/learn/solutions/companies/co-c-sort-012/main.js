const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const cnt = [0, 0, 0];
for (let i = 1; i <= n; i++) cnt[data[i]]++;
const out = [];
for (let v = 0; v < 3; v++) for (let k = 0; k < cnt[v]; k++) out.push(v); // cnt[v] copies of v
console.log(out.join(' '));
