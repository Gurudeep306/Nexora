const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const s = data.slice(1, 1 + n);
s.sort((x, y) => (x + y < y + x ? -1 : x + y > y + x ? 1 : 0));
console.log(s.join(''));
