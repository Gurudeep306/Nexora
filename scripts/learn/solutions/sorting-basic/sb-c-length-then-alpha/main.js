const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const w = data.slice(1, 1 + n);
w.sort((x, y) => x.length - y.length || (x < y ? -1 : x > y ? 1 : 0));
console.log(w.join('\n'));
