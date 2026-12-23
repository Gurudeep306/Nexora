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
const a = [];
for (let i = 0; i < n; i++) a.push(num());
const lo = new Heap((x, y) => y - x);             // the smaller half (max-heap)
const hi = new Heap((x, y) => x - y);             // the larger half (min-heap)
const dead = new Map();                           // deletions not yet carried out
let nlo = 0, nhi = 0;                             // live sizes
const prune = (h) => {
    while (h.size && (dead.get(h.peek()) || 0) > 0) {
        const x = h.pop();
        dead.set(x, dead.get(x) - 1);
    }
};
const add = (x) => {
    if (!lo.size || x <= lo.peek()) { lo.push(x); nlo++; } else { hi.push(x); nhi++; }
};
const remove = (x) => {
    dead.set(x, (dead.get(x) || 0) + 1);
    if (lo.size && x <= lo.peek()) { nlo--; if (x === lo.peek()) prune(lo); }
    else { nhi--; if (hi.size && x === hi.peek()) prune(hi); }
};
const balance = () => {
    while (nlo > nhi + 1) { hi.push(lo.pop()); nlo--; nhi++; prune(lo); }
    while (nlo < nhi) { lo.push(hi.pop()); nhi--; nlo++; prune(hi); }
};
for (let i = 0; i < k; i++) { add(a[i]); balance(); }
const out = [lo.peek()];
for (let i = k; i < n; i++) {
    add(a[i]);
    remove(a[i - k]);
    balance();
    out.push(lo.peek());
}
console.log(out.join(' '));
