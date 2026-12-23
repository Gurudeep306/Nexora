const s = require('fs').readFileSync(0, 'utf8').trim();
let changes = 0;
for (let i = 0, j = s.length - 1; i < j; i++, j--) if (s[i] !== s[j]) changes++;
console.log(String(changes));
