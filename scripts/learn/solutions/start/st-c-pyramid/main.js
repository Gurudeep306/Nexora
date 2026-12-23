const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const n = Number(next());
const out = [];
for (let i = 1; i <= n; i++) out.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1));
console.log(out.join('\n'));
