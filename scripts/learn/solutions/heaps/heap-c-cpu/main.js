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
const s = [], d = [];
for (let i = 0; i < n; i++) { s.push(num()); d.push(num()); }
const order = [...Array(n).keys()].sort((x, y) => s[x] - s[y]);
const ready = new Heap((x, y) => d[x] !== d[y] ? d[x] - d[y] : x - y);   // (duration, index)
let t = 0, j = 0;                                 // the clock stays below 2^53
const out = [];
for (let done = 0; done < n; done++) {
    if (!ready.size && t < s[order[j]]) t = s[order[j]];   // idle until the next arrival
    while (j < n && s[order[j]] <= t) ready.push(order[j++]);
    const i = ready.pop();
    out.push(i);
    t += d[i];
}
console.log(out.join(' '));
