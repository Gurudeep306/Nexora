const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const nxt = [new Int32Array(26)];
const isEnd = [false];
const match = (node, p, i) => {
    if (i === p.length) return isEnd[node];
    if (p[i] !== '.') {
        const c = nxt[node][p.charCodeAt(i) - 97];
        return c !== 0 && match(c, p, i + 1);
    }
    for (let c = 0; c < 26; c++) if (nxt[node][c] && match(nxt[node][c], p, i + 1)) return true;   // a dot
    return false;
};
const q = num();
const out = [];
for (let i = 0; i < q; i++) {
    const op = next(), w = next();
    if (op === 'add') {
        let cur = 0;
        for (let k = 0; k < w.length; k++) {
            const c = w.charCodeAt(k) - 97;
            if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); isEnd.push(false); }
            cur = nxt[cur][c];
        }
        isEnd[cur] = true;
    } else {
        out.push(match(0, w, 0) ? 'YES' : 'NO');
    }
}
console.log(out.join('\n'));
