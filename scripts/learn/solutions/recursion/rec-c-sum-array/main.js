const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const a = data.slice(1, 1 + n);

function sum(i) {
  if (i === n) return 0;          // the empty suffix
  return a[i] + sum(i + 1);       // trust the rest
}

console.log(String(sum(0)));      // at most 10^12: exact in a double
