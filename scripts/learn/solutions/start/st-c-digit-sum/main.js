const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
// n can be 10^18, beyond the 2^53 that plain numbers hold exactly: work on the digits as text.
const n = next();
let s = 0;
for (const ch of n) s += ch.charCodeAt(0) - 48;
console.log(String(s));
