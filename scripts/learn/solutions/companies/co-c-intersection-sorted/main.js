const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const a = lines[1].trim().split(/\s+/).map(Number);
const b = lines[3].trim().split(/\s+/).map(Number);
const out = [];
let i = 0, j = 0;
while (i < a.length && j < b.length) {
  if (a[i] === b[j]) { out.push(a[i]); i++; j++; } // one copy from each
  else if (a[i] < b[j]) i++; // a[i] has no partner left in b
  else j++;
}
console.log(out.length ? out.join(' ') : 'NONE');
