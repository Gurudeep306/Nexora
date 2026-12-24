import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  'two-ways': {
    same: swap(s['two-ways'], ['n * n', 'n * 2']),
    plain: swap(s['two-ways'], ['f(x)', 'x']),
  },
  'two-counters': {
    shared: swap(s['two-counters'], ['two()', 'one()'], ['const two = makeCounter();\n', '']),
    fresh: prog`
function makeCounter() {
  let last = 0;
  return () => {
    last++;
    return last;
  };
}

// This part reads people.
const people = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (const person of people) {
  const draw = makeCounter();
  console.log(draw());
}
`,
  },
  'first-above': {
    last: prog`
function findFirst(xs, test) {
  let found = "none";
  for (const x of xs) {
    if (test(x)) {
      found = x;
    }
  }
  console.log(found);
}

// This part reads limit and xs.
const [limit, ...xs] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

findFirst(xs, (x) => x > limit);
`,
    equal: swap(s['first-above'], ['x > limit', 'x >= limit']),
  },
  recipe: {
    fresh: swap(s.recipe, ['x = f(x);', 'result = f(x);'], ['const recipe = [];', 'const recipe = [];\nlet result = x;'], ['console.log(x)', 'console.log(result)']),
    backwards: swap(s.recipe, ['of recipe', 'of recipe.reverse()']),
  },
}
export default slips
