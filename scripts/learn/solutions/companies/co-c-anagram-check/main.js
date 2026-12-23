const [a, b] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const cnt = new Int32Array(26);
for (let i = 0; i < a.length; i++) cnt[a.charCodeAt(i) - 97]++; // letters of a
for (let i = 0; i < b.length; i++) cnt[b.charCodeAt(i) - 97]--; // cancel with letters of b
console.log(cnt.every((x) => x === 0) ? 'YES' : 'NO');
