import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    fits: {
      starter: prog`
function fits(parcel, box) {
  return parcel === box;    // your code here
}

// This part reads the parcel and the box.
const [a, b, c, d] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
const parcel = { width: a, height: b };
const box = { width: c, height: d };

console.log(fits(parcel, box) ? "yes" : "no");
`,
      idiom: 'A function that answers yes or no hands back the condition itself. No `if` is needed.',
    },
    compass: {
      starter: prog`
const Direction = Object.freeze({ NORTH: "north", EAST: "east", SOUTH: "south", WEST: "west" });

function turned(d, step) {
  return step === "R" ? Direction.EAST : d;    // your code here
}

// This part reads the steps, one letter after the other.
let d = Direction.NORTH;
for (const step of require("fs").readFileSync(0, "utf8").trim()) d = turned(d, step);
console.log(d);
`,
      idiom: 'In JavaScript `-1 % 4` is -1, not 3. So go 3 steps on instead of 1 back.',
    },
    points: {
      starter: prog`
// This part reads the teams.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const teams = lines.slice(1).map((line) => {
  const [name, points, runs] = line.split(" ");
  return { name, points: Number(points), runs: Number(runs) };
});

// your code here
for (const t of teams) console.log(t.name);
`,
      idiom: 'Short and often seen: `(a, b) => b.points - a.points || b.runs - a.runs`. A 0 goes on to the second part.',
    },
    rooms: {
      starter: prog`
// This part reads the rooms.
const [n, ...numbers] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const rooms = [];
for (let i = 0; i < n; i++) {
  rooms.push({ number: numbers.shift(), beds: numbers.shift(), taken: false });
}

// What is left are the groups.
for (const group of numbers) {
  let best = null;    // the best room so far
  // your code here
  if (best === null) {
    console.log("none");
  } else {
    console.log(best.number);
    // and here
  }
}
`,
      idiom: '`best` is a second arrow to the room in the list. `{ ...best }` would be a copy.',
    },
  },
}
export default pack
