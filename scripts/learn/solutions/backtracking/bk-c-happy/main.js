const [n, k] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const path = [];
let seen = 0;
function go() {
  if (path.length === n) return ++seen === k;
  for (const ch of 'abc') {
    if (path.length && path[path.length - 1] === ch) continue;   // neighbours must differ
    path.push(ch);
    if (go()) return true;                      // stop at the k-th
    path.pop();
  }
  return false;
}
console.log(go() ? path.join('') : '-1');
