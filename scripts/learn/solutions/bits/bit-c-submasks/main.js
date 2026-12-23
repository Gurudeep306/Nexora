const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let p = 0;

const m = Number(data[p++]);
const out = [];
for (let sub = m; ; sub = (sub - 1) & m) {   // next smaller submask
  out.push(sub);
  if (sub === 0) break;
}
console.log(out.join('\n'));
