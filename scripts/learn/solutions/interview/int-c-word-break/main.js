const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const text = lines[0].trim();
const m = Number(lines[1]);
const words = new Set(lines[2].trim().split(/\s+/).slice(0, m));
let L = 0;
for (const w of words) L = Math.max(L, w.length);
const n = text.length;
const ok = new Uint8Array(n + 1);
ok[0] = 1; // the empty prefix is cut
for (let i = 1; i <= n; i++) {
  for (let len = 1; len <= L && len <= i && !ok[i]; len++) {
    if (ok[i - len] && words.has(text.slice(i - len, i))) ok[i] = 1; // last piece is a word
  }
}
console.log(ok[n] ? 'YES' : 'NO');
