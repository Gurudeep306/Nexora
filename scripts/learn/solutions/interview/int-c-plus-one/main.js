const d = require('fs').readFileSync(0, 'utf8').trim().split('');
let i = d.length - 1;
while (i >= 0 && d[i] === '9') d[i--] = '0'; // 9 + 1 = 0, carry left
if (i < 0) d.unshift('1'); // all nines: one more digit
else d[i] = String(Number(d[i]) + 1);
console.log(d.join(''));
