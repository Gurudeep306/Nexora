const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const nxt = [new Int32Array(26)];
const isEnd = [false];
const walk = (s) => {                           // the node for s, or -1
    let cur = 0;
    for (let k = 0; k < s.length; k++) {
        cur = nxt[cur][s.charCodeAt(k) - 97];
        if (!cur) return -1;
    }
    return cur;
};
const q = num();
const out = [];
for (let i = 0; i < q; i++) {
    const op = next(), w = next();
    if (op === 'insert') {
        let cur = 0;
        for (let k = 0; k < w.length; k++) {
            const c = w.charCodeAt(k) - 97;
            if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); isEnd.push(false); }
            cur = nxt[cur][c];
        }
        isEnd[cur] = true;                      // the star
    } else {
        const node = walk(w);
        const yes = op === 'search' ? node >= 0 && isEnd[node] : node >= 0;
        out.push(yes ? 'YES' : 'NO');
    }
}
console.log(out.join('\n'));
