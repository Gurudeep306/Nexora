const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;
const next = () => data[p++];
let n = Number(next());
let r = 0;
while (n > 0) {
  r = r * 10 + (n % 10);
  n = Math.floor(n / 10);
}
console.log(String(r));
