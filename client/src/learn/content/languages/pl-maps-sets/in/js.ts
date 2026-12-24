import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/* Map and Set in JavaScript. Outputs and messages are recorded from real runs. */

/** Reads the whole input. */
export const READ = 'require("fs").readFileSync(0, "utf8").trim()'
const T = (s: string) => `${BT}${s}${BT}`

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-map-put': prog`
const m = new Map();     // @start
for (const key of keys) {
  // the key picks a bucket  @hash
  m.set(key, value);     // @put
}
console.log(m.size);     // @after
`,
    'pl-set-add': prog`
const seen = new Set();  // @start
for (const x of xs) {
  seen.add(x);           // @add
}
console.log(seen.size);  // @after
`,
    'pl-map-count': prog`
const count = new Map(); // @start
for (const c of word) {
  const old = count.get(c) ?? 0;
  count.set(c, old + 1); // @count
}
// count is ready          @after
`,
    'pl-map-tree': prog`
// marks: name → mark      @start
const names = [...marks.keys()];
names.sort();              // @sort
for (const name of names)  // @after
  console.log(name);
`,
    'pl-map-get': prog`
// the key picks a bucket  @start,hash
// then === inside it      @equal,found
if (m.has(key)) {
  console.log("yes");
} else {
  console.log("no");    // @missing
}
`,
  },
  syntax: {
    maps: [
      'const marks = ',
      ['new Map()', 'an empty map'],
      ';\n',
      ['marks.set("asha", 91)', 'put, or replace what was there'],
      ';\nconsole.log(',
      ['marks.get("asha")', 'get; undefined if it is missing'],
      ');\nconsole.log(',
      ['marks.size', 'how many keys: no brackets'],
      ');\nif (',
      ['marks.has("asha")', 'is this key there?'],
      ') {\n  ',
      ['marks.delete("asha")', 'take the key out'],
      ';\n}',
    ],
    sets: [
      'const seen = ',
      ['new Set([3, 1, 3])', 'made from a list; it holds 3 and 1'],
      ';\n',
      ['seen.add(2)', 'put it in, if it is new'],
      ';\nif (',
      ['seen.has(2)', 'one step, however big the set'],
      ') {\n  console.log(',
      ['seen.size', 'how many different ones'],
      ');\n}',
    ],
    count: [
      'const count = new Map();\nfor (const c of "banana") {\n  count.set(c, ',
      ['(count.get(c)', 'the old count, or undefined'],
      ' ',
      ['?? 0)', 'if there is none, take 0'],
      ' + 1);\n}\nfor (const ',
      ['[c, n]', 'the key and its value'],
      ' of ',
      ['count', 'all pairs, in the order they were added'],
      ') {\n  console.log(c, n);\n}',
    ],
    ordered: [
      'const names = ',
      ['[...marks.keys()]', 'a list of the keys'],
      ';\n',
      ['names.sort()', 'sorted as text'],
      ';\nfor (const name of names) {\n  console.log(name, ',
      ['marks.get(name)', 'look the value up again'],
      ');\n}',
    ],
    keys: [
      'const board = new Map();\nconst r = 0, c = 1;\nboard.set(',
      [T('${r},${c}'), 'the key is the text "0,1"'],
      ', "X");\nif (!board.has(',
      ['"1,0"', 'another text, so another key'],
      ')) {\n  console.log("empty");\n}',
    ],
  },
  bridge: {
    maps: {
      code: 'const marks = new Map();\nmarks.set("asha", 91);\nconsole.log(marks.get("asha"));',
      rows: {
        empty: { code: 'new Map()', look: 'new Map' },
        put: { code: 'm.set(k, v)', look: 'set' },
        get: { code: 'm.get(k)', look: 'get' },
        missing: { code: 'm.get("john")', look: 'get', means: 'undefined', note: 'undefined, and the program goes on.' },
        has: { code: 'm.has(k)', look: 'has' },
        remove: { code: 'm.delete(k)', look: 'delete' },
      },
    },
    sets: {
      code: 'const s = new Set([1, 2, 3]);\ns.add(4);\nconsole.log(s.has(4));',
      rows: {
        make: { code: 'new Set([1, 2, 3])', look: 'new Set([])' },
        add: { code: 's.add(x)', look: 'add' },
        has: { code: 's.has(x)', look: 'has' },
        size: { code: 's.size', look: 'size' },
        both: { code: 'a.intersection(b)', look: 'intersection()', note: 'New in 2024. Before that: `[...a].filter(x => b.has(x))`.' },
      },
    },
    count: {
      code: 'for (const c of word) {\n  count.set(c, (count.get(c) ?? 0) + 1);\n}',
      rows: {
        more: { code: 'count.set(c, (count.get(c) ?? 0) + 1)', look: '?? 0' },
        each: { code: 'for (const [c, n] of count)', look: 'of' },
        order: { code: 'for (const [c, n] of count)', look: 'of', means: 'added', note: 'The order they were added.' },
        group: { code: 'Map.groupBy(xs, x => x[0])', look: 'groupBy', note: 'New in 2024. Before that, a loop.' },
      },
    },
    ordered: {
      code: 'const names = [...marks.keys()].sort();\nfor (const name of names) {\n  console.log(name, marks.get(name));\n}',
      rows: {
        sorted: { none: true, instead: 'Sort the keys when you need them.' },
        walk: { code: '[...m.keys()].sort()', look: 'keys sort', note: 'Numbers need `sort((a, b) => a - b)`.' },
        smallest: { code: '[...m.keys()].sort()[0]', look: 'keys sort' },
        plain: { code: 'new Map()', look: 'new Map', means: 'added', note: 'Keeps the order of adding.' },
      },
    },
    keys: {
      code: 'const seen = new Set();\nseen.add("1,2");\nconsole.log(seen.has("1,2"));',
      rows: {
        pair: { code: T('${x},${y}'), look: 'text', note: 'Make one text of the two.' },
        list: { code: 'seen.add([1, 2])', look: 'add([])', means: 'identity', note: 'Allowed, but only this very array will ever match.' },
        equal: { code: '[1, 2] === [1, 2]', look: '===', means: 'identity', note: 'false: two different arrays.' },
      },
    },
  },
  labs: {
    marks: {
      code: prog`
