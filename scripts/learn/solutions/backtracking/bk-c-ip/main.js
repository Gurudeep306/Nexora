const s = require('fs').readFileSync(0, 'utf8').trim();
const res = [];
const ok = (p) => p.length >= 1 && p.length <= 3 && (p === '0' || p[0] !== '0') && Number(p) <= 255;
function go(i, parts) {
  if (parts.length === 4) { if (i === s.length) res.push(parts.join('.')); return; }
  for (let len = 1; len <= 3 && i + len <= s.length; len++) {
    const p = s.slice(i, i + len);
    if (!ok(p)) continue;                         // refuse a bad part at once
    parts.push(p);
    go(i + len, parts);
    parts.pop();
  }
}
if (s.length <= 12) go(0, []);
res.sort();
console.log(res.length ? res.length + '\n' + res.join('\n') : '0');
