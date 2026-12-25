import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  again: prog`
// the number, or an error if the text is no whole number
function toInt(text) {
  const n = Number(text);
  if (!Number.isInteger(n)) throw new Error("not a number");
  return n;
}

const words = require("fs").readFileSync(0, "utf8").trim().split(" ");

let answered = false;
for (const word of words) {
  try {
    const tickets = toInt(word);
    console.log(tickets, "tickets");
    answered = true;
    break;
  } catch {
    console.log("again");
  }
}
if (!answered) {
  console.log("nobody answered");
}
`,
  seat: prog`
const taken = [false, false, false, false, false, false];    // taken[1] to taken[5]

function book(seat) {
  if (seat < 1 || seat > 5) {
    throw new Error("no such seat");
  }
  if (taken[seat]) {
    throw new Error("already taken");
  }
  taken[seat] = true;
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
  clock: prog`
// the number, or an error if the text is no whole number
function toInt(text) {
  const n = Number(text);
  if (text === "" || !Number.isInteger(n)) throw new Error("not a number");
  return n;
}

function minutes(text) {
  const colon = text.indexOf(":");
  if (colon === -1) {
    throw new Error("no colon");
  }
  const h = toInt(text.slice(0, colon));
  const m = toInt(text.slice(colon + 1));
  if (h < 0 || h > 23 || m < 0 || m > 59) {
    throw new Error("not on the clock");
  }
  return h * 60 + m;
}

for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  try {
    console.log(minutes(word));
  } catch {
    console.log("no time");
  }
}
`,
  group: prog`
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

  try {
    let left = box;
    for (const word of words) {
      const amount = toInt(word);
      if (amount > left) {
        throw new Error("not enough");
      }
      left -= amount;
    }
    box = left;
    console.log(box);
  } catch {
    console.log("refused");
  }
}
`,
}
export default solutions
