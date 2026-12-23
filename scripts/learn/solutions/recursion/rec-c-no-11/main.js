const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];

function go(cur) {
  if (cur.length === n) { out.push(cur); return; }
  go(cur + '0');
  if (cur === '' || cur[cur.length - 1] === '0') go(cur + '1');   // a 1 may follow only a 0
}

go('');
console.log(out.join('\n'));
