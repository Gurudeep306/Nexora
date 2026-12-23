const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const best = new Int32Array(n + 1);
for (let i = 2; i <= n; i++) {
  let b = best[i - 1];
  if (i % 2 === 0) b = Math.min(b, best[i / 2]);
  if (i % 3 === 0) b = Math.min(b, best[i / 3]);
  best[i] = b + 1;                     // one move, then the best from there
}
console.log(best[n]);
