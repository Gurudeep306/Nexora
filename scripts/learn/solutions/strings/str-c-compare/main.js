const [a, b] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
let i = 0;
while (i < a.length && i < b.length && a[i] === b[i]) i++;
let r;
if (i === a.length && i === b.length) r = '=';
else if (i === a.length) r = '<';
else if (i === b.length) r = '>';
else r = a[i] < b[i] ? '<' : '>';
console.log(r);
