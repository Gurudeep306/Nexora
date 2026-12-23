const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const cnt = new Int32Array(n + 1);
for (let i = 1; i <= n; i++) cnt[data[i]]++;
let rep = 0, miss = 0;
for (let x = 1; x <= n; x++) {
  if (cnt[x] === 2) rep = x; // seen twice
  if (cnt[x] === 0) miss = x; // never seen
}
console.log(`${rep} ${miss}`);
