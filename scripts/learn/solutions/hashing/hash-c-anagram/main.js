const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const d = new Array(26).fill(0);
for (const c of a) d[c.charCodeAt(0) - 97]++;
for (const c of b) d[c.charCodeAt(0) - 97]--;
console.log(d.every((x) => x === 0) ? 'YES' : 'NO');
