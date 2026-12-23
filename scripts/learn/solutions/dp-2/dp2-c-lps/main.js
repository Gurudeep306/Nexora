const s = require('fs').readFileSync(0, 'utf8').trim();
const n = s.length;
let below = new Int32Array(n), cur = new Int32Array(n);     // row i + 1 and row i
for (let i = n - 1; i >= 0; i--) {
  cur.fill(0);
  cur[i] = 1;
  for (let j = i + 1; j < n; j++)
    cur[j] = s[i] === s[j] ? (j - 1 >= i + 1 ? below[j - 1] : 0) + 2   // keep both ends
                           : Math.max(below[j], cur[j - 1]);           // drop one end
  [below, cur] = [cur, below];
}
console.log(below[n - 1]);
