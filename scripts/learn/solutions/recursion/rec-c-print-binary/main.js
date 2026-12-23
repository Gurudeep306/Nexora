const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(data[0]);

function bin(n) {
  const last = String(n % 2n);
  return n >= 2n ? bin(n / 2n) + last : last;   // higher digits first
}

const out = [];
for (let i = 1; i <= t; i++) out.push(bin(BigInt(data[i])));
console.log(out.join('\n'));
