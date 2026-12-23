const t = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/);
// a small binary max-heap on item[0]
class MaxHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(x) {
    const a = this.a; a.push(x);
    let i = a.length - 1;
    while (i > 0) { const pa = (i - 1) >> 1; if (a[pa][0] >= a[i][0]) break; [a[pa], a[i]] = [a[i], a[pa]]; i = pa; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] > a[m][0]) m = l;
        if (r < a.length && a[r][0] > a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
}
const q = Number(t[0]);
const posts = Array.from({ length: 501 }, () => []);   // per user: [time, id], oldest first
const follows = Array.from({ length: 501 }, () => new Set());
let clock = 0, p = 1;
const out = [];
for (let k = 0; k < q; k++) {
  const op = t[p];
  if (op === 'post') { posts[Number(t[p + 1])].push([++clock, t[p + 2]]); p += 3; }
  else if (op === 'follow') { const a = Number(t[p + 1]), b = Number(t[p + 2]); if (a !== b) follows[a].add(b); p += 3; }
  else if (op === 'unfollow') { follows[Number(t[p + 1])].delete(Number(t[p + 2])); p += 3; }
  else {
    const u = Number(t[p + 1]);
    p += 2;
    const heap = new MaxHeap();                          // [time, user, index]
    for (const v of [u, ...follows[u]]) {
      const ps = posts[v];
      if (ps.length) heap.push([ps[ps.length - 1][0], v, ps.length - 1]);
    }
    const feed = [];
    while (heap.size && feed.length < 10) {
      const [, v, j] = heap.pop();
      feed.push(posts[v][j][1]);
      if (j > 0) heap.push([posts[v][j - 1][0], v, j - 1]);   // next newest from v
    }
    out.push(feed.length ? feed.join(' ') : '-');
  }
}
console.log(out.length ? out.join('\n') : 'NONE');
