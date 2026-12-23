const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const q = Number(data[0]);
const out = [];
for (let i = 1; i <= q; i++) {
  const x = BigInt(data[i]); // up to 1e18: beyond the 2^53 a double holds exactly
  let r = BigInt(Math.floor(Math.sqrt(Number(x)))); // a guess, maybe off by one
  while (r > 0n && r * r > x) r--; // correct it with exact integers
  while ((r + 1n) * (r + 1n) <= x) r++;
  out.push(r.toString());
}
console.log(out.join('\n'));
