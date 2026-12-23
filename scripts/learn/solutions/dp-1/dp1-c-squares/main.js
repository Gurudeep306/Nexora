const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const best = new Array(n + 1).fill(Infinity);
best[0] = 0;
for (let i = 1; i <= n; i++)
  for (let k = 1; k * k <= i; k++)     // the last square is k*k
    best[i] = Math.min(best[i], best[i - k * k] + 1);
console.log(best[n]);
