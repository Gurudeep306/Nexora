const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const s = [];
for (let i = 0; i < n; i++) s.push(data.slice(1 + 4 * i, 5 + 4 * i));
const orient = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
const inBox = (ax, ay, bx, by, px, py) =>
  Math.min(ax, bx) <= px && px <= Math.max(ax, bx) && Math.min(ay, by) <= py && py <= Math.max(ay, by);

function meet([ax, ay, bx, by], [cx, cy, dx, dy]) {
  const d1 = orient(ax, ay, bx, by, cx, cy), d2 = orient(ax, ay, bx, by, dx, dy);
  const d3 = orient(cx, cy, dx, dy, ax, ay), d4 = orient(cx, cy, dx, dy, bx, by);
  if (Math.sign(d1) * Math.sign(d2) < 0 && Math.sign(d3) * Math.sign(d4) < 0) return true;   // a proper crossing
  return (d1 === 0 && inBox(ax, ay, bx, by, cx, cy)) || (d2 === 0 && inBox(ax, ay, bx, by, dx, dy))
    || (d3 === 0 && inBox(cx, cy, dx, dy, ax, ay)) || (d4 === 0 && inBox(cx, cy, dx, dy, bx, by));
}

let total = 0;
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (meet(s[i], s[j])) total++;
console.log(String(total));
