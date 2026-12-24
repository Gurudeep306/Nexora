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

const q = num();
const h = new Heap((x, y) => x - y);
const dead = new Map();                           // value -> deletions not yet carried out
const out = [];
for (let i = 0; i < q; i++) {
    const op = next();
    if (op === 'min') {
        while (h.size && (dead.get(h.peek()) || 0) > 0) {
            const x = h.pop();
            dead.set(x, dead.get(x) - 1);
        }
        out.push(h.size ? h.peek() : 'EMPTY');
    } else {
        const x = num();
        if (op === 'add') h.push(x);
        else dead.set(x, (dead.get(x) || 0) + 1);
    }
}
console.log(out.join('\n'));
