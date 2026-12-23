const v = require('fs').readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const n = v[0], target = v[1];
const cars = [];
for (let i = 0; i < n; i++) cars.push([v[2 + i], v[2 + n + i]]);
cars.sort((x, y) => y[0] - x[0]);
const st = [];
for (const [p, s] of cars) {
  const d = target - p;
  // products stay below 10^12, exact in a double
  if (!st.length || d * st[st.length - 1][1] > st[st.length - 1][0] * s) st.push([d, s]);
}
console.log(st.length);
