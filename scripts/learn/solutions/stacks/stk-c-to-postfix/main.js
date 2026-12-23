const s = require('fs').readFileSync(0, 'utf8').trim();
const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
const out = [], ops = [];
for (const c of s) {
  if (c >= 'a' && c <= 'z') out.push(c);
  else if (c === '(') ops.push(c);
  else if (c === ')') {
    while (ops[ops.length - 1] !== '(') out.push(ops.pop());
    ops.pop();
  } else {
    while (ops.length) {
      const t = ops[ops.length - 1];
      if (t === '(' || !(PREC[t] > PREC[c] || (PREC[t] === PREC[c] && c !== '^'))) break;
      out.push(ops.pop());
    }
    ops.push(c);
  }
}
while (ops.length) out.push(ops.pop());
console.log(out.join(''));
