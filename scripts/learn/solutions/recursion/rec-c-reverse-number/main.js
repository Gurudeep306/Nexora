const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(data[0]);

function rev(n) {
  let acc = 0n;                         // rev(n, acc) as a loop
  while (n > 0n) { acc = acc * 10n + n % 10n; n /= 10n; }
  return acc;
}

const out = [];
for (let i = 1; i <= t; i++) out.push(String(rev(BigInt(data[i]))));
console.log(out.join('\n'));
