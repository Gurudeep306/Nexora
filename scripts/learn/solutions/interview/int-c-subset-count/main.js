const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0], k = data[1];
const a = data.slice(2, 2 + n);
let cnt = 0;
const go = (i, sum) => { // decide player i: out, then in
  if (i === n) { if (sum === k) cnt++; return; }
  go(i + 1, sum);
  go(i + 1, sum + a[i]);
};
go(0, 0);
if (k === 0) cnt--; // the empty group does not count
console.log(String(cnt));
