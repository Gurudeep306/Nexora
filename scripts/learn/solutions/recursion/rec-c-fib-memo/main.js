const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const memo = new Map();

function fib(i) {
  if (i < 2) return BigInt(i);
  if (memo.has(i)) return memo.get(i);       // asked before: look it up
  const v = fib(i - 1) + fib(i - 2);         // first time: compute and keep
  memo.set(i, v);
  return v;
}

console.log(String(fib(n)));
