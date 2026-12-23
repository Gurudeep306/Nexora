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

const n = num(), k = num();
const a = [];
for (let i = 0; i < n; i++) a.push(num());
for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(a, i, n, true);   // build a max-heap
const out = [a.join(' ')];
for (let r = 0, end = n - 1; r < k; r++, end--) {
    [a[0], a[end]] = [a[end], a[0]];
    siftDown(a, 0, end, true);
    out.push(a.join(' '));
}
console.log(out.join('\n'));
