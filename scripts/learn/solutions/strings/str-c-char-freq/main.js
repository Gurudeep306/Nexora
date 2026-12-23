const s = require('fs').readFileSync(0, 'utf8').trim();
const cnt = new Array(26).fill(0);
for (const c of s) cnt[c.charCodeAt(0) - 97]++;
const out = [];
for (let k = 0; k < 26; k++) if (cnt[k]) out.push(`${String.fromCharCode(97 + k)} ${cnt[k]}`);
console.log(out.join('\n'));
