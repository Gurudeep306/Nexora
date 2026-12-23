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
let w = num();
const pro = [], cap = [];
for (let i = 0; i < n; i++) pro.push(num());
for (let i = 0; i < n; i++) cap.push(num());
const order = [...Array(n).keys()].sort((x, y) => cap[x] - cap[y]);   // by capital needed
const h = new Heap((x, y) => y - x);              // affordable profits (max-heap)
for (let j = 0, t = 0; t < k; t++) {
    while (j < n && cap[order[j]] <= w) h.push(pro[order[j++]]);
    if (!h.size) break;                           // nothing affordable is left
    w += h.pop();
}
console.log(w);
