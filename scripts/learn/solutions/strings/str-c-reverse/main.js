const a = require('fs').readFileSync(0, 'utf8').trim().split('');
for (let i = 0, j = a.length - 1; i < j; i++, j--) [a[i], a[j]] = [a[j], a[i]];
console.log(a.join(''));
