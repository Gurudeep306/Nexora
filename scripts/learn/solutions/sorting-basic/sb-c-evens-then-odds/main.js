const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const ev = Float64Array.from(a.filter((x) => x % 2 === 0)).sort();
const od = Float64Array.from(a.filter((x) => x % 2 !== 0)).sort().reverse();
console.log([...ev, ...od].join(' '));
