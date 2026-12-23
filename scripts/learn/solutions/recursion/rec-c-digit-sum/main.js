const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(data[0]);

function ds(n) {
  if (n === 0n) return 0n;          // base case
  return n % 10n + ds(n / 10n);     // last digit + the rest
}

const out = [];
for (let i = 1; i <= t; i++) out.push(String(ds(BigInt(data[i]))));
console.log(out.join('\n'));
