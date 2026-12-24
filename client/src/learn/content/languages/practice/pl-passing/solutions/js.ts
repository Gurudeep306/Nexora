import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'clock-on': prog`
function moveOn(hour, minute, passed) {
  minute += passed;
  if (minute >= 60) {
    minute -= 60;
    hour = (hour + 1) % 24;
  }
  return [hour, minute];
}

// This part reads hour, minute and passed.
let [hour, minute, passed] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

[hour, minute] = moveOn(hour, minute, passed);
console.log(hour, minute);
`,
  'back-of-queue': prog`
function nextTurn(queue) {
  const first = queue[0];
  for (let i = 1; i < queue.length; i++) {
    queue[i - 1] = queue[i];
  }
  const last = queue.length - 1;
  queue[last] = first;
}

// This part reads queue.
const queue = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

nextTurn(queue);
console.log(queue.join(" "));
`,
  pour: prog`
function pour(first, second, room) {
  let amount = room - second;
  if (first < amount) {
    amount = first;
  }
  return [first - amount, second + amount];
}

// This part reads first, second and room.
const [first, second, room] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const [left, right] = pour(first, second, room);
console.log(left, right);
`,
  'in-place': prog`
function inPlace(row) {
  const own = [...row].sort((a, b) => a - b);
  let count = 0;
  for (let i = 0; i < row.length; i++) {
    if (own[i] === row[i]) {
      count++;
    }
  }
  return count;
}

// This part reads row.
const row = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(inPlace(row));
console.log(row.join(" "));
`,
}
export default solutions
