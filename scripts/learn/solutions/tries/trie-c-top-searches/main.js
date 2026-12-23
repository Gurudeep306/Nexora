const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const word = [], cnt = [];
const better = (a, b) => (cnt[a] !== cnt[b] ? cnt[a] > cnt[b] : word[a] < word[b]);
const nxt = [new Int32Array(26)];
const top = [[]];
for (let i = 0; i < n; i++) {
    word.push(next());
    cnt.push(num());
    let cur = 0;
    const w = word[i];
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); top.push([]); }
        cur = nxt[cur][c];
        const t = top[cur];                     // insert i into this node's best three
        t.push(i);
        for (let j = t.length - 1; j > 0 && better(t[j], t[j - 1]); j--) [t[j], t[j - 1]] = [t[j - 1], t[j]];
        if (t.length > 3) t.pop();
    }
}
const q = num();
const out = [];
for (let i = 0; i < q; i++) {
    const p = next();
    let cur = 0;
    for (let k = 0; k < p.length; k++) if (!(cur = nxt[cur][p.charCodeAt(k) - 97])) break;
    out.push(cur ? top[cur].map((j) => word[j]).join(' ') : '-');
}
console.log(out.join('\n'));
