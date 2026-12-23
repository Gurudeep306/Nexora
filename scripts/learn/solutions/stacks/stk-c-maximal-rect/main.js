const data = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const r = Number(data[0]), c = Number(data[1]);
const h = new Array(c).fill(0);
const st = new Int32Array(c + 1);

function largest(a) {
  let top = 0, best = 0;
  for (let i = 0; i <= c; i++) {
    const hh = i === c ? 0 : a[i];
    while (top > 0 && a[st[top - 1]] >= hh) {
      const height = a[st[--top]];
      const width = top === 0 ? i : i - st[top - 1] - 1;
      if (height * width > best) best = height * width;
    }
    st[top++] = i;
  }
  return best;
}

let best = 0;
for (let i = 0; i < r; i++) {
  const row = data[2 + i];
  for (let j = 0; j < c; j++) h[j] = row[j] === '1' ? h[j] + 1 : 0;
  best = Math.max(best, largest(h));
}
console.log(best);
