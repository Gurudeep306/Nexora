const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const t = Number(data[0]);
const out = [];
for (let i = 0; i < t; i++) {
  let n = Number(data[1 + 2 * i]);
  let k = BigInt(data[2 + 2 * i]);
  let from = 'A', via = 'B', to = 'C';
  while (true) {
    const half = 1n << BigInt(n - 1);
    if (k === half) break;                          // the largest disk's move
    if (k < half) [via, to] = [to, via];            // first block
    else { k -= half; [from, via] = [via, from]; }  // last block
    n--;
  }
  out.push(`${from} ${to}`);
}
console.log(out.join('\n'));
