import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'two-ways': prog`
function showAll(xs, f) {
  for (const x of xs) {
    console.log(f(x));
  }
}

// This part reads xs.
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

showAll(xs, (n) => n * 2);
showAll(xs, (n) => n * n);
`,
  'two-counters': prog`
function makeCounter() {
  let last = 0;
  return () => {
    last++;
    return last;
  };
}

// This part reads people.
const people = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const one = makeCounter();
const two = makeCounter();
for (const person of people) {
  if (person === 1) {
    console.log(one());
  } else {
    console.log(two());
  }
}
`,
  'first-above': prog`
function findFirst(xs, test) {
  for (const x of xs) {
    if (test(x)) {
      console.log(x);
      return;
    }
  }
  console.log("none");
}

// This part reads limit and xs.
const [limit, ...xs] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

findFirst(xs, (x) => x > limit);
`,
  recipe: prog`
// This part reads x and steps.
let [x, ...steps] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

const recipe = [];
for (const step of steps) {
  if (step === 1) {
    recipe.push((n) => n + 3);
  } else if (step === 2) {
    recipe.push((n) => n * 2);
  } else {
    recipe.push((n) => n * n);
  }
}
for (const f of recipe) {
  x = f(x);
}
console.log(x);
`,
}
export default solutions
