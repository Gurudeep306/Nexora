const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = v[0];
const a = v.slice(1, 1 + n);
const m = v[1 + n];
const b = v.slice(2 + n, 2 + n + m);
const out = [];
let i = 0, j = 0;
while (i < n && j < m) {
  if (a[i] < b[j]) i++;
  else if (a[i] > b[j]) j++;
  else { out.push(a[i]); i++; j++; }
}
console.log(out.length ? out.join(' ') : 'NONE');
