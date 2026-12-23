const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const xs = [], ys = [];
for (let i = 0; i < n; i++) { xs.push(data[1 + 2 * i]); ys.push(data[2 + 2 * i]); }

function locate(qx, qy) {
  let inside = false;
  for (let i = 0; i < n; i++) {
    const ax = xs[i], ay = ys[i], bx = xs[(i + 1) % n], by = ys[(i + 1) % n];
    const o = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax);
    if (o === 0 && Math.min(ax, bx) <= qx && qx <= Math.max(ax, bx) && Math.min(ay, by) <= qy && qy <= Math.max(ay, by)) return 'BOUNDARY';
    // exactly one end strictly above Q, and the edge passes to the right of Q
    if ((ay > qy) !== (by > qy) && (o > 0) === (by > ay)) inside = !inside;
  }
  return inside ? 'INSIDE' : 'OUTSIDE';
}

const q = data[1 + 2 * n], base = 2 + 2 * n;
const out = [];
for (let i = 0; i < q; i++) out.push(locate(data[base + 2 * i], data[base + 2 * i + 1]));
console.log(out.join('\n'));
