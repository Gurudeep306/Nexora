const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

const n = Number(data[pos++]);
const a = data.slice(pos, pos + n);
const out = [];
const st = [[0, n - 1]];
while (st.length) {
    const [lo, hi] = st.pop();
    if (lo > hi) continue;
    const m = (lo + hi) >> 1;
    out.push(a[m]);
    st.push([m + 1, hi]); // right pushed first, so the left range comes out first
    st.push([lo, m - 1]);
}
console.log(out.join(' '));
