const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const k = v[0], x = v[1];
const coins = v.slice(2, 2 + k);
const best = new Array(x + 1).fill(Infinity);
best[0] = 0;
for (let a = 1; a <= x; a++)
  for (const c of coins)
    if (c <= a && best[a - c] + 1 < best[a]) best[a] = best[a - c] + 1;   // c is the last coin
console.log(String(best[x] === Infinity ? -1 : best[x]));
