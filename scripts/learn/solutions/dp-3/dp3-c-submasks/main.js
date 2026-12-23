const mask = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];
for (let sub = mask; ; sub = (sub - 1) & mask) {
  out.push(sub);
  if (sub === 0) break;
}
console.log(out.length + '\n' + out.join(' '));
