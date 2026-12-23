const [s, ks] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const k = Number(ks);
const ch = [], cnt = [];
for (const c of s) {
  if (ch.length && ch[ch.length - 1] === c) {
    if (++cnt[cnt.length - 1] === k) { ch.pop(); cnt.pop(); }
  } else { ch.push(c); cnt.push(1); }
}
const out = ch.map((c, i) => c.repeat(cnt[i])).join('');
console.log(out || 'EMPTY');
