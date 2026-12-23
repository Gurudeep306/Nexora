const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];
let k = 1; // the next number to print
for (let i = 1; i <= n; i++) {
  const row = [];
  for (let j = 0; j < i; j++) row.push(k++);
  out.push(row.join(' '));
}
console.log(out.join('\n'));
