const n = Number(require('fs').readFileSync(0, 'utf8').trim()); // up to 10^12: exact in a double
let prime = n >= 2 && (n === 2 || n % 2 !== 0);
for (let d = 3; prime && d * d <= n; d += 2) if (n % d === 0) prime = false; // a factor <= sqrt(n)
console.log(prime ? 'YES' : 'NO');
