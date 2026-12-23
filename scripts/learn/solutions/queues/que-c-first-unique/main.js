const s = require('fs').readFileSync(0, 'utf8').trim();
const cnt = new Array(26).fill(0);
const q = [];
let head = 0;                                       // the queue is q[head ..]
const out = [];
for (const c of s) {
  cnt[c.charCodeAt(0) - 97]++;
  q.push(c);
  while (head < q.length && cnt[q[head].charCodeAt(0) - 97] > 1) head++;  // repeated: never unique again
  out.push(head < q.length ? q[head] : '#');
}
console.log(out.join(''));
