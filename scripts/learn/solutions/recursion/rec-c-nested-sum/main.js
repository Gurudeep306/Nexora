const s = require('fs').readFileSync(0, 'utf8').trim();
let depth = 0, total = 0, i = 0;
const n = s.length;
const isDigit = (c) => c >= '0' && c <= '9';
while (i < n) {
  const c = s[i];
  if (c === '[') { depth++; i++; }               // a call would start here
  else if (c === ']') { depth--; i++; }          // ...and return here
  else if (c === '-' || isDigit(c)) {
    let sign = 1;
    if (c === '-') { sign = -1; i++; }
    let v = 0;
    while (i < n && isDigit(s[i])) v = v * 10 + (s.charCodeAt(i++) - 48);
    total += sign * v * depth;                   // stays far below 2^53
  } else i++;                                    // commas
}
console.log(String(total));
