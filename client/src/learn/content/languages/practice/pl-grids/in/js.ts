import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    edge: {
      starter: prog`
// This part reads the grid g.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const [rows, cols] = lines.shift().split(" ").map(Number);
const g = lines.map((line) => line.split(" ").map(Number));

let flowers = 0;
// your code here
console.log(flowers);
`,
      idiom: 'Give a long question a name: `const wall = r === 0 || r === rows - 1 || …;` reads better in the `if`.',
    },
    snake: {
      starter: prog`
// This part reads rows and cols.
const [rows, cols] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (let r = 0; r < rows; r++) {
  const line = [];
  for (let c = 0; c < cols; c++) {
    const house = 0;    // your code here
    line.push(house);
  }
  console.log(line.join(" "));
}
`,
      idiom: 'Another way: fill each row forwards, and call `line.reverse()` on every second one.',
    },
    around: {
      starter: prog`
// This part reads your seat, row and col, and the grid room.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const [row, col] = lines.shift().split(" ").map(Number);
const [rows, cols] = lines.shift().split(" ").map(Number);
const room = lines.map((line) => line.split(" ").map(Number));

let taken = 0;
// your code here
console.log(taken);
`,
      idiom: '`room[r]?.[c] ?? 0` is a short way: a missing row or column counts as 0.',
    },
    photo: {
      starter: prog`
// This part reads the grid g.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const [rows, cols] = lines.shift().split(" ").map(Number);
const g = lines.map((line) => line.split(" ").map(Number));

// your code here
`,
      idiom: 'Each new row is `g.map((row) => row[c]).reverse()`: one column, from the bottom up.',
    },
  },
}
export default pack
