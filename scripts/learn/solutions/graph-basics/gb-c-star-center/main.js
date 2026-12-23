const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const a = t[2], b = t[3], c = t[4], d = t[5];
// the centre is the only node shared by the first two edges
console.log(a === c || a === d ? a : b);
