const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
let p = 0;
const n = Number(t[p++]);
const bal = new Array(n + 2).fill(0n);           // BigInt: balances pass 2^53
for (let i = 1; i <= n; i++) bal[i] = BigInt(t[p++]);
const q = Number(t[p++]);
const ok = (a) => a >= 1 && a <= n;
const out = [];
for (let i = 0; i < q; i++) {
  const op = t[p++];
  let r;
  if (op === 'deposit') {
    const a = Number(t[p++]), x = BigInt(t[p++]);
    r = ok(a);
    if (r) bal[a] += x;
  } else if (op === 'withdraw') {
    const a = Number(t[p++]), x = BigInt(t[p++]);
    r = ok(a) && bal[a] >= x;
    if (r) bal[a] -= x;
  } else {
    const a = Number(t[p++]), b = Number(t[p++]), x = BigInt(t[p++]);
    r = ok(a) && ok(b) && bal[a] >= x;           // check everything first
    if (r) { bal[a] -= x; bal[b] += x; }
  }
  out.push(r ? 'true' : 'false');
}
console.log(out.join('\n'));
