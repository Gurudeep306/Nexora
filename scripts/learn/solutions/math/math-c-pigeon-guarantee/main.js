const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(data[0]);
const out = [];
for (let i = 0; i < t; i++) {
  const n = BigInt(data[1 + 2 * i]), k = BigInt(data[2 + 2 * i]);
  out.push(String(n * (k - 1n) + 1n));
}
console.log(out.join('\n'));