const marks = new Map();
marks.set("asha", 91);
marks.set("ravi", 78);
marks.set("ravi", 80);
console.log("keys", marks.size);
console.log("ravi", marks.get("ravi"));
marks.delete("asha");
console.log("asha", marks.has("asha") ? "yes" : "no");
`,
      out: 'keys 2\nravi 80\nasha no\n',
    },
    different: {
      code: prog`
const xs = [3, 1, 3, 2, 1];
const seen = new Set();
for (const x of xs) {
  seen.add(x);
}
console.log("different", seen.size);
console.log("2", seen.has(2) ? "yes" : "no");
console.log("9", seen.has(9) ? "yes" : "no");
`,
      out: 'different 3\n2 yes\n9 no\n',
    },
    groups: {
      code: prog`
const a = new Set([1, 2, 3]);
const b = new Set([2, 3, 4]);
const both = [...a].filter((x) => b.has(x));
const any = new Set([...a, ...b]);
console.log("both", both.length);
console.log("any", any.size);
`,
      out: 'both 2\nany 4\n',
    },
    letters: {
      code: prog`
const count = new Map();
for (const c of "mississippi") {
  count.set(c, (count.get(c) ?? 0) + 1);
}
for (const c of "misp") {
  console.log(c, count.get(c));
}
`,
      out: 'm 1\ni 4\ns 4\np 2\n',
    },
    group: {
      code: prog`
const groups = new Map();
for (const w of ["ant", "bee", "ape", "bat", "cow"]) {
  if (!groups.has(w[0])) groups.set(w[0], []);
  groups.get(w[0]).push(w);
}
console.log(groups.get("a").join(" "));
`,
      out: 'ant ape\n',
    },
    names: {
      code: prog`
