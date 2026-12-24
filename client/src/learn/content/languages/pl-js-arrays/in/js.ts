import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Array methods. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-arr-cut': prog`
const xs = [{=xs}];     // @start
const cut = xs.{=m}(1, 2); // @cut
console.log(cut);          // @cutout
console.log(xs);           // @after
`,
    'pl-js-arr-sort': prog`
const by = "{=by}";
const xs = [{=xs}];        // @start
if (by === "text") xs.sort(); // @text
else
  xs.sort((a, b) => a - b); // @number
console.log(xs);           // @after
`,
    'pl-js-arr-ask': prog`
const xs = [{=xs}];     // @start
const big = (x) => x > {=k};
const r = xs.{=m}(big); // @ask
console.log(r);         // @after
`,
    'pl-js-arr-reduce': prog`
const sales = // name and price
  "{=s}"
  .match(/\w+ \d+/g);      // @start
const sum = sales.reduce(
  (sum, sale) => {
    const [w, p] =
      sale.split(" ");
    sum[w] = (sum[w] ?? 0) // @add
      + Number(p);         // @add
    return sum;            // @add
  }, {});                  // @begin
console.log(sum);          // @after
`,
  },
  syntax: {
    pairs: [
      '// these change xs\nxs.',
      ['push(4)', 'adds at the end, gives the new length'],
      ';\nxs.',
      ['splice(1, 2)', 'takes 2 out from place 1, gives them'],
      ';\nxs.sort(); xs.reverse();\n\n// these leave xs alone\nxs.',
      ['slice(1, 3)', 'a copy from place 1 up to 3'],
      ';\nxs.',
      ['toSpliced(1, 2)', 'a copy without those two'],
      ';\nxs.',
      ['with(0, 9)', 'a copy with 9 at place 0'],
      ';\n',
      ['[...xs, 4]', 'a copy with one more'],
      ';',
    ],
    rules: [
      'xs.sort(',
      ['(a, b)', 'two items to compare'],
      ' => ',
      ['a - b', 'below 0: a first; above 0: b first'],
      ');\nxs.sort((a, b) => ',
      ['b - a', 'turned round: the largest first'],
      ');\nnames.sort((a, b) => ',
      ['a.localeCompare(b)', 'the same kind of answer, for words'],
      ');\nconst ys = xs.',
      ['toSorted', 'sorts a copy and leaves xs alone'],
      '((a, b) => a - b);',
    ],
    search: [
      'xs.',
      ['includes(7)', 'is this value in there? true or false'],
      ';\nxs.',
      ['some((x) => x > 4)', 'is there at least one?'],
      ';\nxs.',
      ['every((x) => x > 4)', 'is it so for all?'],
      ';\nxs.',
      ['find((x) => x > 4)', 'the first item that fits, or undefined'],
      ';\nxs.',
      ['findIndex((x) => x > 4)', 'its place, or -1'],
      ';\nxs.',
      ['at(-1)', 'the last item'],
      ';',
    ],
    groups: [
      'xs.reduce((',
      ['sum', 'what the turn before handed on'],
      ', ',
      ['x', 'this item'],
      ') => sum + x, ',
      ['0', 'sum at the very first turn'],
      ');\n',
      ['Object.groupBy(words, (w) => w[0])', 'one array for each first letter'],
      ';\n[[1, 2], [3]].',
      ['flat()', 'one level less: [1, 2, 3]'],
      ';\nlines.',
      ['flatMap((l) => l.split(" "))', 'map, and then flat'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    same: {
      code: prog`
const a = [1, 2, 3];
const b = a.reverse();
b.push(9);
console.log(a);
`,
      out: '[ 3, 2, 1, 9 ]\n',
    },
    'two-rules': {
      code: prog`
const people = [
  { name: "Zoya", mark: 90 },
  { name: "Ravi", mark: 75 },
  { name: "Asha", mark: 90 },
];
people.sort(
  (a, b) =>
    b.mark - a.mark ||
    a.name.localeCompare(
      b.name),
);
for (const p of people) {
  console.log(p.name);
}
`,
      out: 'Asha\nZoya\nRavi\n',
    },
    empty: {
      code: prog`
const xs = [];
console.log(
  xs.every((x) => x > 0),
  xs.some((x) => x > 0),
);
`,
      out: 'true false\n',
    },
    flat: {
      code: prog`
const lines = ["a b", "tea"];
const cut =
  (x) => x.split(" ");
