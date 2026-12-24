const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num(), q = num();
const nxt = [new Int32Array(26)];
const pass = [0];
for (let i = 0; i < n; i++) {
    const w = next();
    let cur = 0;
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); pass.push(0); }
        cur = nxt[cur][c];
        pass[cur]++;                            // one more word goes through here
    }
}
const out = [];
for (let i = 0; i < q; i++) {
    const p = next();
    let cur = 0;
    for (let k = 0; k < p.length; k++) {
        cur = nxt[cur][p.charCodeAt(k) - 97];
        if (!cur) break;                        // no word has this prefix
    }
    out.push(cur ? pass[cur] : 0);
}
console.log(out.join('\n'));
