import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    again: {
      starter: prog`
// the number, or an error if the text is no whole number
function toInt(text) {
  const n = Number(text);
  if (!Number.isInteger(n)) throw new Error("not a number");
  return n;
}

const words = require("fs").readFileSync(0, "utf8").trim().split(" ");

// your code here
console.log(toInt(words[0]));
`,
      idiom: 'JavaScript itself does not fail here: `Number("two")` is `NaN`. So `toInt` turns that into an error.',
    },
    seat: {
      starter: prog`
const taken = [false, false, false, false, false, false];    // taken[1] to taken[5]

function book(seat) {
  if (seat > 5) {
    throw new Error("no such seat");
  }
  // your code here
}

for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  const seat = Number(word);
  try {
    book(seat);
    console.log("booked", seat);
  } catch (e) {
    console.log(e.message);
  }
}
`,
      idiom: '`taken[6]` is `undefined`, not an error. Without the first check, seat 6 would be booked.',
    },
    clock: {
      starter: prog`
// the number, or an error if the text is no whole number
function toInt(text) {
  const n = Number(text);
  if (text === "" || !Number.isInteger(n)) throw new Error("not a number");
  return n;
}

function minutes(text) {
  return toInt(text);    // your code here
}

for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  try {
    console.log(minutes(word));
  } catch {
    console.log("no time");
  }
}
`,
      idiom: '`Number("")` is 0 in JavaScript. That is why `toInt` asks about the empty text first.',
    },
    group: {
      starter: prog`
// the number, or an error if the text is no whole number
function toInt(text) {
  const n = Number(text);
  if (!Number.isInteger(n)) throw new Error("not a number");
  return n;
}

const lines = require("fs").readFileSync(0, "utf8").trimEnd().split("\n");
let box = 100;
for (const line of lines) {
  const words = line.split(" ");

  // your code here
  box -= toInt(words[0]);
  console.log(box);
}
`,
      idiom: 'Work on a copy, then replace: databases do the same, and call it a transaction.',
    },
  },
}
export default pack
