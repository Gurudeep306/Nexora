const MOD = 1000000007;
const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const q = v[0], ns = v.slice(1, 1 + q);
let top = 0;
for (const x of ns) top = Math.max(top, x);
const ways = new Array(top + 1).fill(0);
ways[0] = 1;
for (let i = 1; i <= top; i++)
  for (let s = 1; s <= 3 && s <= i; s++) ways[i] = (ways[i] + ways[i - s]) % MOD;
console.log(ns.map((x) => ways[x]).join('\n'));   // each answer is one lookup
