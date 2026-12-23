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

const n = num(), m = num(), k = num();
const a = [], b = [];
for (let i = 0; i < n; i++) a.push(num());
for (let j = 0; j < m; j++) b.push(num());
const h = new Heap((x, y) => x[0] - y[0]);        // [sum, i, j]
for (let i = 0; i < n; i++) h.push([a[i] + b[0], i, 0]);   // one front per row
const out = [];
for (let t = 0; t < k; t++) {
    const [s, i, j] = h.pop();
    out.push(s);
    if (j + 1 < m) h.push([a[i] + b[j + 1], i, j + 1]);
}
console.log(out.join(' '));
