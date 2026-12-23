const [s, t] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let i = 0;
for (const c of t) if (i < s.length && s[i] === c) i++;
console.log(i === s.length ? 'YES' : 'NO');
