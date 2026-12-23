const n = Number(require('fs').readFileSync(0, 'utf8').trim());

function fact(n) {
  if (n <= 1) return 1n;               // base case
  return BigInt(n) * fact(n - 1);      // trust the smaller call
}

console.log(String(fact(n)));
