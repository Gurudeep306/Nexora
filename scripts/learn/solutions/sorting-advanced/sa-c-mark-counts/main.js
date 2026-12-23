const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const cnt = new Array(101).fill(0);
for (let i = 1; i <= v[0]; i++) cnt[v[i]]++;
const out = [];
for (let m = 0; m <= 100; m++) if (cnt[m]) out.push(`${m} ${cnt[m]}`);
console.log(out.join('\n'));
