import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  edge: prog`
// This part reads the grid g.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const [rows, cols] = lines.shift().split(" ").map(Number);
const g = lines.map((line) => line.split(" ").map(Number));

let flowers = 0;
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) {
      flowers += g[r][c];
    }
  }
}
console.log(flowers);
`,
  snake: prog`
// This part reads rows and cols.
const [rows, cols] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (let r = 0; r < rows; r++) {
  const line = [];
  for (let c = 0; c < cols; c++) {
    let house = r * cols + c + 1;
    if (r % 2 === 1) {
      house = r * cols + (cols - c);
    }
    line.push(house);
  }
  console.log(line.join(" "));
}
`,
  around: prog`
// This part reads your seat, row and col, and the grid room.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const [row, col] = lines.shift().split(" ").map(Number);
const [rows, cols] = lines.shift().split(" ").map(Number);
const room = lines.map((line) => line.split(" ").map(Number));

let taken = 0;
for (let r = row - 1; r <= row + 1; r++) {
  for (let c = col - 1; c <= col + 1; c++) {
    const inside = r >= 0 && r < rows && c >= 0 && c < cols;
    const own = r === row && c === col;
    if (inside && !own) {
      taken += room[r][c];
    }
  }
}
console.log(taken);
`,
  photo: prog`
// This part reads the grid g.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const [rows, cols] = lines.shift().split(" ").map(Number);
const g = lines.map((line) => line.split(" ").map(Number));

for (let c = 0; c < cols; c++) {
  const line = [];
  for (let r = rows - 1; r >= 0; r--) {
    line.push(g[r][c]);
  }
  console.log(line.join(" "));
}
`,
}
export default solutions
