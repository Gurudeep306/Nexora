const line = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
let out = '';
for (const ch of line) out += ch >= 'a' && ch <= 'z' ? ch.toUpperCase() : ch >= 'A' && ch <= 'Z' ? ch.toLowerCase() : ch;
console.log(out);
