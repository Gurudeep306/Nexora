const s = require('fs').readFileSync(0, 'utf8').trim();
let open = 0, add = 0;
for (const ch of s) {
  if (ch === '(') open++;
  else if (open > 0) open--; // closes the nearest open bracket
  else add++; // nothing to close: insert a '(' for it
}
console.log(String(add + open)); // each still-open bracket needs a ')'
