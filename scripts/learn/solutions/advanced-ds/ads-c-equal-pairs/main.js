const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
let p = 0;
const n = data[p++], q = data[p++];
const a = data.slice(p, p + n); p += n;
const vals = [...new Set(a)].sort((x, y) => x - y);      // values become 0 .. n-1
const pos = new Map(vals.map((v, i) => [v, i]));
for (let i = 0; i < n; i++) a[i] = pos.get(a[i]);
const V = n;
const L = new Int32Array(q), R = new Int32Array(q);
for (let i = 0; i < q; i++) { L[i] = data[p++] - 1; R[i] = data[p++] - 1; }
let B = 1;
while (B * B < n) B++;
const order = Array.from({ length: q }, (_, i) => i).sort((x, y) => {
  const bx = Math.floor(L[x] / B), by = Math.floor(L[y] / B);
  if (bx !== by) return bx - by;
  return bx & 1 ? R[y] - R[x] : R[x] - R[y];       // odd blocks sweep r downwards
});
const cnt = new Int32Array(V + 1), of = new Int32Array(n + 2);   // of[k] = values seen exactly k times (if used)
let cur = 0;                                       // cur = pairs inside the window; a new copy pairs with every copy already there
const add = (i) => { const x = a[i]; cur += cnt[x]++; };
const remove = (i) => { const x = a[i]; cur -= --cnt[x]; };
const ans = new Array(q);
let curL = 0, curR = -1;
for (const id of order) {
  while (curR < R[id]) add(++curR);                // grow first ...
  while (curL > L[id]) add(--curL);
  while (curR > R[id]) remove(curR--);             // ... then shrink
  while (curL < L[id]) remove(curL++);
  ans[id] = cur;
}
console.log(ans.join('\n'));
