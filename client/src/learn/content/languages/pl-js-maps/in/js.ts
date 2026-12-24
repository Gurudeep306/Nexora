import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Map, Set and WeakMap. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-map-keys': prog`
const obj = {};
const map = new Map();     // @start
obj[{=n}] = "one";         // @oa
map.set({=n}, "one");      // @ma
obj[{=m}] = "two";       // @ob
map.set({=m}, "two");    // @mb
console.log(               // @after
  Object.keys(obj).length,
  map.size);
`,
    'pl-js-map-same': prog`
const asha = { id: 1 };    // @one
const twin = { id: 1 };    // @two
const seen = new Map();
seen.set(asha, "Mon");     // @put
console.log(               // @after
  seen.get({=w}));        // @get
`,
    'pl-js-map-sets': prog`
const a = new Set([{=a}]);
const b = new Set([{=b}]); // @start
const r = a
  .{=op}(b);      // @make
console.log([...r]);       // @after
`,
    'pl-js-map-weak': prog`
let page = { url: "/a" };  // @make
const notes = new {=k}();
notes.set(page, "read");   // @put
console.log(notes.get(page)); // @put

page = null;               // @gone
// … some time later         @later
// what is still there?      @after
`,
  },
  syntax: {
    both: [
      'const obj = {};\n',
      ['obj[word] = 1', 'the key is turned into a text'],
      ';\n',
      ['Object.hasOwn(obj, word)', 'does the object itself have it?'],
      ';\n\nconst map = ',
      ['new Map()', 'empty; or give it an array of pairs'],
      ';\n',
      ['map.set(word, 1)', 'any key; gives the Map back'],
      ';\n',
      ['map.get(word)', 'the value, or undefined'],
      ';\n',
      ['map.size', 'how many; no brackets'],
      ';',
    ],
    walk: [
      'for (const ',
      ['[name, age]', 'each turn: a pair'],
      ' of ages) { … }\n',
      ['ages.keys()', 'only the keys, one by one'],
      ';\n',
      ['[...ages.values()]', 'the values, as an array'],
      ';\n',
      ['new Map([["om", 9], ["ila", 7]])', 'a Map from pairs'],
      ';\n',
      ['new Map(ages)', 'a copy'],
      ';',
    ],
    ops: [
      ['a.union(b)', 'in one of them, or both'],
      ';\n',
      ['a.intersection(b)', 'in both'],
      ';\n',
      ['a.difference(b)', 'in a, not in b'],
      ';\n',
      ['a.symmetricDifference(b)', 'in exactly one'],
      ';\n',
      ['a.isSubsetOf(b)', 'is all of a in b?'],
      ';\n',
      ['a.isSupersetOf(b)', 'is all of b in a?'],
      ';\n',
      ['a.isDisjointFrom(b)', 'do they share nothing?'],
      ';',
    ],
    weak: [
      'const notes = ',
      ['new WeakMap()', 'its keys must be objects'],
      ';\n',
      ['notes.set(user, 3)', 'a note about this object'],
      ';\n',
      ['notes.get(user)', 'the note, or undefined'],
      ';\n',
      ['notes.has(user)', 'is there one?'],
      ';\n',
      ['notes.delete(user)', 'take it away now'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    order: {
      code: prog`
const obj = {};
const map = new Map();
const keys = ["b", "2", "1"];
for (const k of keys) {
  obj[k] = true;
  map.set(k, true);
}
const a = Object.keys(obj);
const b = [...map.keys()];
console.log(a.join(" "));
console.log(b.join(" "));
`,
      out: '1 2 b\nb 2 1\n',
    },
    nan: {
      code: prog`
const s = new Set([NaN, [1]]);
console.log(s.has(NaN));
console.log(s.has([1]));
`,
      out: 'true\nfalse\n',
    },
    'only-one': {
      code: prog`
const a = new Set([1, 2, 3]);
const b = new Set([1, 2]);
const x = a.difference(b);
const y = b.difference(a);
console.log(x.size);
console.log(y.size);
`,
      out: '1\n0\n',
    },
    private: {
      code: prog`
const visits = new WeakMap();
const user = { name: "Asha" };

function visit(u) {
  const n = visits.get(u) ?? 0;
  visits.set(u, n + 1);
}

visit(user);
visit(user);
visit(user);
console.log(user);
console.log(visits.get(user));
`,
      out: "{ name: 'Asha' }\n3\n",
    },
  },
  breaks: {
    inherited: {
      code: prog`
const known = {};
const word = "constructor";
if (known[word]) {
  console.log("known");
} else {
  console.log("new");
}
`,
      line: [3, 1],
      kind: 'wrong',
      shows: 'known\n',
      why: 'Every object inherits a few names, and constructor is one of them. A Map starts really empty.',
      fix: prog`
