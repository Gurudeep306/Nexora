const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];

function hanoi(n, from, via, to) {
  if (n === 0) return;
  hanoi(n - 1, from, to, via);    // clear the way
  out.push(`${from} ${to}`);
  hanoi(n - 1, via, from, to);    // bring them back on top
}

hanoi(n, 'A', 'B', 'C');
console.log(String(2 ** n - 1) + '\n' + out.join('\n'));
