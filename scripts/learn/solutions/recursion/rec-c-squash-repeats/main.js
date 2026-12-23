const s = require('fs').readFileSync(0, 'utf8').trim();
const out = [];

function go(i) {
  if (i === s.length) return;
  if (i === 0 || s[i] !== s[i - 1]) out.push(s[i]);   // first letter of its run
  go(i + 1);
}

go(0);
console.log(out.join(''));
