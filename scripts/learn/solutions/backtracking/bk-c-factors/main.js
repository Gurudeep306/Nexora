const n = Number(require('fs').readFileSync(0, 'utf8').trim());
function go(m, start) {
  let total = 0;
  for (let f = start; f * f <= m; f++) {
    if (m % f !== 0) continue;
    total += 1 + go(m / f, f);          // f · (m/f), or f · (split m/f further)
  }
  return total;
}
console.log(go(n, 2));