const known = new Map();
const word = "constructor";
if (known.has(word)) {
  console.log("known");
} else {
  console.log("new");
}
`,
      out: 'new\n',
    },
    points: {
      code: prog`
const seen = new Set();
seen.add([2, 5]);
const now = [2, 5];
if (seen.has(now)) {
  console.log("seen");
} else {
  console.log("new");
}
`,
      line: [2, 4],
      kind: 'wrong',
      shows: 'new\n',
      why: 'Two arrays with the same numbers are still two arrays. As texts, "2,5" and "2,5" are equal.',
      fix: prog`
const seen = new Set();
seen.add([2, 5].join());
const now = [2, 5];
if (seen.has(now.join())) {
  console.log("seen");
} else {
  console.log("new");
}
`,
      out: 'seen\n',
    },
    'array-set': {
      code: prog`
const a = new Set(["om", "ila"]);
const b = ["ila", "dev"];
const both = a.intersection(b);
console.log(both.size);
`,
      line: [2, 3],
      kind: 'compile',
      shows: "TypeError: The 'size' property must be a number",
      match: 'TypeError',
      why: 'The right side must be a set as well. An array has no size, and that is what the message is about.',
      fix: prog`
const a = new Set(["om", "ila"]);
const b = new Set(["ila", "dev"]);
const both = a.intersection(b);
console.log(both.size);
`,
      out: '1\n',
    },
    'text-key': {
      code: prog`
const notes = new WeakMap();
const user = { name: "Asha" };
notes.set(user.name, "hello");
console.log(notes.get(user.name));
`,
      line: [3, 4],
      kind: 'compile',
      shows: 'TypeError: Invalid value used as weak map key',
      match: 'TypeError: Invalid value used as weak map key',
      why: 'A text is not an object: nobody can say when it is not needed any more. Use the user as the key.',
      fix: prog`
const notes = new WeakMap();
const user = { name: "Asha" };
notes.set(user, "hello");
console.log(notes.get(user));
`,
      out: 'hello\n',
    },
  },
  arrange: {
    'by-size': {
      before: 'const votes = new Map([\n  ["asha", 3], ["ravi", 8],\n]);',
      lines: ['const rows = {{[...votes]|votes|[...votes.keys()]}};', 'rows.sort((a, b) => {{b[1] - a[1]|a[1] - b[1]|b - a}});', 'const ranked = new {{Map|Set}}(rows);', 'console.log([...ranked.{{keys|values}}()].join(" "));'],
      out: 'ravi asha\n',
    },
    once: {
      before: 'const greeted = new WeakSet();\n\nfunction greet(user) {',
      lines: ['  if (greeted.has({{user|user.name}})) return;', '  greeted.{{add|has}}(user);', '  console.log("hello", user.name);'],
      after: '}\n\nconst asha = { name: "Asha" };\ngreet(asha);\ngreet(asha);',
      out: 'hello Asha\n',
      free: [[1, 2]],
    },
  },
  makes: {
    recent: {
      starter: prog`
const fs = require("fs");
const words = fs.readFileSync(0, "utf8").trim().split(" ");

const recent = new Set();
for (const w of words) {
  // your code
}
console.log([...recent].join(" "));
`,
      idiom: 'delete, then add: a Set or a Map becomes a small "last used" cache.',
    },
    squares: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

const visits = new Map();
for (const line of lines) {
  const [col, row] = line.split(" ").map(Number);
  // count this square
}

// print how many squares, then the one with the most visits

`,
      idiom: 'A text key with a sign between the parts is the usual stand-in for a pair.',
    },
    friends: {
      starter: prog`
const fs = require("fs");
const [first, second] = fs.readFileSync(0, "utf8").trim().split("\n");

const asha = new Set(first.split(" "));
const ravi = new Set(second.split(" "));

// two lines: both, then exactly one

`,
      idiom: '`[...set].sort()` for a sorted view; the set itself keeps its order.',
    },
    memo: {
      starter: prog`
const fs = require("fs");
const asked = fs.readFileSync(0, "utf8").trim().split(" ").map(Number);

let ran = 0;
function total(cart) {
  ran++;
  return cart.items.reduce((sum, x) => sum + x, 0);
}

const known = new WeakMap();
function quick(cart) {
  return total(cart); // your code
}

const carts = [{ items: [10, 20] }, { items: [] }, { items: [5, 25] }];
for (const i of asked) console.log(quick(carts[i]));
console.log("total ran", ran, "times");
`,
      idiom: 'Keeping answers like this is called memoizing. WeakMap makes sure the cache never leaks.',
    },
  },
}
export default pack
