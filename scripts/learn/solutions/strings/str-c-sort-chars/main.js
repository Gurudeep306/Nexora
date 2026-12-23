const s = require('fs').readFileSync(0, 'utf8').trim();
const cnt = new Array(26).fill(0);
for (const c of s) cnt[c.charCodeAt(0) - 97]++;
let out = '';
for (let k = 0; k < 26; k++) out += String.fromCharCode(97 + k).repeat(cnt[k]);
console.log(out);
