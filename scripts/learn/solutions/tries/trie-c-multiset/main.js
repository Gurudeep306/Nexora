const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const nxt = [new Int32Array(26)];
const cnt = [0], pass = [0];
const walk = (s) => {                           // the node for s, or 0 if it does not exist
    let cur = 0;
    for (let k = 0; k < s.length; k++) if (!(cur = nxt[cur][s.charCodeAt(k) - 97])) return 0;
    return cur;
};
const change = (s, d) => {                      // add d along the path (nodes exist)
    let cur = 0;
    for (let k = 0; k < s.length; k++) {
        cur = nxt[cur][s.charCodeAt(k) - 97];
        pass[cur] += d;
    }
    cnt[cur] += d;
};
const q = num();
const out = [];
for (let i = 0; i < q; i++) {
    const op = next(), w = next();
    if (op === 'add') {
        let cur = 0;
        for (let k = 0; k < w.length; k++) {
            const c = w.charCodeAt(k) - 97;
            if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); cnt.push(0); pass.push(0); }
            cur = nxt[cur][c];
        }
        change(w, 1);
    } else if (op === 'del') {
        const node = walk(w);
        if (node && cnt[node] > 0) change(w, -1);
    } else {
        const node = walk(w);
        out.push(node ? (op === 'has' ? cnt[node] : pass[node]) : 0);
    }
}
console.log(out.join('\n'));
