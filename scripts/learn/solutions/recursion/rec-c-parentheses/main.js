const n = Number(require('fs').readFileSync(0, 'utf8').trim());
const out = [];

function go(cur, open, close) {
  if (cur.length === 2 * n) { out.push(cur); return; }
  if (open < n) go(cur + '(', open + 1, close);
  if (close < open) go(cur + ')', open, close + 1);
}

go('', 0, 0);
console.log(out.join('\n'));
