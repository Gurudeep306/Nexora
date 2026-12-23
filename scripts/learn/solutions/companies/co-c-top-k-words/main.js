const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]), k = Number(data[1]);
const cnt = new Map();
for (let i = 2; i < 2 + n; i++) cnt.set(data[i], (cnt.get(data[i]) || 0) + 1);
const e = [...cnt].sort((x, y) => (x[1] !== y[1] ? y[1] - x[1] : x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0)); // count down, then word up
console.log(e.slice(0, k).map(([w, c]) => `${w} ${c}`).join('\n'));
