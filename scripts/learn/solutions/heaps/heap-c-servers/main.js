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

const n = num(), m = num();
const w = [];
for (let i = 0; i < n; i++) w.push(num());
const freeAt = new Array(n).fill(0);
const byWeight = (x, y) => w[x] !== w[y] ? w[x] - w[y] : x - y;
const free = new Heap(byWeight);
const busy = new Heap((x, y) => freeAt[x] !== freeAt[y] ? freeAt[x] - freeAt[y] : byWeight(x, y));
for (let i = 0; i < n; i++) free.push(i);
const release = (time) => { while (busy.size && freeAt[busy.peek()] <= time) free.push(busy.pop()); };
const out = [];
for (let j = 0; j < m; j++) {
    const d = num();
    let t = j;
    release(t);
    if (!free.size) { t = freeAt[busy.peek()]; release(t); }   // wait for the first server
    const i = free.pop();
    out.push(i);
    freeAt[i] = t + d;                            // set before it enters the busy heap
    busy.push(i);
}
console.log(out.join(' '));
