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

let target = num(), fuel = num();
const n = num();
const st = [];
for (let i = 0; i < n; i++) st.push([num(), num()]);
st.push([target, 0]);                             // the target is the last stop to reach
const passed = new Heap((x, y) => y - x);         // fuel of passed stations (max-heap)
let stops = 0, ok = true;                         // totals stay below 2^53
for (const [p, f] of st) {
    while (fuel < p && passed.size) { fuel += passed.pop(); stops++; }
    if (fuel < p) { ok = false; break; }
    passed.push(f);
}
console.log(ok ? stops : -1);
