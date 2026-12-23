const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], k = v[1];
const a = v.slice(2, 2 + n).sort((x, y) => y - x);   // biggest first: dead ends show early
const total = a.reduce((x, y) => x + y, 0);
const target = Math.floor(total / k);
const bucket = new Array(k).fill(0);
function go(i) {
  if (i === n) return true;                      // all placed, none over: all exactly full
  const seen = new Set();
  for (let j = 0; j < k; j++) {
    if (bucket[j] + a[i] > target || seen.has(bucket[j])) continue;   // same load: same situation
    seen.add(bucket[j]);
    bucket[j] += a[i];
    if (go(i + 1)) return true;
    bucket[j] -= a[i];
  }
  return false;
}
console.log(total % k === 0 && a[0] <= target && go(0) ? 'YES' : 'NO');
