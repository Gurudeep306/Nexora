const t = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(t[0]);
const a = t.slice(1, 1 + n).map(BigInt);
const u = [...new Set(a)].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
const rank = new Map(u.map((x, i) => [x, i]));
console.log(a.map((x) => rank.get(x)).join(' '));
