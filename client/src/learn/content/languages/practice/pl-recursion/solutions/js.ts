import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rounds: prog`
function rounds(n) {
  if (n <= 1) {
    return 0;
  }
  return 1 + rounds(Math.floor((n + 1) / 2));
}

// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

console.log(rounds(n));
`,
  brackets: prog`
function draw(n) {
  if (n === 0) {
    return;
  }
  process.stdout.write("(");
  draw(n - 1);
  process.stdout.write(")");
}

// This part reads n.
const n = Number(require("fs").readFileSync(0, "utf8"));

draw(n);
console.log();
`,
  mirror: prog`
function same(word) {
  if (word.length <= 1) {
    return true;
  }
  return word[0] === word.at(-1) && same(word.slice(1, -1));
}

// This part reads word.
const word = require("fs").readFileSync(0, "utf8").trim();

console.log(same(word) ? "yes" : "no");
`,
  'exact-change': prog`
function canPay(notes, i, price) {
  if (price === 0) {
    return true;
  }
  if (i === notes.length || price < 0) {
    return false;
  }
  return canPay(notes, i + 1, price - notes[i]) || canPay(notes, i + 1, price);
}

// This part reads price and notes.
const [price, ...notes] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const paid = canPay(notes, 0, price);
console.log(paid ? "yes" : "no");
`,
}
export default solutions