const a = lines.map(cut);
const b = lines.flatMap(cut);
console.log(a.length);
console.log(b.length);
`,
      out: '2\n3\n',
    },
  },
  breaks: {
    shelves: {
      code: prog`
const shelves =
  Array(3).fill([]);
shelves[0].push("tea");
console.log(shelves);
`,
      line: 2,
      kind: 'wrong',
      shows: "[ [ 'tea' ], [ 'tea' ], [ 'tea' ] ]\n",
      why: 'fill puts the same array into all three places. Array.from calls the function once for each place, so each shelf is an array of its own.',
      fix: prog`
const shelves = Array.from(
  { length: 3 },
  () => [],
);
shelves[0].push("tea");
console.log(shelves);
`,
      out: "[ [ 'tea' ], [], [] ]\n",
    },
    truth: {
      code: prog`
const xs = [3, 1, 2];
xs.sort((a, b) => a > b);
console.log(xs);
`,
      line: 2,
      kind: 'wrong',
      shows: '[ 3, 1, 2 ]\n',
      why: 'The rule must give a number: below 0, 0 or above 0. true and false count as 1 and 0, so it never says "a goes first".',
      fix: prog`
const xs = [3, 1, 2];
xs.sort((a, b) => a - b);
console.log(xs);
`,
      out: '[ 1, 2, 3 ]\n',
    },
    each: {
      code: prog`
function firstBig(xs) {
  xs.forEach((x) => {
    if (x > 4) return x;
  });
}

console.log(firstBig([2, 7, 9]));
`,
      line: [3, 2],
      kind: 'wrong',
      shows: 'undefined\n',
      why: 'This return ends only the small function inside, for one item. forEach goes on and gives nothing back. find hands you the item.',
      fix: prog`
function firstBig(xs) {
  return xs.find((x) => x > 4);
}

console.log(firstBig([2, 7, 9]));
`,
      out: '7\n',
    },
    'no-start': {
      code: prog`
const items = [
  { name: "tea", price: 20 },
  { name: "cake", price: 50 },
];
const total = items.reduce(
  (sum, item) => sum + item.price
);
console.log(total);
`,
      line: 6,
      kind: 'wrong',
      shows: '[object Object]50\n',
      why: 'Without a start value, sum begins as the first item, and that is an object. Give reduce a 0 to begin with.',
      fix: prog`
const items = [
  { name: "tea", price: 20 },
  { name: "cake", price: 50 },
];
const total = items.reduce(
  (sum, item) => sum + item.price,
  0,
);
console.log(total);
`,
      out: '70\n',
    },
  },
  arrange: {
    'by-length': {
      before: 'const words =\n  ["to", "kite", "an", "sun"];',
      lines: ['const sorted = words.{{toSorted|map|filter}}((a, b) => {', '  const d = {{a.length - b.length|b.length - a.length}};', '  return d || {{a|b}}.localeCompare({{b|a}});', '});', 'console.log(sorted.join(" "));'],
      out: 'an to sun kite\n',
    },
    longest: {
      before: 'const words =\n  ["fig", "mango", "kiwi"];',
      lines: ['const longest = words.reduce((best, w) => {', '  if (w.length {{>|<}} best.length) return {{w|best}};', '  return {{best|w}};', '}, "");', 'console.log(longest);'],
      out: 'mango\n',
    },
  },
  makes: {
    without: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");
const old = lines[0].split(" ").map(Number);
const place = Number(lines[1]);

function without(xs, i) {
  return xs; // your code
}

const fresh = without(old, place);
console.log(fresh.join(" "));
console.log(old.join(" "));
`,
      idiom: 'Since 2023: `xs.toSpliced(i, 1)`. In older code: `xs.filter((_, k) => k !== i)`.',
    },
    versions: {
      starter: prog`
const fs = require("fs");
const versions = fs.readFileSync(0, "utf8").trim().split(" ");

versions.sort(); // give it a rule

console.log(versions.join(" "));
`,
      idiom: 'A chain of rules is written with `||`: the first one that is not 0 decides.',
    },
    rising: {
      starter: prog`
const fs = require("fs");
const xs = fs.readFileSync(0, "utf8").trim().split(" ").map(Number);

// find the place, then print it

`,
      idiom: '`findIndex` with the place as second parameter, then one question: is it −1?',
    },
    'who-owes': {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

// one total for each name

`,
      idiom: 'A `Map` or an object, filled in a `for…of` loop, reads as well as reduce here.',
    },
  },
}
export default pack
