const v = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean).map(BigInt);
// BigInt: one area can reach 4e18, beyond the 2^53 a double holds exactly
const [ax1, ay1, ax2, ay2, bx1, by1, bx2, by2] = v;
const mx = (x, y) => (x > y ? x : y), mn = (x, y) => (x < y ? x : y);
const a = (ax2 - ax1) * (ay2 - ay1), b = (bx2 - bx1) * (by2 - by1);
const w = mx(0n, mn(ax2, bx2) - mx(ax1, bx1)); // overlap, or 0
const h = mx(0n, mn(ay2, by2) - mx(ay1, by1));
console.log((a + b - w * h).toString());
