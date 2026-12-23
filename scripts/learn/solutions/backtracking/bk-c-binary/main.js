const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const path = [];
const out = [];
function go() {
  if (path.length === n) { out.push(path.join('')); return; }
  for (const bit of ['0', '1']) {
    path.push(bit);                             // choose
    go();                                       // explore
    path.pop();                                 // un-choose
  }
}
go();
console.log(out.join('\n'));
