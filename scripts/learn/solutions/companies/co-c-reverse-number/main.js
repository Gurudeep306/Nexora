let n = BigInt(require('fs').readFileSync(0, 'utf8').trim()); // up to 10^18: BigInt
let rev = 0n;
while (n > 0n) { rev = rev * 10n + (n % 10n); n /= 10n; } // move the last digit onto rev
console.log(rev.toString());
