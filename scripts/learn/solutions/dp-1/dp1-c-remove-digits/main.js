const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const best = new Int32Array(n + 1);
for (let i = 1; i <= n; i++) {
  let b = Infinity;
  for (let x = i; x > 0; x = Math.floor(x / 10)) {
    const d = x % 10;
    if (d) b = Math.min(b, best[i - d]);   // first move: subtract digit d
  }
  best[i] = b + 1;
}
console.log(best[n]);
