import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  station: prog`
// This part reads the line s.
const s = require("fs").readFileSync(0, "utf8").trimEnd();

const open = s.indexOf("(");
const close = s.indexOf(")", open);
if (open === -1 || close === -1) {
  console.log("none");
} else {
  console.log(s.slice(open + 1, close));
}
`,
  surname: prog`
// This part reads the line s.
const s = require("fs").readFileSync(0, "utf8").trimEnd();

const result = [];
for (const name of s.split(",")) {
  const space = name.indexOf(" ");
  if (space === -1) {
    result.push(name);
  } else {
    result.push(name.slice(space + 1) + " " + name.slice(0, space));
  }
}
console.log(result.join(", "));
`,
  playlist: prog`
// This part reads the songs.
const songs = require("fs").readFileSync(0, "utf8").trim().split(" ");

let total = 0;
for (const song of songs) {
  const [minutes, seconds] = song.split(":").map(Number);
  total += minutes * 60 + seconds;
}
const rest = String(total % 60).padStart(2, "0");
console.log(Math.floor(total / 60) + ":" + rest);
`,
  lakhs: prog`
// This part reads the number as a text.
const digits = require("fs").readFileSync(0, "utf8").trimEnd();

let result = "";
for (let i = 0; i < digits.length; i++) {
  const left = digits.length - i;
  if (i > 0 && left >= 3 && left % 2 === 1) {
    result += ",";
  }
  result += digits[i];
}
console.log(result);
`,
}
export default solutions
