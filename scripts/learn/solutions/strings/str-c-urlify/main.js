const s = require('fs').readFileSync(0, 'utf8').split('\n')[0].replace(/\r$/, '');
const out = [];
for (const c of s) out.push(c === ' ' ? '%20' : c);
console.log(out.join(''));
