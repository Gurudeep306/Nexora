const n = Number(require('fs').readFileSync(0, 'utf8').trim());
// products stay below 2^31 for n ≤ 58, so plain numbers are exact
const best = new Array(n + 1).fill(0);
best[1] = 1;
for (let i = 2; i <= n; i++)
  for (let j = 1; j < i; j++)          // first part j; the rest whole or split
    best[i] = Math.max(best[i], j * Math.max(i - j, best[i - j]));
console.log(best[n]);
