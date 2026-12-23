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
const sp = [], ef = [];
for (let i = 0; i < n; i++) sp.push(num());
for (let i = 0; i < n; i++) ef.push(num());
const order = [...Array(n).keys()].sort((x, y) => ef[y] - ef[x]);   // highest efficiency first
const h = new Heap((x, y) => x - y);              // the k fastest so far
let total = 0, best = 0n;                         // total ≤ 10^10 fits; the product needs BigInt
for (const i of order) {
    h.push(sp[i]);
    total += sp[i];
    if (h.size > k) total -= h.pop();
    const cand = BigInt(total) * BigInt(ef[i]);   // ef[i] is the smallest efficiency so far
    if (cand > best) best = cand;
}
console.log(best.toString());
