let n = BigInt(require('fs').readFileSync(0, 'utf8').trim()); // up to 10^18: BigInt
let bits = '';
if (n === 0n) bits = '0';
while (n > 0n) { bits = String(n % 2n) + bits; n /= 2n; } // prepend: lowest bit ends up last
console.log(bits);
