const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
const out = [];
for (let i = 1; i <= 10; i++) out.push(`${n} * ${i} = ${n * i}`);   // at most 1e10: exact
console.log(out.join('\n'));
