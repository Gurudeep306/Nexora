const KEYS = ['', '', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'];
const d = require('fs').readFileSync(0, 'utf8').trim();
const path = [];
const out = [];
function go(i) {
  if (i === d.length) { out.push(path.join('')); return; }
  for (const ch of KEYS[Number(d[i])]) { path.push(ch); go(i + 1); path.pop(); }   // one letter per digit
}
go(0);
console.log(out.length + '\n' + out.join('\n'));
