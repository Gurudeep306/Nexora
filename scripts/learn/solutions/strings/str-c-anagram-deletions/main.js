const [a, b] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.trim());
const cnt = new Array(26).fill(0);
for (const c of a) cnt[c.charCodeAt(0) - 97]++;
for (const c of b) cnt[c.charCodeAt(0) - 97]--;
console.log(String(cnt.reduce((s, x) => s + Math.abs(x), 0)));
