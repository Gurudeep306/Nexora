const line = require('fs').readFileSync(0, 'utf8').split('\n')[0].toLowerCase(); // case does not matter
const seen = new Set();
for (const ch of line) if (ch >= 'a' && ch <= 'z') seen.add(ch);
console.log(seen.size === 26 ? 'YES' : 'NO');
