const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];
const num = () => Number(data[pos++]);

const n = num();
const nxt = [new Int32Array(26)];               // node 0 is the root; 0 means "no child"
for (let i = 0; i < n; i++) {
    const w = next();
    let cur = 0;
    for (let k = 0; k < w.length; k++) {
        const c = w.charCodeAt(k) - 97;
        if (!nxt[cur][c]) {                     // a new prefix: make its node
            nxt[cur][c] = nxt.length;
            nxt.push(new Int32Array(26));
        }
        cur = nxt[cur][c];
    }
}
console.log(String(nxt.length - 1));