const marks = new Map([["ravi", 2], ["asha", 5], ["meena", 1]]);
const names = [...marks.keys()].sort();
for (const name of names) {
  console.log(name, marks.get(name));
}
`,
      out: 'asha 5\nmeena 1\nravi 2\n',
    },
    board: {
      code: prog`
const board = new Map();
board.set("0,1", "X");
console.log("0 1", board.get("0,1") ?? "empty");
console.log("1 0", board.get("1,0") ?? "empty");
`,
      out: '0 1 X\n1 0 empty\n',
    },
    'own-table': { none: true, instead: '`Map` is a hash table already.' },
  },
  breaks: {
    missing: {
      code: prog`
const marks = new Map([["asha", 91]]);
console.log("john", marks.get("john") + 5);
`,
      line: 2,
      kind: 'wrong',
      shows: 'john NaN\n',
      why: 'A missing key gives `undefined`, without an error. `undefined + 5` is NaN, “not a number”.',
      fix: prog`
const marks = new Map([["asha", 91]]);
if (marks.has("john")) {
  console.log("john", marks.get("john") + 5);
} else {
  console.log("john is not here");
}
`,
      out: 'john is not here\n',
    },
    'first-set': {
      code: prog`
const seen = new Set(3, 3);
console.log(seen.size);
`,
      line: 1,
      kind: 'runtime',
      shows: 'const seen = new Set(3, 3);\n             ^\n\nTypeError: number 3 is not iterable (cannot read property Symbol(Symbol.iterator))\n',
      match: 'number 3 is not iterable',
      why: 'A new Set wants **one** thing it can walk over, such as an array. It got a plain 3.',
      fix: prog`
const seen = new Set([3, 3]);
console.log(seen.size);
`,
      out: '1\n',
    },
    'first-time': {
      code: prog`
const count = new Map();
for (const c of "banana") {
  count.set(c, count.get(c) + 1);
}
console.log("a", count.get("a"));
`,
      line: 3,
      kind: 'wrong',
      shows: 'a NaN\n',
      why: 'The first time, `count.get(c)` is `undefined`. `undefined + 1` is NaN, and NaN + 1 stays NaN.',
      fix: prog`
const count = new Map();
for (const c of "banana") {
  count.set(c, (count.get(c) ?? 0) + 1);
}
console.log("a", count.get("a"));
`,
      out: 'a 3\n',
    },
    'ten-nine': {
      code: prog`
const floors = new Map([[9, "roof"], [10, "sky"]]);
for (const f of [...floors.keys()].sort()) {
  console.log(f);
}
`,
      line: 2,
      kind: 'wrong',
      shows: '10\n9\n',
      why: 'The keys are numbers, but `sort()` turns them into text first. “1” comes before “9”.',
      fix: prog`
const floors = new Map([[9, "roof"], [10, "sky"]]);
for (const f of [...floors.keys()].sort((a, b) => a - b)) {
  console.log(f);
}
`,
      out: '9\n10\n',
    },
    'same-place': {
      code: prog`
const seen = new Set();
seen.add([1, 2]);
seen.add([1, 2]);
console.log(seen.size);
`,
      line: [3, 2],
      kind: 'wrong',
      shows: '2\n',
      why: 'These are two arrays that look alike. For objects, a Set only asks: is it the very same one?',
      fix: prog`
