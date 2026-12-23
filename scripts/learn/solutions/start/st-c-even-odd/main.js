const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
// The value can pass 2^53, so read the last digit of the text.
const s = next();
const last = s.charCodeAt(s.length - 1) - 48;
console.log(last % 2 === 0 ? 'Even' : 'Odd');
