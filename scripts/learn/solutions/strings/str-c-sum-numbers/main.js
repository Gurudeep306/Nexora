const s = require('fs').readFileSync(0, 'utf8').trim();
let total = 0, cur = 0;
for (const c of s) {
  if (c >= '0' && c <= '9') cur = cur * 10 + (c.charCodeAt(0) - 48);
  else { total += cur; cur = 0; }
}
console.log(String(total + cur));
