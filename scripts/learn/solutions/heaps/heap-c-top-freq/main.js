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

const n = num(), k = num();
const cnt = new Map();
for (let i = 0; i < n; i++) {
    const x = num();
    cnt.set(x, (cnt.get(x) || 0) + 1);
}
// [count, value]; root = the worst: smaller count, or same count and larger value
const h = new Heap((x, y) => x[0] !== y[0] ? x[0] - y[0] : y[1] - x[1]);
for (const [v, c] of cnt) {
    h.push([c, v]);
    if (h.size > k) h.pop();                      // evict the weakest
}
const best = [];
while (h.size) best.push(h.pop());
best.reverse();
console.log(best.map(([c, v]) => v + ' ' + c).join('\n'));
