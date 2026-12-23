// 10^18 is beyond 2^53, so work on the text: each character is a digit.
const t = require('fs').readFileSync(0, 'utf8').trim();
let sum = 0;
for (const ch of t) sum += ch.charCodeAt(0) - 48;
console.log(String(sum));
