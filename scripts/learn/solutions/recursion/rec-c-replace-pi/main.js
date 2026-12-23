const s = require('fs').readFileSync(0, 'utf8').trim();
const out = [];

function go(i) {
  if (i >= s.length) return;
  if (s[i] === 'p' && s[i + 1] === 'i') { out.push('3.14'); go(i + 2); }
  else { out.push(s[i]); go(i + 1); }
}

go(0);
console.log(out.join(''));
