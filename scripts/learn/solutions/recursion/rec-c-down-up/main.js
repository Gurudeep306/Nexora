const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];

function go(n) {
  if (n === 0) return;
  out.push(n);       // on the way down
  go(n - 1);
  out.push(n);       // on the way back up
}

go(n);
console.log(out.join(' '));
