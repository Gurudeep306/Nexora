// n is up to 10^18: keep it as a BigInt so the divisions stay exact
const memo = new Map();
function f(k) {
  if (k === 0n) return 1n;
  const hit = memo.get(k);
  if (hit !== undefined) return hit;
  const v = f(k / 2n) + f(k / 3n);
  memo.set(k, v);
  return v;
}
const n = BigInt(require('fs').readFileSync(0, 'utf8').trim());
console.log(f(n).toString());