const seen = new Set();
seen.add("1,2");
seen.add("1,2");
console.log(seen.size);
`,
      out: '1\n',
    },
  },
  arrange: {
    stock: { lines: ['const stock = new Map();', 'stock.set("apple", 5);', 'stock.set("apple", {{stock.get("apple") + 3|3}});', 'console.log(stock.get("apple"));'], out: '8\n' },
    'first-repeat': {
      before: 'const xs = [3, 1, 2, 1, 3];\nconst seen = new Set();',
      lines: ['for (const x of xs) {', '  if ({{seen.has(x)|!seen.has(x)}}) {', '    console.log(x);', '    break;', '  }', '  seen.add(x);'],
      after: '}',
      out: '1\n',
    },
    most: {
      before: 'const count = new Map([["b", 1], ["a", 3], ["n", 2]]);',
      lines: ['let best = "b";', 'for (const [c, n] of count) {', '  if (n {{>|<}} count.get(best)) {', '    best = c;'],
      after: '  }\n}\nconsole.log(best);',
      out: 'a\n',
    },
    'in-order': {
      lines: ['const stock = new Map([["pear", 3], ["apple", 7], ["fig", 5]]);', 'const names = {{[...stock.keys()].sort()|[...stock.keys()]}};', 'for (const name of names) {', '  console.log(name);'],
      after: '}',
      out: 'apple\nfig\npear\n',
    },
    places: {
      before: 'const xs = [1, 2, 1];\nconst ys = [2, 1, 2];',
      lines: ['const seen = new Set();', 'for (let i = 0; i < 3; i++) {', `  const place = {{${T('${xs[i]},${ys[i]}')}|xs[i] + ys[i]}};`, '  seen.add(place);', '}', 'console.log(seen.size);'],
      out: '2\n',
    },
  },
  makes: {
    'phone-book': { idiom: '`??` steps in only when nothing is there. `||` would also throw away a 0.', starter: `const lines = ${READ}.split("\\n");\nconst n = Number(lines[0]);\n\n// your code here: lines[1] to lines[n] are "name number", lines[n + 1] is the name\n` },
    'no-repeats': { idiom: '`[...new Set(xs)]` does it in one line: a Set keeps the order.', starter: `const xs = ${READ}.split(" ").map(Number);\n\n// your code here\n` },
    anagram: { idiom: 'Sorting the letters of both words and comparing is shorter, and slower for long words.', starter: `const [a, b] = ${READ}.split(" ");\n\n// your code here\n` },
    'word-count': { idiom: 'A `Map` keeps the order of arrival, so the keys are sorted before printing.', starter: `const words = ${READ}.split(" ");\n\n// your code here\n` },
    walk: { idiom: 'An object is only equal to itself, so the place is written as a text.', starter: `const moves = ${READ};\n\n// your code here\n` },
  },
  questions: {
    'ms-map-none': { code: 'm.get("john")', options: ['It gives undefined', 'It gives null', 'It stops with an error'], answer: 0, miss: ['', 'A Map uses the other empty value.', 'The program goes on. Counting with it later gives NaN.'], explain: '`m.get("john") ?? 0` gives you a 0 instead.' },
    'ms-set-ask': { options: ['s.has(7)', '7 in s', 's.includes(7)'], answer: 0, miss: ['', 'That asks for a property of the object, not for a member of the set.', 'That one belongs to arrays.'], explain: '`has` takes one step, however large the set is.' },
    'ms-cnt-walk': { prompt: 'A `Map` counts the words of “the cat and the dog”. Then a loop walks over it. In which order do the words come?', answer: 0, miss: ['', 'That is the alphabet. Nobody has sorted the keys.', 'The language promises an order here.'], explain: 'A Map keeps the order in which keys came first.' },
    'ms-cnt-more': { options: ['count.set(w, count.get(w) + 1)', 'count.set(w, (count.get(w) ?? 0) + 1)', 'count[w]++'], answer: 1, miss: ['The first time that is undefined + 1, and that is NaN.', '', 'That hangs something on the object, outside the map.'], explain: '`?? 0` puts in a 0 when the key is not there yet.' },
    'ms-ord-way': { options: ['m.sort()', '[...m.keys()]', '[...m.keys()].sort()'], answer: 2, miss: ['Only an array has sort. A Map has not.', 'That is the order in which the keys were added.', ''], explain: 'Take the keys out into an array, and sort that.' },
    'ms-key-twice': { code: 'const s = new Set();\ns.add([1, 2]);\ns.add([1, 2]);\nconsole.log(s.size);', answer: 2, explain: 'The arrays look the same but are two objects, and a Set asks whether it is the very same one. Make a text of the pair: `1,2`.' },
  },
}
export default pack
