const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], T = v[1];
const a = v.slice(2, 2 + n);
function go(i, left) {
  if (i === n) return left === 0 ? 1 : 0;
  return go(i + 1, left) + go(i + 1, left - a[i]);   // skip, take
}
console.log(go(0, T));
