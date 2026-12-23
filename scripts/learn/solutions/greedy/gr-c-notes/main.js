const a0 = BigInt(require('fs').readFileSync(0, 'utf8').trim().split(/\s+/)[0]);
let a = a0, count = 0n;
for (const v of [2000n, 500n, 200n, 100n, 50n, 20n, 10n, 5n, 2n, 1n]) {
  count += a / v;        // as many of this note as fit
  a %= v;                // what is still owed
}
console.log(count.toString());
