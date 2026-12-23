const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;

const q = Number(data[pos++]);
const starts = [], ends = []; // accepted bookings, sorted by start
const out = [];
for (let i = 0; i < q; i++) {
    const s = Number(data[pos++]), e = Number(data[pos++]);
    let lo = 0, hi = starts.length; // first booking starting at or after s
    while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (starts[m] < s) lo = m + 1; else hi = m;
    }
    const ok = (lo === starts.length || starts[lo] >= e) && (lo === 0 || ends[lo - 1] <= s);
    if (ok) {
        starts.splice(lo, 0, s);
        ends.splice(lo, 0, e);
    }
    out.push(ok ? 'YES' : 'NO');
}
console.log(out.join('\n'));
