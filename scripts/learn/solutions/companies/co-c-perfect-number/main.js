const n = Number(require('fs').readFileSync(0, 'utf8').trim()); // up to 10^12: exact
let ans = 'NO';
if (n >= 2) {
  let sum = 1; // 1 divides every n > 1
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) { sum += d; if (d !== n / d) sum += n / d; } // the pair d, n/d
  }
  if (sum === n) ans = 'YES';
}
console.log(ans);
