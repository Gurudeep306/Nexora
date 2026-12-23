const [note, mag] = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const have = new Array(26).fill(0);
for (const c of mag) have[c.charCodeAt(0) - 97]++;
let ok = true;
for (const c of note) if (--have[c.charCodeAt(0) - 97] < 0) { ok = false; break; }
console.log(ok ? 'YES' : 'NO');
