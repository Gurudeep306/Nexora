const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const C = BigInt(t[0]), r = BigInt(t[1]), q = Number(t[2]);   // BigInt: (t - last) * r can pass 2^53
let tokens = C, last = 0n;
const out = [];
for (let j = 0; j < q; j++) {
  const time = BigInt(t[3 + 2 * j]), c = BigInt(t[4 + 2 * j]);
  const filled = tokens + (time - last) * r;
  tokens = filled < C ? filled : C;                            // refill lazily, capped at C
  last = time;
  if (tokens >= c) { tokens -= c; out.push('true'); }
  else out.push('false');
}
console.log(out.join('\n'));
