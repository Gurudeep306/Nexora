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

// Answers stay below 10^16, but products can reach 10^18: use BigInt throughout
const n = num(), k = num();
const ps = [];
for (let i = 0; i < k; i++) ps.push(BigInt(next()));
const LIM = 10n ** 18n;
const h = new Heap((x, y) => (x < y ? -1 : x > y ? 1 : 0));
h.push(1n);
let x = 1n;
for (let t = 0; t < n; t++) {
    x = h.pop();
    while (h.size && h.peek() === x) h.pop();     // the same number can arrive several ways
    for (const p of ps) if (x <= LIM / p) h.push(x * p);
}
console.log(x.toString());
