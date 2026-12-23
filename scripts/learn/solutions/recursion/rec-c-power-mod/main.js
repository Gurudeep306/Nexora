const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(data[0]);
const MOD = 1000000007n;

function pw(x, n) {
  if (n === 0n) return 1n;           // base case
  const h = pw(x, n / 2n);           // ONE call, used twice
  const r = h * h % MOD;
  return n % 2n ? r * x % MOD : r;
}

const out = [];
for (let i = 0; i < t; i++) out.push(String(pw(BigInt(data[1 + 2 * i]) % MOD, BigInt(data[2 + 2 * i]))));
console.log(out.join('\n'));
