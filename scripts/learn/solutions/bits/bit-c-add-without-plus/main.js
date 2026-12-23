const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const t = Number(data[p++]);
const out = [];
for (let i = 0; i < t; i++) {
  let a = Number(data[p++]) | 0, b = Number(data[p++]) | 0;
  while (b !== 0) {
    const carry = (a & b) << 1;   // where 1 + 1 makes a carry (32-bit)
    a ^= b;                       // the sum without carries
    b = carry;
  }
  out.push(a);
}
console.log(out.join('\n'));
