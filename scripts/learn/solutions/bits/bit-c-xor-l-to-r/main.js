const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

function f(n) {                        // 0 ^ 1 ^ ... ^ n, period 4
  const m = n % 4n;
  if (m === 0n) return n;
  if (m === 1n) return 1n;
  if (m === 2n) return n + 1n;
  return 0n;
}

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  const l = BigInt(data[p++]), r = BigInt(data[p++]);
  out.push(String(f(r) ^ f(l - 1n)));
}
console.log(out.join('\n'));
