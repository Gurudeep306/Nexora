const s = require('fs').readFileSync(0, 'utf8').trim();
const out = [];

function go(start, cur) {
  for (let i = start; i < s.length; i++) {
    const w = cur + s[i];
    out.push(w);           // print, then extend
    go(i + 1, w);
  }
}

go(0, '');
console.log(out.join('\n'));
