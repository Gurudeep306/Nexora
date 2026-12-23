const s = require('fs').readFileSync(0, 'utf8').trim();
const cnt = new Array(26).fill(0);
for (const ch of s) cnt[ch.charCodeAt(0) - 97]++;
const order = [...Array(26).keys()].sort((x, y) => cnt[y] - cnt[x] || x - y);
console.log(order.map((c) => String.fromCharCode(97 + c).repeat(cnt[c])).join(''));
