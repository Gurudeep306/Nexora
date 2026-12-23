const [ns, ks] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(ns);
let k = BigInt(ks) - 1n;                        // count from 0; up to 20! needs BigInt
const fact = [1n];
for (let i = 1; i <= n; i++) fact.push(fact[i - 1] * BigInt(i));
const items = [];
for (let i = 1; i <= n; i++) items.push(i);
const out = [];
for (let m = n; m >= 1; m--) {
  const q = Number(k / fact[m - 1]);           // whole blocks to skip
  k %= fact[m - 1];
  out.push(items.splice(q, 1)[0]);
}
console.log(out.join(' '));
