const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const s = data.slice(1, 1 + n);
s.sort((x, y) => (y + x > x + y ? 1 : y + x < x + y ? -1 : 0));
console.log(s[0] === '0' ? '0' : s.join(''));
