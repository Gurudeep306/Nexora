const M = 1000000007;
const n = Number(require('fs').readFileSync(0, 'utf8').trim());
let a = 0, b = 1; // F(k), F(k + 1); sums stay below 2^31
for (let i = 0; i < n; i++) [a, b] = [b, (a + b) % M];
console.log(String(a));
