const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(v[0]);
const out = [];
for (let i = 1; i <= t; i++) out.push(BigInt(v[i]).toString(2).length);
console.log(out.join('\n'));
