const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const out = [];
for (let q = 1; q <= v[0]; q++) {
  let f = 1n;
  for (let i = 2n; i <= BigInt(v[q]); i++) f *= i;   // 20! exceeds 2^53: use BigInt
  let h = 0;
  while ((1n << BigInt(h)) < f) h++;
  out.push(h);
}
console.log(out.join('\n'));
