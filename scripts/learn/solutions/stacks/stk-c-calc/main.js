const s = require('fs').readFileSync(0, 'utf8').split('\n')[0];
const PREC = { '+': 1, '-': 1, '*': 2, '/': 2 };
const nums = [], ops = [];
function reduce() {
  const b = nums.pop(), a = nums.pop(), op = ops.pop();
  nums.push(op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b);   // BigInt
}
for (let i = 0; i < s.length; i++) {
  const c = s[i];
  if (c === ' ') continue;
  if (c >= '0' && c <= '9') {
    let j = i;
    while (j < s.length && s[j] >= '0' && s[j] <= '9') j++;
    nums.push(BigInt(s.slice(i, j)));
    i = j - 1;
  } else if (c === '(') ops.push(c);
  else if (c === ')') {
    while (ops[ops.length - 1] !== '(') reduce();
    ops.pop();
  } else if (c in PREC) {
    while (ops.length && ops[ops.length - 1] !== '(' && PREC[ops[ops.length - 1]] >= PREC[c]) reduce();
    ops.push(c);
  }
}
while (ops.length) reduce();
console.log(nums[0].toString());
