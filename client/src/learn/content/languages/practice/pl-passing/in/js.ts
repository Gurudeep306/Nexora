import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    'clock-on': {
      starter: prog`
function moveOn(hour, minute, passed) {
  // your code here
  return [hour, minute];
}

// This part reads hour, minute and passed.
let [hour, minute, passed] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

[hour, minute] = moveOn(hour, minute, passed);
console.log(hour, minute);
`,
      idiom: "A function can't change the caller's numbers in JavaScript. It hands back new ones.",
    },
    'back-of-queue': {
      starter: prog`
function nextTurn(queue) {
  // your code here
}

// This part reads queue.
const queue = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

nextTurn(queue);
console.log(queue.join(" "));
`,
      idiom: 'Shorter: `queue.push(queue.shift())`. It takes the first off and puts it on at the end.',
    },
    pour: {
      starter: prog`
function pour(first, second, room) {
  // your code here
  return [first, second];
}

// This part reads first, second and room.
const [first, second, room] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const [left, right] = pour(first, second, room);
console.log(left, right);
`,
      idiom: '`const amount = Math.min(first, room - second);` finds the smaller one in a single line.',
    },
    'in-place': {
      starter: prog`
function inPlace(row) {
  row.sort((a, b) => a - b); // this sorts the caller's own row
  return 0; // your code here
}

// This part reads row.
const row = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(inPlace(row));
console.log(row.join(" "));
`,
      idiom: '`row.toSorted((a, b) => a - b)` gives a sorted copy and leaves `row` alone.',
    },
  },
}
export default pack
