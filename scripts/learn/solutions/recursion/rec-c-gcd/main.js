const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(data[0]);

function gcd(a, b) {
  if (b === 0n) return a;         // base case
  return gcd(b, a % b);
}

const out = [];
for (let i = 0; i < t; i++) out.push(String(gcd(BigInt(data[1 + 2 * i]), BigInt(data[2 + 2 * i]))));
console.log(out.join('\n'));
