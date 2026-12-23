const s = require('fs').readFileSync(0, 'utf8').trim();
const used = new Array(s.length).fill(false);
const out = [];

function go(cur) {
  if (cur.length === s.length) { out.push(cur); return; }
  for (let i = 0; i < s.length; i++) {
    if (used[i]) continue;
    used[i] = true;
    go(cur + s[i]);
    used[i] = false;              // undo the choice
  }
}

go('');
console.log(out.join('\n'));
