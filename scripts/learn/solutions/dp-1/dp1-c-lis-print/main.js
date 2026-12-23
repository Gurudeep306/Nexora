const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], a = v.slice(1, 1 + n);
const from = new Array(n).fill(1);     // longest run starting at i
for (let i = n - 1; i >= 0; i--)
  for (let j = i + 1; j < n; j++)
    if (a[j] > a[i] && from[j] + 1 > from[i]) from[i] = from[j] + 1;
const L = Math.max(...from);
const out = [];
let prev = -1;
for (let need = L; need >= 1; need--) {   // smallest value that can still finish
  let pick = -1;
  for (let j = prev + 1; j < n; j++)
    if (from[j] === need && (prev < 0 || a[j] > a[prev]) && (pick < 0 || a[j] < a[pick])) pick = j;
  out.push(a[pick]);
  prev = pick;
}
console.log(L + '\n' + out.join(' '));
