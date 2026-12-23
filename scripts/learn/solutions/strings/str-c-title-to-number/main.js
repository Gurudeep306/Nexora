const s = require('fs').readFileSync(0, 'utf8').trim();
let n = 0;
for (const c of s) n = n * 26 + (c.charCodeAt(0) - 65 + 1);
console.log(String(n));
