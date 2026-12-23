const [a, b] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
let i = a.length - 1, j = b.length - 1, carry = 0;
const out = [];
while (i >= 0 || j >= 0 || carry) {
  let sum = carry;
  if (i >= 0) sum += a.charCodeAt(i--) - 48;
  if (j >= 0) sum += b.charCodeAt(j--) - 48;
  out.push(sum % 10);
  carry = Math.floor(sum / 10);
}
console.log(out.reverse().join(''));
