const lines = require('fs').readFileSync(0, 'utf8').split('\n');
const q = Number(lines[0]);
const val = [], dead = new Uint8Array(q + 1), st = [], heap = [];
// heap of ids: larger value first, then larger id (nearer the top)
const better = (x, y) => (val[x] !== val[y] ? val[x] > val[y] : x > y);
function hpush(k) {
  heap.push(k);
  let i = heap.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (!better(heap[i], heap[p])) break;
    [heap[i], heap[p]] = [heap[p], heap[i]];
    i = p;
  }
}
function hpop() {
  const top = heap[0], last = heap.pop();
  if (heap.length) {
    heap[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let b = i;
      if (l < heap.length && better(heap[l], heap[b])) b = l;
      if (r < heap.length && better(heap[r], heap[b])) b = r;
      if (b === i) break;
      [heap[i], heap[b]] = [heap[b], heap[i]];
      i = b;
    }
  }
  return top;
}
let size = 0;
const out = [];
for (let i = 1; i <= q; i++) {
  const [op, xs] = lines[i].trim().split(/\s+/);
  if (op === 'push') {
    const k = val.length;
    val.push(Number(xs));
    st.push(k);
    hpush(k);
    size++;
    continue;
  }
  if (size === 0) { out.push('EMPTY'); continue; }
  while (dead[st[st.length - 1]]) st.pop();
  while (dead[heap[0]]) hpop();
  if (op === 'top') out.push(String(val[st[st.length - 1]]));
  else if (op === 'peekMax') out.push(String(val[heap[0]]));
  else if (op === 'pop') { const k = st.pop(); dead[k] = 1; size--; out.push(String(val[k])); }
  else { const k = hpop(); dead[k] = 1; size--; out.push(String(val[k])); }
}
console.log(out.join('\n'));
