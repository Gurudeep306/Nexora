const n = BigInt(require('fs').readFileSync(0, 'utf8').trim());
let rev = 0n;
for (let m = n; m > 0n; m /= 10n) rev = rev * 10n + (m % 10n); // work on a copy
console.log(rev === n ? 'YES' : 'NO');
