const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const s = next();
console.log(s === s.split('').reverse().join('') ? 'YES' : 'NO');
