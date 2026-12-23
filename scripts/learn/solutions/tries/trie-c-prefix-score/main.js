const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const words = [];
const nxt = [new Int32Array(26)];
const pass = [0];
for (let i = 0; i < n; i++) {
    const w = next();
    words.push(w);
    let cur = 0;
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) { nxt[cur][c] = nxt.length; nxt.push(new Int32Array(26)); pass.push(0); }
        cur = nxt[cur][c];
        pass[cur]++;
    }
}
const out = [];
for (const w of words) {                        // the path's counts are its prefixes' scores
    let cur = 0, total = 0;
    for (let k = 0; k < w.length; k++) {
        cur = nxt[cur][w.charCodeAt(k) - 97];
        total += pass[cur];                     // at most 2e5 * 1e5: exact in a double
    }
    out.push(total);
}
console.log(out.join('\n'));
