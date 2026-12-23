const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0];
const price = [0, ...v.slice(1, 1 + n)];
const best = new Array(n + 1).fill(0);
for (let len = 1; len <= n; len++)
  for (let p = 1; p <= len; p++)       // the last piece has length p
    best[len] = Math.max(best[len], price[p] + best[len - p]);
console.log(best[n]);
