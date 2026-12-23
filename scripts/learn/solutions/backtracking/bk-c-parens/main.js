const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const path = [];
const out = [];
function go(open, close) {
  if (path.length === 2 * n) { out.push(path.join('')); return; }
  if (open < n) { path.push('('); go(open + 1, close); path.pop(); }
  if (close < open) { path.push(')'); go(open, close + 1); path.pop(); }   // something to close
}
go(0, 0);
console.log(out.length + '\n' + out.join('\n'));
