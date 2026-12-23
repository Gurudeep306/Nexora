const [n, S] = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const path = [];
const out = [];
function go(left) {
  if (path.length === n) { if (left === 0) out.push(path.join('')); return; }
  for (let d = path.length ? 0 : 1; d <= 9; d++) {
    if (d > left) break;                              // overshoots
    if (left - d > 9 * (n - path.length - 1)) continue;   // the rest cannot catch up
    path.push(d);
    go(left - d);
    path.pop();
  }
}
go(S);
console.log(out.length ? out.length + '\n' + out.join('\n') : '0');
