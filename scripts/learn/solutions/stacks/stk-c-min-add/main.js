const s = require('fs').readFileSync(0, 'utf8').trim();
let open = 0, add = 0;
for (const c of s) {
  if (c === '(') open++;
  else if (open > 0) open--;
  else add++;
}
console.log(open + add);
