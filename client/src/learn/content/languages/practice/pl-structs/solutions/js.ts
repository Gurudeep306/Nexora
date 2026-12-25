import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  fits: prog`
function fits(parcel, box) {
  const straight = parcel.width <= box.width && parcel.height <= box.height;
  const turned = parcel.height <= box.width && parcel.width <= box.height;
  return straight || turned;
}

// This part reads the parcel and the box.
const [a, b, c, d] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
const parcel = { width: a, height: b };
const box = { width: c, height: d };

console.log(fits(parcel, box) ? "yes" : "no");
`,
  compass: prog`
const Direction = Object.freeze({ NORTH: "north", EAST: "east", SOUTH: "south", WEST: "west" });

function turned(d, step) {
  const circle = Object.values(Direction);
  const steps = step === "R" ? 1 : 3;
  return circle[(circle.indexOf(d) + steps) % 4];
}

// This part reads the steps, one letter after the other.
let d = Direction.NORTH;
for (const step of require("fs").readFileSync(0, "utf8").trim()) d = turned(d, step);
console.log(d);
`,
  points: prog`
// This part reads the teams.
const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
const teams = lines.slice(1).map((line) => {
  const [name, points, runs] = line.split(" ");
  return { name, points: Number(points), runs: Number(runs) };
});

teams.sort((a, b) => {
  if (a.points !== b.points) {
    return b.points - a.points;
  }
  return b.runs - a.runs;
});
for (const t of teams) console.log(t.name);
`,
  rooms: prog`
// This part reads the rooms.
const [n, ...numbers] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const rooms = [];
for (let i = 0; i < n; i++) {
  rooms.push({ number: numbers.shift(), beds: numbers.shift(), taken: false });
}

// What is left are the groups.
for (const group of numbers) {
  let best = null;    // the best room so far
  for (const room of rooms) {
    if (!room.taken && room.beds >= group) {
      if (best === null || room.beds < best.beds) {
        best = room;
      }
    }
  }
  if (best === null) {
    console.log("none");
  } else {
    console.log(best.number);
    best.taken = true;
  }
}
`,
}
export default solutions
