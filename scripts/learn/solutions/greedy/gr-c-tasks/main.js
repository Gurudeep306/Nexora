const [s, cs] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const c = Number(cs);
const cnt = new Array(26).fill(0);
for (let i = 0; i < s.length; i++) cnt[s.charCodeAt(i) - 65]++;
const m = Math.max(...cnt);
const k = cnt.filter((x) => x === m).length;
const frames = (m - 1) * (c + 1) + k;           // shape set by the top letter
console.log(String(Math.max(s.length, frames)));
