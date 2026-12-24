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
const adj = Array.from({ length: n + 1 }, () => []);
for (let j = 0; j < m; j++) {
    const u = num(), v = num(), w = num();
    adj[u].push([v, w]);
    adj[v].push([u, w]);
}
// distances stay below 2^53 (at most 10^14), so plain numbers are exact
const best = new Array(n + 1).fill(Infinity), dist = new Array(n + 1).fill(-1);
const h = new Heap((x, y) => x[0] - y[0]);
best[1] = 0;
h.push([0, 1]);
while (h.size) {
    const [d, u] = h.pop();
    if (dist[u] !== -1) continue;                 // outdated entry: u is already settled
    dist[u] = d;
    for (const [v, w] of adj[u])
        if (dist[v] === -1 && d + w < best[v]) {
            best[v] = d + w;
            h.push([best[v], v]);
        }
}
console.log(dist.slice(1).join(' '));
