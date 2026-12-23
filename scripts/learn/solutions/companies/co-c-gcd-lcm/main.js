const [a, b] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(BigInt); // the LCM can pass 2^53
let x = a, y = b;
while (y !== 0n) [x, y] = [y, x % y]; // gcd(x, y) = gcd(y, x mod y)
console.log(`${x} ${(a / x) * b}`);
