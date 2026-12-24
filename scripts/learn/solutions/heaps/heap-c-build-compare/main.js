const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

// Sift a[i] down inside a[0 .. n-1]; mx = true for a max-heap. Returns the swaps made.
function siftDown(a, i, n, mx) {
    const better = mx ? (x, y) => x > y : (x, y) => x < y;
    let s = 0;
    for (;;) {
        let c = 2 * i + 1;
        if (c >= n) return s;
        if (c + 1 < n && better(a[c + 1], a[c])) c++;   // the better child; ties go left
        if (!better(a[c], a[i])) return s;
        [a[i], a[c]] = [a[c], a[i]];
        i = c;
        s++;
    }
}

const n = num();
const v = [];
for (let i = 0; i < n; i++) v.push(num());
const a = [];
let up = 0;
for (const x of v) {                              // method 1: push one by one
    a.push(x);
    let i = a.length - 1;
    while (i > 0 && a[(i - 1) >> 1] > a[i]) {
        const p = (i - 1) >> 1;
        [a[i], a[p]] = [a[p], a[i]];
        i = p;
        up++;
    }
}
let down = 0;
for (let i = (n >> 1) - 1; i >= 0; i--) down += siftDown(v, i, n, false);   // method 2: build-heap
console.log(up + ' ' + down);
