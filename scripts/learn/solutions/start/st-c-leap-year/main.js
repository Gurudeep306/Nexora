const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
const y = Number(next());
const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
console.log(leap ? 'YES' : 'NO');
