const [s, c] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
const out = [];
for (const x of s) if (x !== c) out.push(x);
console.log(out.join(''));
