const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

class Heap {
    // less(x, y) < 0 when x must come out before y
    constructor(less) { this.a = []; this.less = less; }
    get size() { return this.a.length; }
    peek() { return this.a[0]; }
    push(x) {
        const a = this.a;
        a.push(x);
        for (let i = a.length - 1; i > 0;) {
            const p = (i - 1) >> 1;
            if (this.less(a[i], a[p]) >= 0) break;
            [a[i], a[p]] = [a[p], a[i]];
            i = p;
        }
    }
    pop() {
        const a = this.a, top = a[0], last = a.pop();
        if (a.length) {
            a[0] = last;
            for (let i = 0; ;) {
                let c = 2 * i + 1;
                if (c >= a.length) break;
                if (c + 1 < a.length && this.less(a[c + 1], a[c]) < 0) c++;
                if (this.less(a[c], a[i]) >= 0) break;
                [a[i], a[c]] = [a[c], a[i]];
                i = c;
            }
        }
        return top;
    }
}

const k = num();
const L = [];
for (let i = 0; i < k; i++) {
    const m = num(), l = [];
    for (let j = 0; j < m; j++) l.push(num());
    L.push(l);
}
const h = new Heap((x, y) => x[0] - y[0]);        // [value, list, position]
let hi = -Infinity;
L.forEach((l, i) => { h.push([l[0], i, 0]); hi = Math.max(hi, l[0]); });
let best = null;
for (;;) {
    const [lo, i, j] = h.pop();
    if (!best || hi - lo < best[1] - best[0] || (hi - lo === best[1] - best[0] && lo < best[0])) best = [lo, hi];
    if (j + 1 === L[i].length) break;             // the bottom cannot rise any more
    h.push([L[i][j + 1], i, j + 1]);
    hi = Math.max(hi, L[i][j + 1]);
}
console.log(best[0] + ' ' + best[1]);
