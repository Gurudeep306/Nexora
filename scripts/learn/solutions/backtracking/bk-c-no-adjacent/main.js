const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const path = [];
const out = [];
function go() {
  if (path.length === n) { out.push(path.join('')); return; }
  path.push('0'); go(); path.pop();
  if (!path.length || path[path.length - 1] === '0') {   // a 1 may not follow a 1
    path.push('1'); go(); path.pop();
  }
}
go();
console.log(out.length + '\n' + out.join('\n'));
