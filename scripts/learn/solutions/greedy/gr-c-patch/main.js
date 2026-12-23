const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const n = Number(v[0]), N = BigInt(v[1]);
const a = v.slice(2, 2 + n).map(BigInt);
let miss = 1n, i = 0, patches = 0;               // 1 … miss − 1 are payable
while (miss <= N) {
  if (i < n && a[i] <= miss) miss += a[i++];
  else { miss += miss; patches++; }              // add a coin worth miss
}
console.log(String(patches));
