const w = require('fs').readFileSync(0, 'utf8').trim();
const cnt = new Array(26).fill(0);
for (let i = 0; i < w.length; i++) cnt[w.charCodeAt(i) - 97]++;
const order = [];
for (let c = 0; c < 26; c++) if (cnt[c]) order.push(c);
order.sort((x, y) => cnt[y] - cnt[x] || x - y);
console.log(order.map((c) => String.fromCharCode(97 + c).repeat(cnt[c])).join(''));
