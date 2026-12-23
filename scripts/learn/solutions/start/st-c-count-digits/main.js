const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
// The number can pass 2^53, so count its characters instead of dividing.
const s = next();
console.log(String(s.startsWith('-') ? s.length - 1 : s.length));
