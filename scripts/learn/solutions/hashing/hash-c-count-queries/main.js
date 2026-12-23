const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
// values reach 1e18, beyond exact doubles: count the strings (no leading zeros, so equal values match)
const cnt = new Map();
for (let i = 1; i <= n; i++) cnt.set(data[i], (cnt.get(data[i]) ?? 0) + 1);
const q = Number(data[1 + n]);
const out = [];
for (let i = 2 + n; i < 2 + n + q; i++) out.push(cnt.get(data[i]) ?? 0);
console.log(out.join('\n'));
