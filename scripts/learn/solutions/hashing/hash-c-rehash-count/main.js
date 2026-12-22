const [c0, a, b, n] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(BigInt);
let c = c0, resizes = 0n, moves = 0n;
while (true) {
  const s = (c * a) / b + 1n;          // BigInt division floors for non-negative values
  if (s > n) break;
  resizes++;
  moves += s;
  c *= 2n;
}
console.log(`${resizes} ${c} ${moves}`);
