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

const n = num();
const lo = new Heap((x, y) => y - x);             // the smaller half (max-heap)
const hi = new Heap((x, y) => x - y);             // the larger half (min-heap)
const out = [];
for (let i = 0; i < n; i++) {
    const x = num();
    if (!lo.size || x <= lo.peek()) lo.push(x); else hi.push(x);
    if (lo.size > hi.size + 1) hi.push(lo.pop());
    else if (hi.size > lo.size) lo.push(hi.pop());
    if (lo.size > hi.size) out.push(String(lo.peek()));
    else {
        const s = lo.peek() + hi.peek();
        out.push(Math.floor(s / 2) + (s % 2 ? '.5' : ''));
    }
}
console.log(out.join('\n'));
