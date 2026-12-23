const [a, b] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
console.log(a.length === b.length && (a + a).includes(b) ? 'YES' : 'NO');
