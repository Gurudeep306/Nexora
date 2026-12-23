const s = require('fs').readFileSync(0, 'utf8').trim();
const cnt = new Int32Array(26);
for (let i = 0; i < s.length; i++) cnt[s.charCodeAt(i) - 97]++; // pass 1: count
let ans = -1;
for (let i = 0; i < s.length; i++) if (cnt[s.charCodeAt(i) - 97] === 1) { ans = i; break; } // pass 2
console.log(String(ans));
