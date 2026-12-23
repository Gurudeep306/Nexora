const s = require('fs').readFileSync(0, 'utf8').trim();
const cnt = new Array(26).fill(0);
for (const c of s) cnt[c.charCodeAt(0) - 97]++;
let best = 0;
for (let k = 1; k < 26; k++) if (cnt[k] > cnt[best]) best = k;
console.log(`${String.fromCharCode(97 + best)} ${cnt[best]}`);
