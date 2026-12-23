const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
let a = v.slice(1, 1 + n);
const mx = Math.max(...a);
const rows = [];
let exp = 1;
do {
  const buckets = Array.from({ length: 10 }, () => []);
  for (const x of a) buckets[Math.floor(x / exp) % 10].push(x);
  a = buckets.flat();
  rows.push(a.join(' '));
  exp *= 10;
} while (exp <= mx);
console.log(rows.join('\n'));
