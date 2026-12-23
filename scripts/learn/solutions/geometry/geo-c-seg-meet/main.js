const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const orient = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
// P is on segment AB, given that it is on the line AB
const inBox = (ax, ay, bx, by, px, py) =>
  Math.min(ax, bx) <= px && px <= Math.max(ax, bx) && Math.min(ay, by) <= py && py <= Math.max(ay, by);

function meet(ax, ay, bx, by, cx, cy, dx, dy) {
  const d1 = orient(ax, ay, bx, by, cx, cy), d2 = orient(ax, ay, bx, by, dx, dy);
  const d3 = orient(cx, cy, dx, dy, ax, ay), d4 = orient(cx, cy, dx, dy, bx, by);
  if (Math.sign(d1) * Math.sign(d2) < 0 && Math.sign(d3) * Math.sign(d4) < 0) return true;   // a proper crossing
  return (d1 === 0 && inBox(ax, ay, bx, by, cx, cy)) || (d2 === 0 && inBox(ax, ay, bx, by, dx, dy))
    || (d3 === 0 && inBox(cx, cy, dx, dy, ax, ay)) || (d4 === 0 && inBox(cx, cy, dx, dy, bx, by));
}

const q = data[0];
const out = [];
for (let i = 0; i < q; i++) out.push(meet(...data.slice(1 + 8 * i, 9 + 8 * i)) ? 'YES' : 'NO');
console.log(out.join('\n'));
