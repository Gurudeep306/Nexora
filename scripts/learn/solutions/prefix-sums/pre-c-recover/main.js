const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const n = Number(data[0]);
// totals reach 1e18: beyond exact doubles, so use BigInt
const out = [];
let prev = 0n;
for (let i = 1; i <= n; i++) {
  const s = BigInt(data[i]);
  out.push(String(s - prev));
  prev = s;
}
console.log(out.join(' '));
