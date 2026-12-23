const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

class MinHeap {
    constructor() { this.a = []; }
    push(x) {
        const a = this.a;
        a.push(x);
        let i = a.length - 1;
        while (i > 0 && a[(i - 1) >> 1] > a[i]) {
            const p = (i - 1) >> 1;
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
                if (c + 1 < a.length && a[c + 1] < a[c]) c++;   // the smaller child
                if (a[i] <= a[c]) break;
                [a[i], a[c]] = [a[c], a[i]];
                i = c;
            }
        }
        return top;
    }
}

const q = num();
const h = new MinHeap();
const out = [];
for (let t = 0; t < q; t++) {
    const op = next();
    if (op === 'push') h.push(num());
    else if (op === 'pop') out.push(h.a.length ? h.pop() : 'EMPTY');
    else if (op === 'top') out.push(h.a.length ? h.a[0] : 'EMPTY');
    else out.push(h.a.length);
}
console.log(out.join('\n'));
