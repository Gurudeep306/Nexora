const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
const q = Number(t[0]);
const arr = [], pos = new Map();                 // pos: element -> its index in arr
const out = [];
for (let j = 0; j < q; j++) {
  const op = t[1 + 2 * j], x = t[2 + 2 * j];
  if (op === 'insert') {
    if (pos.has(x)) { out.push('false'); continue; }
    pos.set(x, arr.length); arr.push(x);
    out.push('true');
  } else if (op === 'remove') {
    if (!pos.has(x)) { out.push('false'); continue; }
    const i = pos.get(x), last = arr[arr.length - 1];
    arr[i] = last; pos.set(last, i);             // fill the hole with the last element
    arr.pop(); pos.delete(x);
    out.push('true');
  } else {
    const i = Number(x);
    out.push(i < arr.length ? arr[i] : '-1');
  }
}
console.log(out.join('\n'));
