const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];
for (let i = 0; i < n; i++) {
  let row = '';
  for (let j = 0; j < n; j++) row += i === 0 || i === n - 1 || j === 0 || j === n - 1 ? '*' : ' '; // on the border?
  out.push(row);
}
console.log(out.join('\n'));
