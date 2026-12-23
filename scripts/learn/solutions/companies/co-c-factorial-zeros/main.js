let n = BigInt(require('fs').readFileSync(0, 'utf8').trim()); // up to 10^18: BigInt
let z = 0n;
while (n > 0n) { n /= 5n; z += n; } // multiples of 5, of 25, of 125, ...
console.log(z.toString());
